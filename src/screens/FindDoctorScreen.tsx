import React, { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  ExternalLink,
  Hospital,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
} from 'lucide-react';
import { AppointmentPrefill, HospitalPlace, ScreenName } from '../types';
import { useCareData } from '../context/CareDataContext';

interface FindDoctorScreenProps {
  onNavigate?: (screen: ScreenName) => void;
  onBookWithPrefill?: (prefill: AppointmentPrefill) => void;
}

const SPECIALTY_CHIPS = [
  { label: 'All Doctors', query: '' },
  { label: 'General Practice', query: 'general practitioner clinic' },
  { label: 'Cardiology', query: 'cardiologist' },
  { label: 'Pediatrics', query: 'pediatrician' },
  { label: 'Dermatology', query: 'dermatologist' },
  { label: 'Dentist', query: 'dentist' },
];

const FindDoctorScreen: React.FC<FindDoctorScreenProps> = ({
  onNavigate,
  onBookWithPrefill,
}) => {
  const { savedHospitals, isHospitalSaved, saveHospitalBookmark, removeHospitalBookmark } =
    useCareData();
  const [selectedSpecialty, setSelectedSpecialty] = useState('All Doctors');
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState<HospitalPlace[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const fetchNearbyDoctors = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    setError('');
    setHasSearched(true);
    try {
      const res = await fetch('/api/hospitals/nearby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat,
          lng,
          radiusMeters: 15000,
          facilityFilter: 'doctor',
        }),
      });
      const data = (await res.json()) as { places?: HospitalPlace[]; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not load nearby doctors right now.');
        setPlaces([]);
        return;
      }
      setPlaces(Array.isArray(data.places) ? data.places : []);
    } catch {
      setError('Unable to reach the directory service. Please try again.');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchDoctorsByText = useCallback(
    async (queryText: string, biasCoords?: { lat: number; lng: number } | null) => {
      const trimmed = queryText.trim();
      if (!trimmed) return;
      setLoading(true);
      setError('');
      setHasSearched(true);
      try {
        const res = await fetch('/api/hospitals/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: trimmed,
            facilityFilter: 'doctor',
            ...(biasCoords ? { lat: biasCoords.lat, lng: biasCoords.lng } : {}),
          }),
        });
        const data = (await res.json()) as { places?: HospitalPlace[]; error?: string };
        if (!res.ok) {
          setError(data.error || 'Could not search doctors right now.');
          setPlaces([]);
          return;
        }
        setPlaces(Array.isArray(data.places) ? data.places : []);
      } catch {
        setError('Unable to reach the directory service. Please try again.');
        setPlaces([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Location is not supported by your browser. Enter a city or area to search.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(nextCoords);
        setLocating(false);
        setSelectedSpecialty('All Doctors');
        fetchNearbyDoctors(nextCoords.lat, nextCoords.lng);
      },
      () => {
        setLocating(false);
        setError('Location permission denied. Enter your city, neighborhood, or clinic name below.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [fetchNearbyDoctors]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(nextCoords);
        fetchNearbyDoctors(nextCoords.lat, nextCoords.lng);
      },
      () => {
        // Leave empty state prompting user to search or share location
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [fetchNearbyDoctors]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchDoctorsByText(searchQuery, coords);
    } else if (coords) {
      fetchNearbyDoctors(coords.lat, coords.lng);
    } else {
      handleUseMyLocation();
    }
  };

  const handleSpecialtyClick = (chip: (typeof SPECIALTY_CHIPS)[number]) => {
    setSelectedSpecialty(chip.label);
    if (!chip.query) {
      if (searchQuery.trim()) {
        searchDoctorsByText(searchQuery, coords);
      } else if (coords) {
        fetchNearbyDoctors(coords.lat, coords.lng);
      }
      return;
    }
    const locationPart = searchQuery.trim();
    const combined = locationPart ? `${chip.query} near ${locationPart}` : chip.query;
    searchDoctorsByText(combined, coords);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Find a Doctor
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Search real doctors, specialists, and medical clinics via Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating || loading}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Navigation className="h-4 w-4 text-[#2260FF]" />
            <span>{locating ? 'Locating...' : 'Use My Location'}</span>
          </button>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('NearbyHospitalsScreen')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Hospital className="h-4 w-4 text-[#2260FF]" />
              <span>Hospitals Map</span>
            </button>
          )}
        </div>
      </div>

      {/* Real Search Form */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city, specialty, or doctor name (e.g., cardiologist Kinshasa)..."
            aria-label="Search real doctors or clinics"
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a4fd6] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>Search</span>
        </button>
      </form>

      {/* Specialty Chips */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1 w-fit">
        {SPECIALTY_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => handleSpecialtyClick(chip)}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              selectedSpecialty === chip.label
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#2260FF]" />
          <p className="mt-2.5 text-sm font-medium text-slate-600">
            Searching real doctors and clinics on Google Maps...
          </p>
        </div>
      ) : places.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-slate-900">
            {hasSearched ? 'No matching doctors or clinics found' : 'Search real doctors near you'}
          </p>
          <p className="mx-auto max-w-md text-sm text-slate-500">
            {hasSearched
              ? 'Try a broader city name, choose another specialty, or open the live Hospitals Map.'
              : 'Allow location access or type your city and specialty above to view verified doctors and medical clinics from Google Maps.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="min-h-[42px] rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
            >
              Find Doctors Near Me
            </button>
            {savedHospitals.length > 0 && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('NearbyHospitalsScreen')}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] cursor-pointer"
              >
                View {savedHospitals.length} Saved Hospitals
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {places.map((place) => {
            const saved = isHospitalSaved(place.placeId);
            return (
              <article
                key={place.placeId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#2260FF] capitalize">
                        {place.facilityType.replace(/_/g, ' ')}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 leading-snug">
                        {place.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        saved ? removeHospitalBookmark(place.placeId) : saveHospitalBookmark(place)
                      }
                      aria-label={saved ? 'Remove saved clinic' : 'Save clinic'}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        saved
                          ? 'border-[#2260FF]/30 bg-[#EFF4FF] text-[#2260FF]'
                          : 'border-slate-200 text-slate-400 hover:text-[#2260FF]'
                      }`}
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    {place.rating !== null && (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-mono tabular-nums">{place.rating.toFixed(1)}</span>
                        {place.userRatingCount !== null && (
                          <span className="text-slate-400">({place.userRatingCount})</span>
                        )}
                      </span>
                    )}
                    {place.openNow !== null && (
                      <span
                        className={`font-medium ${
                          place.openNow ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {place.openNow ? 'Open now' : 'Closed'}
                      </span>
                    )}
                    {typeof place.distanceKm === 'number' && (
                      <span className="font-mono text-slate-500 tabular-nums">
                        {place.distanceKm} km
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    {place.address && (
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{place.address}</span>
                      </p>
                    )}
                    {place.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <a
                          href={`tel:${place.phone}`}
                          className="font-mono text-slate-700 hover:text-[#2260FF] hover:underline"
                        >
                          {place.phone}
                        </a>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onBookWithPrefill) {
                        onBookWithPrefill({
                          title: `Visit at ${place.name}`,
                          doctorName: place.name,
                          hospitalName: place.name,
                          hospitalAddress: place.address,
                          hospitalPlaceId: place.placeId,
                        });
                      } else if (onNavigate) {
                        onNavigate('AppointmentsScreen');
                      }
                    }}
                    className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1a4fd6] cursor-pointer"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Book Appointment</span>
                  </button>

                  {(place.directionsUri || place.googleMapsUri) && (
                    <a
                      href={place.directionsUri || place.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open in Google Maps</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FindDoctorScreen;
