import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const PLACES_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

function getMapsApiKey(): string {
  return process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
}

function getBrowserMapsApiKey(): string {
  return process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(r * c * 10) / 10;
}

interface RawPlace {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  googleMapsUri?: string;
  googleMapsLinks?: { directionsUri?: string; placeUri?: string };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  websiteUri?: string;
  primaryType?: string;
  primaryTypeDisplayName?: { text?: string };
}

function normalizePlaces(rawPlaces: RawPlace[] | undefined, originLat?: number, originLng?: number) {
  if (!Array.isArray(rawPlaces)) return [];
  return rawPlaces
    .filter((p) => p.id && p.location?.latitude !== undefined && p.location?.longitude !== undefined)
    .map((p) => {
      const lat = Number(p.location?.latitude ?? 0);
      const lng = Number(p.location?.longitude ?? 0);
      const distanceKm =
        typeof originLat === 'number' && typeof originLng === 'number'
          ? haversineKm(originLat, originLng, lat, lng)
          : undefined;
      return {
        placeId: String(p.id),
        name: String(p.displayName?.text || 'Medical Facility'),
        address: String(p.shortFormattedAddress || p.formattedAddress || ''),
        fullAddress: String(p.formattedAddress || p.shortFormattedAddress || ''),
        lat,
        lng,
        distanceKm,
        phone: String(p.nationalPhoneNumber || p.internationalPhoneNumber || ''),
        openNow:
          typeof p.currentOpeningHours?.openNow === 'boolean'
            ? p.currentOpeningHours.openNow
            : null,
        rating: typeof p.rating === 'number' ? p.rating : null,
        userRatingCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
        businessStatus: String(p.businessStatus || ''),
        websiteUri: String(p.websiteUri || ''),
        googleMapsUri: String(p.googleMapsLinks?.placeUri || p.googleMapsUri || ''),
        directionsUri: String(p.googleMapsLinks?.directionsUri || p.googleMapsUri || ''),
        facilityType: String(p.primaryTypeDisplayName?.text || p.primaryType || 'Hospital'),
      };
    });
}

const PLACES_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.shortFormattedAddress',
  'places.location',
  'places.googleMapsUri',
  'places.googleMapsLinks',
  'places.nationalPhoneNumber',
  'places.internationalPhoneNumber',
  'places.currentOpeningHours',
  'places.rating',
  'places.userRatingCount',
  'places.businessStatus',
  'places.websiteUri',
  'places.primaryType',
  'places.primaryTypeDisplayName',
].join(',');

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/maps-config', (_req, res) => {
    res.json({ apiKey: getBrowserMapsApiKey() });
  });

  app.post('/api/hospitals/nearby', async (req, res) => {
    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(500).json({ error: 'Google Maps API key is not configured on the server.' });
      return;
    }

    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const radiusMeters = Math.min(Math.max(Number(req.body?.radiusMeters) || 10000, 500), 50000);
    const facilityFilter = String(req.body?.facilityFilter || 'hospital');

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      return;
    }

    const includedTypes =
      facilityFilter === 'pharmacy'
        ? ['pharmacy']
        : facilityFilter === 'doctor'
        ? ['doctor', 'medical_clinic']
        : facilityFilter === 'all_care'
        ? ['hospital', 'medical_clinic', 'pharmacy', 'doctor']
        : ['hospital'];

    try {
      const upstream = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': PLACES_FIELD_MASK,
          'X-Goog-Maps-Solution-ID': PLACES_ATTRIBUTION_ID,
        },
        body: JSON.stringify({
          includedTypes,
          maxResultCount: 15,
          rankPreference: 'DISTANCE',
          locationRestriction: {
            circle: {
              center: { latitude: lat, longitude: lng },
              radius: radiusMeters,
            },
          },
        }),
      });

      const data = (await upstream.json()) as {
        places?: RawPlace[];
        error?: { code?: number; message?: string; status?: string };
      };

      if (!upstream.ok || data.error) {
        const isQuota =
          upstream.status === 429 || data.error?.status === 'RESOURCE_EXHAUSTED';
        res.status(isQuota ? 429 : upstream.status || 502).json({
          error: data.error?.message || 'Unable to query nearby hospitals.',
          status: data.error?.status || 'UPSTREAM_ERROR',
          quotaExceeded: isQuota,
        });
        return;
      }

      res.json({
        places: normalizePlaces(data.places, lat, lng),
      });
    } catch (err) {
      console.error('Nearby hospitals proxy error:', err);
      res.status(502).json({ error: 'Failed to reach Google Places service.' });
    }
  });

  app.post('/api/hospitals/search', async (req, res) => {
    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(500).json({ error: 'Google Maps API key is not configured on the server.' });
      return;
    }

    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const facilityFilter = String(req.body?.facilityFilter || 'hospital');
    if (!rawQuery || rawQuery.length > 200) {
      res.status(400).json({ error: 'Please provide a search location or hospital name.' });
      return;
    }

    const textQuery =
      /hospital|clinic|medical|urgent|pharmacy|health|doctor|physician|cardiolog|pediatr|dermatolog|dentist|specialist|\bdr\.?\b/i.test(
        rawQuery
      )
        ? rawQuery
        : facilityFilter === 'pharmacy'
        ? `pharmacy near ${rawQuery}`
        : facilityFilter === 'doctor'
        ? `doctor near ${rawQuery}`
        : `hospital near ${rawQuery}`;

    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

    const requestBody: Record<string, unknown> = {
      textQuery,
      pageSize: 15,
    };

    if (facilityFilter === 'pharmacy') {
      requestBody.includedType = 'pharmacy';
    } else if (facilityFilter === 'hospital') {
      requestBody.includedType = 'hospital';
    } else if (facilityFilter === 'doctor') {
      requestBody.includedType = 'doctor';
    }

    if (hasCoords) {
      requestBody.locationBias = {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: 25000.0,
        },
      };
    }

    try {
      const upstream = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': PLACES_FIELD_MASK,
          'X-Goog-Maps-Solution-ID': PLACES_ATTRIBUTION_ID,
        },
        body: JSON.stringify(requestBody),
      });

      const data = (await upstream.json()) as {
        places?: RawPlace[];
        error?: { code?: number; message?: string; status?: string };
      };

      if (!upstream.ok || data.error) {
        const isQuota =
          upstream.status === 429 || data.error?.status === 'RESOURCE_EXHAUSTED';
        res.status(isQuota ? 429 : upstream.status || 502).json({
          error: data.error?.message || 'Unable to search hospitals.',
          status: data.error?.status || 'UPSTREAM_ERROR',
          quotaExceeded: isQuota,
        });
        return;
      }

      res.json({
        places: normalizePlaces(
          data.places,
          hasCoords ? lat : undefined,
          hasCoords ? lng : undefined
        ),
      });
    } catch (err) {
      console.error('Text search hospitals proxy error:', err);
      res.status(502).json({ error: 'Failed to reach Google Places service.' });
    }
  });

  app.post('/api/consult', async (req, res) => {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const incomingMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const patientContext = req.body?.patientContext && typeof req.body.patientContext === 'object'
      ? req.body.patientContext
      : {};

    const sanitizedHistory = incomingMessages
      .filter(
        (m: unknown): m is { sender: string; text: string } =>
          Boolean(m && typeof m === 'object' && typeof (m as { text?: unknown }).text === 'string')
      )
      .slice(-14)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text.slice(0, 2000) }],
      }));

    if (sanitizedHistory.length === 0 || sanitizedHistory[sanitizedHistory.length - 1].role !== 'user') {
      res.status(400).json({ error: 'A user consultation message is required.' });
      return;
    }

    const contextSummary = JSON.stringify(patientContext).slice(0, 4000);

    const systemInstruction = [
      'You are Kimia Health, a compassionate, structured clinical wellness and patient navigation assistant inside a healthcare portal.',
      'Use the patient health context provided below when relevant (allergies, medications, prescriptions, lab results, upcoming appointments, and saved local hospitals), while clearly stating when information is general guidance.',
      'Be practical, clear, empathetic, and concise (around 100-220 words unless detailed steps are needed). Use short bullet points for actionable steps.',
      'Always screen for red-flag symptoms (severe chest pain, shortness of breath, sudden neurological signs, severe bleeding, suicidal thoughts, anaphylaxis). If red flags are present, advise calling emergency services (112 / 911) immediately and set urgency="urgent" and suggestedAction="emergency".',
      'When the user asks for nearby hospitals, clinics, urgent care, or pharmacies, recommend using the integrated Nearby Hospitals locator and set suggestedAction="find_hospital".',
      'When the user wants to book a doctor visit, set suggestedAction="book_appointment". When asking about medications/refills, set suggestedAction="prescriptions". When asking about lab panels, set suggestedAction="lab_results". Otherwise set suggestedAction="none".',
      'Never invent fake hospital phone numbers, street addresses, or test results that are not in the patient context.',
      `Current Patient Portal Context (synced from user records): ${contextSummary}`,
    ].join('\n\n');

    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const isRetryableModelError = (err: unknown): boolean => {
        const errObj = err as { status?: number; code?: number; message?: string };
        const code = errObj?.status ?? errObj?.code;
        const msg = String(errObj?.message || '');
        return (
          code === 404 ||
          code === 503 ||
          code === 500 ||
          code === 504 ||
          /UNAVAILABLE|high demand|overloaded|DEADLINE_EXCEEDED|NOT_FOUND/i.test(msg)
        );
      };

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      const requestWithModel = async (model: string) =>
        ai.models.generateContent({
          model,
          contents: sanitizedHistory,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Helpful, clear medical wellness guidance tailored to the user question and patient context.',
                },
                urgency: {
                  type: Type.STRING,
                  enum: ['routine', 'soon', 'urgent'],
                  description: 'Clinical triage level based on symptoms described.',
                },
                suggestedAction: {
                  type: Type.STRING,
                  enum: [
                    'none',
                    'find_hospital',
                    'book_appointment',
                    'prescriptions',
                    'lab_results',
                    'emergency',
                  ],
                  description: 'Most relevant next portal feature for the user.',
                },
              },
              required: ['reply', 'urgency', 'suggestedAction'],
            },
          },
        });

      const attemptPlan: Array<{ model: string; delayBeforeMs: number }> = [
        { model: 'gemini-helium', delayBeforeMs: 0 },
        { model: 'gemini-3.5-flash-lite', delayBeforeMs: 400 },
        { model: 'gemini-4-hydrogen', delayBeforeMs: 800 },
      ];

      let response;
      let lastErr: unknown = null;
      for (const step of attemptPlan) {
        if (step.delayBeforeMs > 0) {
          await sleep(step.delayBeforeMs);
        }
        try {
          response = await requestWithModel(step.model);
          break;
        } catch (err) {
          lastErr = err;
          if (!isRetryableModelError(err)) {
            throw err;
          }
        }
      }

      if (!response) {
        throw lastErr || new Error('Service temporarily unavailable.');
      }

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Kimia Health returned an empty response. Please try again.' });
        return;
      }

      try {
        const parsed = JSON.parse(rawText) as {
          reply?: string;
          urgency?: string;
          suggestedAction?: string;
        };
        res.json({
          reply: String(parsed.reply || rawText).slice(0, 2000),
          urgency: parsed.urgency || 'routine',
          suggestedAction: parsed.suggestedAction || 'none',
        });
      } catch {
        res.json({
          reply: rawText.slice(0, 2000),
          urgency: 'routine',
          suggestedAction: 'none',
        });
      }
    } catch (err: unknown) {
      console.error('Gemini /api/consult error:', err);
      const errObj = err as { status?: number; code?: number; message?: string };
      let status = typeof errObj?.status === 'number' ? errObj.status : 502;
      let message =
        errObj?.message || 'Unable to complete consultation right now. Please try again shortly.';

      // Extract clean human-readable message if the SDK wrapped a JSON error payload
      try {
        const parsedErr = JSON.parse(message) as {
          error?: { code?: number; message?: string; status?: string };
        };
        if (parsedErr?.error?.message) {
          message = parsedErr.error.message;
        }
        if (typeof parsedErr?.error?.code === 'number') {
          status = parsedErr.error.code;
        }
      } catch {
        // leave plain string message as-is
      }

      if (status === 503 || /UNAVAILABLE|high demand|overloaded/i.test(message)) {
        status = 503;
        message =
          'Kimia Health is experiencing temporary high demand. Please wait a few seconds and try again.';
      } else if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(message)) {
        status = 429;
        message =
          'Consultation quota reached right now. Please try again later or check your API key in Settings > Secrets.';
      } else if (status === 400 && /API_KEY_INVALID|API key/i.test(message)) {
        message =
          'The configured GEMINI_API_KEY was rejected. Please verify it in Settings > Secrets.';
      }

      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kimia Health portal server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
