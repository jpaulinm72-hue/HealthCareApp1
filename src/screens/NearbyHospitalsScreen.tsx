import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Bookmark,
  Calendar,
  ExternalLink,
  Hospital,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
} from 'lucide-react';
import { HospitalPlace, ScreenName } from '../types';
import { useCareData } from '../context/CareDataContext';

interface NearbyHospitalsScreenProps {
  onBookAtHospital: (place: {
    name: string;
    address: string;
    placeId: string;
  }) => void;
  onNavigate: (screen: ScreenName) => void;
}

type FacilityTab = 'hospital' | 'all_care' | 'pharmacy' | 'saved';

const DEFAULT_CENTER = { lat: 37.7749, lng: -122.4194 };

const MapController: React.FC<{
  center: { lat: number; lng: number };
  selectedPlace: HospitalPlace | null;
}> = ({ center, selectedPlace }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (selectedPlace) {
      map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
      map.setZoom(14);
    } else {
      map.panTo(center);
      map.setZoom(12);
    }
  }, [map, center, selectedPlace]);

  return null;
};

const HospitalMarker: React.FC<{
  place: HospitalPlace;
  selected: boolean;
  isSaved: boolean;
  onSelect: () => void;
  onClose: () => void;
  onBook: () => void;
}> = ({ place, selected, isSaved, onSelect, onClose, onBook }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        title={place.name}
        onClick={onSelect}
      >
        <Pin
          background={selected ? '#132968' : isSaved ? '#059669' : '#2260FF'}
          borderColor="#ffffff"
          glyphColor="#ffffff"
          scale={selected ? 1.25 : 1}
        />
      </AdvancedMarker>

      {selected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="p-1 text-slate-900 space-y-1.5">
            <p className="font-display text-sm font-bold leading-snug">{place.name}</p>
            <p className="text-xs text-slate-600 leading-snug">{place.address}</p>
            {place.phone && (
              <p className="font-mono text-xs text-slate-700 tabular-nums">{place.phone}</p>
            )}
            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={onBook}
                className="rounded-lg bg-[#2260FF] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
              >
                Book Visit
              </button>
              {place.directionsUri && (
                <a
                  href={place.directionsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Directions
                </a>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const NearbyHospitalsScreen: React.FC<NearbyHospitalsScreenProps> = ({
  onBookAtHospital,
}) => {
  const {
    savedHospitals,
    saveHospitalBookmark,
    removeHospitalBookmark,
    isHospitalSaved,
  } = useCareData();

  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || ''
  );
  const [center, setCenter] = useState<{ lat: number; lng: number }>(DEFAULT_CENTER);
  const [hasUserLocation, setHasUserLocation] = useState(false);
  const [locating, setLocating] = useState(false);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [activeTab, setActiveTab] = useState<FacilityTab>('hospital');
  const [searchText, setSearchText] = useState('');
  const [places, setPlaces] = useState<HospitalPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<HospitalPlace | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Resolve browser Maps key if not set directly as VITE_ env
  useEffect(() => {
    if (mapsApiKey) return;
    fetch('/api/maps-config')
      .then((res) => res.json())
      .then((data: { apiKey?: string }) => {
        if (data.apiKey) setMapsApiKey(data.apiKey);
      })
      .catch(() => {
        // ignore config fetch error
      });
  }, [mapsApiKey]);

  const checkQuotaError = (status: number, data: { quotaExceeded?: boolean; status?: string }) => {
    if (status === 429 || data.quotaExceeded || data.status === 'RESOURCE_EXHAUSTED') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };

  const fetchNearbyHospitals = useCallback(
    async (lat: number, lng: number, facilityFilter: 'hospital' | 'all_care' | 'pharmacy') => {
      setLoadingPlaces(true);
      setErrorMsg('');
      try {
        const res = await fetch('/api/hospitals/nearby', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat, lng, radiusMeters: 12000, facilityFilter }),
        });
        const data = (await res.json()) as {
          places?: HospitalPlace[];
          error?: string;
          quotaExceeded?: boolean;
          status?: string;
        };
        checkQuotaError(res.status, data);
        if (!res.ok) {
          setErrorMsg(data.error || 'Could not load nearby hospitals right now.');
          return;
        }
        const list = Array.isArray(data.places) ? data.places : [];
        setPlaces(list);
        setSelectedPlace(list[0] || null);
      } catch {
        setErrorMsg('Network error while searching nearby hospitals.');
      } finally {
        setLoadingPlaces(false);
      }
    },
    []
  );

  const handleLocateMe = useCallback(
    (facilityFilter: 'hospital' | 'all_care' | 'pharmacy' = 'hospital') => {
      if (!navigator.geolocation) {
        setErrorMsg('Geolocation is not supported in this browser. Search by city or area below.');
        fetchNearbyHospitals(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng, facilityFilter);
        return;
      }

      setLocating(true);
      setErrorMsg('');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setCenter(coords);
          setHasUserLocation(true);
          setLocating(false);
          fetchNearbyHospitals(coords.lat, coords.lng, facilityFilter);
        },
        () => {
          setLocating(false);
          setErrorMsg(
            'Location permission was not granted. Showing hospitals near default area—or search your city/neighborhood.'
          );
          fetchNearbyHospitals(center.lat, center.lng, facilityFilter);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    },
    [center.lat, center.lng, fetchNearbyHospitals]
  );

  // Initial load on mount
  useEffect(() => {
    handleLocateMe('hospital');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query) {
      const filter = activeTab === 'saved' ? 'hospital' : activeTab;
      fetchNearbyHospitals(center.lat, center.lng, filter);
      return;
    }

    if (activeTab === 'saved') {
      setActiveTab('hospital');
    }

    setLoadingPlaces(true);
    setErrorMsg('');
    try {
      const filter = activeTab === 'saved' ? 'hospital' : activeTab;
      const res = await fetch('/api/hospitals/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          facilityFilter: filter,
          ...(hasUserLocation ? { lat: center.lat, lng: center.lng } : {}),
        }),
      });
      const data = (await res.json()) as {
        places?: HospitalPlace[];
        error?: string;
        quotaExceeded?: boolean;
        status?: string;
      };
      checkQuotaError(res.status, data);
      if (!res.ok) {
        setErrorMsg(data.error || 'Search failed. Please try another city or hospital name.');
        return;
      }
      const list = Array.isArray(data.places) ? data.places : [];
      setPlaces(list);
      if (list[0]) {
        setCenter({ lat: list[0].lat, lng: list[0].lng });
        setSelectedPlace(list[0]);
      } else {
        setSelectedPlace(null);
      }
    } catch {
      setErrorMsg('Network error while searching hospitals.');
    } finally {
      setLoadingPlaces(false);
    }
  };

  const handleTabChange = (tab: FacilityTab) => {
    setActiveTab(tab);
    if (tab !== 'saved') {
      if (searchText.trim()) {
        fetch('/api/hospitals/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: searchText.trim(),
            facilityFilter: tab,
            ...(hasUserLocation ? { lat: center.lat, lng: center.lng } : {}),
          }),
        })
          .then(async (res) => {
            const data = (await res.json()) as {
              places?: HospitalPlace[];
              quotaExceeded?: boolean;
              status?: string;
            };
            checkQuotaError(res.status, data);
            if (res.ok && Array.isArray(data.places)) {
              setPlaces(data.places);
              setSelectedPlace(data.places[0] || null);
            }
          })
          .catch(() => {});
      } else {
        fetchNearbyHospitals(center.lat, center.lng, tab);
      }
    }
  };

  const visibleList = useMemo(() => {
    if (activeTab === 'saved') {
      return savedHospitals;
    }
    return places;
  }, [activeTab, savedHospitals, places]);

  return (
    <div className="space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Nearby Hospitals &amp; Clinics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Live hospital directory powered by Google Maps · Save preferred facilities or book a visit directly
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleLocateMe(activeTab === 'saved' ? 'hospital' : activeTab)}
          disabled={locating || loadingPlaces}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] disabled:opacity-60 whitespace-nowrap self-start lg:self-auto cursor-pointer"
        >
          <LocateFixed className="h-4 w-4" />
          <span>{locating ? 'Locating...' : 'Use My Location'}</span>
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1">
          {(
            [
              { id: 'hospital', label: 'Hospitals' },
              { id: 'all_care', label: 'Clinics & Care' },
              { id: 'pharmacy', label: 'Pharmacies' },
              { id: 'saved', label: `Saved (${savedHospitals.length})` },
            ] as Array<{ id: FacilityTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleTextSearch} className="flex w-full lg:w-[400px] items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search city, zip code, or hospital name..."
              aria-label="Search hospitals by city or name"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF]"
            />
          </div>
          <button
            type="submit"
            disabled={loadingPlaces}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] whitespace-nowrap cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          {errorMsg}
        </div>
      )}

      {/* Split Workspace: Map Left (7 cols), Real Facilities List Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
          <div className="h-[380px] lg:h-[540px] w-full bg-slate-100 relative">
            {mapsApiKey ? (
              <APIProvider apiKey={mapsApiKey} libraries={['marker']} language="en">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={center}
                  defaultZoom={12}
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="h-full w-full"
                >
                  <MapController center={center} selectedPlace={selectedPlace} />

                  {hasUserLocation && (
                    <AdvancedMarker position={center} title="Your current location">
                      <div className="h-4 w-4 rounded-full border-2 border-white bg-[#2260FF] shadow-md" />
                    </AdvancedMarker>
                  )}

                  {places.map((place) => (
                    <HospitalMarker
                      key={place.placeId}
                      place={place}
                      selected={selectedPlace?.placeId === place.placeId}
                      isSaved={isHospitalSaved(place.placeId)}
                      onSelect={() => setSelectedPlace(place)}
                      onClose={() => setSelectedPlace(null)}
                      onBook={() =>
                        onBookAtHospital({
                          name: place.name,
                          address: place.address || place.fullAddress || '',
                          placeId: place.placeId,
                        })
                      }
                    />
                  ))}
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">
                Loading Google Maps view...
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
          <div className="border-b border-slate-200/80 px-5 py-3.5 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              {activeTab === 'saved' ? 'Saved Medical Centers' : 'Verified Nearby Results'}
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {loadingPlaces ? 'Loading...' : `${visibleList.length} found`}
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 max-h-[500px] overflow-y-auto">
            {activeTab === 'saved' ? (
              savedHospitals.length === 0 ? (
                <div className="p-8 text-center">
                  <Hospital className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-700">No saved hospitals yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Bookmark any nearby hospital to keep its address and phone synced to your profile.
                  </p>
                </div>
              ) : (
                savedHospitals.map((hosp) => (
                  <div key={hosp.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#2260FF]">{hosp.facilityType}</p>
                        <h4 className="font-display text-sm font-bold text-slate-900 truncate">
                          {hosp.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-600">{hosp.address}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeHospitalBookmark(hosp.id)}
                        aria-label={`Remove ${hosp.name} from saved`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Bookmark className="h-4 w-4" fill="currentColor" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onBookAtHospital({
                            name: hosp.name,
                            address: hosp.address,
                            placeId: hosp.placeId,
                          })
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2260FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book Visit</span>
                      </button>
                      {hosp.phone && (
                        <a
                          href={`tel:${hosp.phone}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:bg-slate-50 tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          <span>{hosp.phone}</span>
                        </a>
                      )}
                      {hosp.googleMapsUri && (
                        <a
                          href={hosp.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )
            ) : loadingPlaces && places.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Finding verified medical facilities near you...
              </div>
            ) : places.length === 0 ? (
              <div className="p-8 text-center">
                <MapPin className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-700">No facilities found here</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try broadening your search with a city or neighborhood name above.
                </p>
              </div>
            ) : (
              places.map((place) => {
                const selected = selectedPlace?.placeId === place.placeId;
                const saved = isHospitalSaved(place.placeId);
                return (
                  <div
                    key={place.placeId}
                    onClick={() => setSelectedPlace(place)}
                    className={`p-4 space-y-2.5 transition-colors cursor-pointer ${
                      selected ? 'bg-[#EFF4FF]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                          <span className="font-medium text-[#2260FF]">{place.facilityType}</span>
                          {place.openNow !== null && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={place.openNow ? 'font-medium text-emerald-700' : 'text-slate-500'}>
                                {place.openNow ? 'Open now' : 'Closed'}
                              </span>
                            </>
                          )}
                          {typeof place.distanceKm === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{place.distanceKm} km</span>
                            </>
                          )}
                        </div>
                        <h4 className="mt-0.5 font-display text-sm font-bold text-slate-900">
                          {place.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-600">{place.address}</p>
                        {place.rating !== null && (
                          <p className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-slate-700 tabular-nums">
                            <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" />
                            <span>{place.rating.toFixed(1)}</span>
                            {place.userRatingCount !== null && (
                              <span className="text-slate-400">({place.userRatingCount})</span>
                            )}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (saved) {
                            removeHospitalBookmark(place.placeId);
                          } else {
                            saveHospitalBookmark(place);
                          }
                        }}
                        aria-label={saved ? `Remove ${place.name}` : `Save ${place.name}`}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          saved
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-[#2260FF] hover:text-[#2260FF]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-2 pt-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onBookAtHospital({
                            name: place.name,
                            address: place.address || place.fullAddress || '',
                            placeId: place.placeId,
                          })
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2260FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book Visit</span>
                      </button>

                      {place.directionsUri && (
                        <a
                          href={place.directionsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF]"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>Directions</span>
                        </a>
                      )}

                      {place.phone && (
                        <a
                          href={`tel:${place.phone}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-slate-700 hover:bg-slate-50 tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          <span>Call</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default NearbyHospitalsScreen;
