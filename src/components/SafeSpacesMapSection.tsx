import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
  APILoadingStatus,
  type MapCameraChangedEvent,
  type MapCameraProps,
} from '@vis.gl/react-google-maps';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  HeartHandshake,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  PlusCircle,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import { MAP_CITIES } from '../data/editorialData';
import type { TranslationBundle } from '../i18n/translations';
import {
  FIELD_LIMITS,
  type MapPlaceResult,
  type SafeSpace,
  type SpaceReview,
  type SpaceType,
  type SupportFocus,
  type SupportModality,
  type SupportProfessional,
  type SupportSpecialty,
} from '../types';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

type MapCategoryFilter = 'all' | 'spaces' | 'professionals';

interface ResolvedProfessional {
  prof: SupportProfessional;
  spaceKey: string;
  location: { lat: number; lng: number };
  googleMapsUri?: string;
}

type SelectedMapItem =
  | { kind: 'place'; place: MapPlaceResult }
  | { kind: 'professional'; item: ResolvedProfessional };

interface PlaceResultLike {
  id?: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: { lat: (() => number) | number; lng: (() => number) | number } | null;
  rating?: number | null;
  userRatingCount?: number | null;
  types?: string[] | null;
  googleMapsURI?: string | null;
}

interface SafeSpacesMapSectionProps {
  t: TranslationBundle;
  user: User | null;
  reviews: SpaceReview[];
  communitySpaces: SafeSpace[];
  supportProfessionals: SupportProfessional[];
  onRefreshData: () => void;
}

function toSpaceKey(raw: string): string {
  return `place_${raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`;
}

function toProfSpaceKey(id: string): string {
  return `prof_${id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`;
}

function extractLatLng(
  loc: { lat: (() => number) | number; lng: (() => number) | number } | null | undefined
): { lat: number; lng: number } | null {
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
  const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429')
  );
}

function safeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

function usePlacesLibraryValue() {
  return useMapsLibrary('places');
}

type PlacesLibraryHandle = ReturnType<typeof usePlacesLibraryValue>;

const PlacesLibraryBridge: React.FC<{ onReady: (lib: PlacesLibraryHandle) => void }> = ({
  onReady,
}) => {
  const placesLib = useMapsLibrary('places');
  useEffect(() => {
    onReady(placesLib);
  }, [placesLib, onReady]);
  return null;
};

interface MarkerWithInfoProps {
  t: TranslationBundle;
  place: MapPlaceResult;
  isSelected: boolean;
  isVerified: boolean;
  reviewCount: number;
  avgScore: number | null;
  onSelect: (place: MapPlaceResult) => void;
  onClose: () => void;
}

const SpaceMarkerWithInfoWindow: React.FC<MarkerWithInfoProps> = ({
  t,
  place,
  isSelected,
  isVerified,
  reviewCount,
  avgScore,
  onSelect,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.name}
        onClick={() => onSelect(place)}
      >
        <Pin
          background={isVerified ? '#881337' : '#292524'}
          borderColor={isSelected ? '#FBF9F5' : '#1C1917'}
          glyphColor="#FBF9F5"
          scale={isSelected ? 1.25 : 1.0}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={270}>
          <div className="p-1 text-[#1C1917] space-y-1.5 font-sans">
            <p className="text-[11px] font-medium text-[#881337]">
              {isVerified ? t.map.infoVerified : t.map.infoDetected}
            </p>
            <h4 className="font-serif text-base font-semibold leading-snug">{place.name}</h4>
            <p className="text-xs text-[#57534E]">{place.formattedAddress}</p>
            {avgScore !== null ? (
              <p className="text-xs font-mono tabular-nums text-[#1C1917]">
                {t.map.infoScore(avgScore.toFixed(1), reviewCount)}
              </p>
            ) : (
              <p className="text-xs text-[#57534E]">{t.map.infoNoReviews}</p>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const ProfessionalMarkerWithInfoWindow: React.FC<{
  t: TranslationBundle;
  item: ResolvedProfessional;
  isSelected: boolean;
  reviewCount: number;
  avgScore: number | null;
  onSelect: (item: ResolvedProfessional) => void;
  onClose: () => void;
}> = ({ t, item, isSelected, reviewCount, avgScore, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={item.location}
        title={item.prof.name}
        onClick={() => onSelect(item)}
      >
        <Pin
          background="#0F766E"
          borderColor={isSelected ? '#FBF9F5' : '#134E4A'}
          glyphColor="#FBF9F5"
          scale={isSelected ? 1.25 : 1.05}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={280}>
          <div className="p-1 text-[#1C1917] space-y-1.5 font-sans">
            <p className="text-[11px] font-medium text-[#0F766E]">{t.map.infoProfessional}</p>
            <h4 className="font-serif text-base font-semibold leading-snug">{item.prof.name}</h4>
            <p className="text-xs font-medium text-[#292524]">
              {t.enums.specialties[item.prof.specialty]} · {t.enums.modalities[item.prof.modality]}
            </p>
            <p className="text-xs text-[#57534E]">
              {item.prof.address}, {item.prof.city}
            </p>
            {avgScore !== null ? (
              <p className="text-xs font-mono tabular-nums text-[#1C1917]">
                {t.map.infoScore(avgScore.toFixed(1), reviewCount)}
              </p>
            ) : (
              <p className="text-xs text-[#57534E]">{t.map.infoNoReviews}</p>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface MapViewportContentProps {
  t: TranslationBundle;
  selectedCityId: string;
  customQuery: string;
  searchNonce: number;
  mapCategory: MapCategoryFilter;
  places: MapPlaceResult[];
  setPlaces: React.Dispatch<React.SetStateAction<MapPlaceResult[]>>;
  supportProfessionals: SupportProfessional[];
  resolvedProfessionals: ResolvedProfessional[];
  setResolvedProfessionals: React.Dispatch<React.SetStateAction<ResolvedProfessional[]>>;
  selectedItem: SelectedMapItem | null;
  setSelectedItem: React.Dispatch<React.SetStateAction<SelectedMapItem | null>>;
  panTarget: { lat: number; lng: number; nonce: number } | null;
  reviewsByKey: Record<string, SpaceReview[]>;
  onlyVerified: boolean;
  onSearchStateChange: (state: { loading: boolean; error: string | null }) => void;
}

const MapViewportContent: React.FC<MapViewportContentProps> = ({
  t,
  selectedCityId,
  customQuery,
  searchNonce,
  mapCategory,
  places,
  setPlaces,
  supportProfessionals,
  resolvedProfessionals,
  setResolvedProfessionals,
  selectedItem,
  setSelectedItem,
  panTarget,
  reviewsByKey,
  onlyVerified,
  onSearchStateChange,
}) => {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const activeCity = useMemo(
    () => MAP_CITIES.find((c) => c.id === selectedCityId) || MAP_CITIES[0],
    [selectedCityId]
  );

  const [camera, setCamera] = useState<MapCameraProps>({
    center: activeCity.center,
    zoom: activeCity.zoom,
  });

  useEffect(() => {
    setCamera({
      center: activeCity.center,
      zoom: activeCity.zoom,
    });
  }, [activeCity.id, activeCity.center, activeCity.zoom]);

  useEffect(() => {
    if (!panTarget) return;
    setCamera({
      center: { lat: panTarget.lat, lng: panTarget.lng },
      zoom: 14,
    });
  }, [panTarget]);

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera(ev.detail);
  }, []);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const searchMsgRef = useRef(t.map.placesError);
  searchMsgRef.current = t.map.placesError;

  const proGeoCacheRef = useRef<
    Record<string, { location: { lat: number; lng: number }; googleMapsUri?: string }>
  >({});

  useEffect(() => {
    if (!placesLib) return;

    const trimmedCustom = customQuery.trim();
    const textQuery = trimmedCustom
      ? `${trimmedCustom} tango ${selectedCityId}`
      : `milonga escuela tango danza ${selectedCityId}`;
    const requestKey = `${selectedCityId}::${textQuery}::${searchNonce}`;

    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    const runSearch = async () => {
      onSearchStateChange({ loading: true, error: null });
      try {
        const { places: foundPlaces } = await placesLib.Place.searchByText({
          textQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'types',
            'googleMapsURI',
          ],
          maxResultCount: 12,
          locationBias: {
            center: activeCity.center,
            radius: 12000,
          },
        });

        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;

        const rawPlaces = (foundPlaces || []) as PlaceResultLike[];
        const mapped: MapPlaceResult[] = rawPlaces
          .filter((p) => Boolean(p.location && p.displayName))
          .map((p) => {
            const loc = extractLatLng(p.location)!;
            const pid = p.id || `${loc.lat}_${loc.lng}`;
            return {
              placeId: pid,
              spaceKey: toSpaceKey(pid),
              name: p.displayName || 'Tango',
              formattedAddress: p.formattedAddress || selectedCityId,
              city: selectedCityId,
              location: loc,
              rating: p.rating ?? undefined,
              userRatingCount: p.userRatingCount ?? undefined,
              types: p.types ?? undefined,
              googleMapsUri: p.googleMapsURI ?? undefined,
            };
          });

        setPlaces(mapped);
        setSelectedItem((prev) => {
          if (prev?.kind === 'professional') return prev;
          return mapped.length > 0 ? { kind: 'place', place: mapped[0] } : null;
        });
        onSearchStateChange({ loading: false, error: null });
      } catch (err: unknown) {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onSearchStateChange({
          loading: false,
          error: searchMsgRef.current,
        });
      } finally {
        inFlightRef.current = null;
      }
    };

    if (inFlightRef.current && inFlightRef.current.key === requestKey) {
      void inFlightRef.current.promise;
    } else {
      const promise = runSearch();
      inFlightRef.current = { key: requestKey, promise };
    }

    return () => {
      cancelled = true;
    };
  }, [
    placesLib,
    selectedCityId,
    customQuery,
    searchNonce,
    activeCity.center,
    setPlaces,
    setSelectedItem,
    onSearchStateChange,
  ]);

  useEffect(() => {
    if (!placesLib) return;
    if (supportProfessionals.length === 0) {
      setResolvedProfessionals([]);
      return;
    }

    let cancelled = false;

    const resolveProfessionals = async () => {
      const resolvedList: ResolvedProfessional[] = [];

      for (const prof of supportProfessionals) {
        const cacheKey = `${prof.id}::${prof.placeId}::${prof.address}::${prof.city}`;
        const cached = proGeoCacheRef.current[cacheKey];
        if (cached) {
          resolvedList.push({
            prof,
            spaceKey: toProfSpaceKey(prof.id),
            location: cached.location,
            googleMapsUri: cached.googleMapsUri,
          });
          continue;
        }

        try {
          let resolvedLoc: { lat: number; lng: number } | null = null;
          let resolvedUri: string | undefined;

          if (prof.placeId) {
            const placeInst = new placesLib.Place({ id: prof.placeId });
            await placeInst.fetchFields({ fields: ['location', 'googleMapsURI'] });
            const rawInst = placeInst as unknown as PlaceResultLike;
            resolvedLoc = extractLatLng(rawInst.location);
            resolvedUri = rawInst.googleMapsURI ?? undefined;
          } else if (prof.address && prof.city) {
            const { places: found } = await placesLib.Place.searchByText({
              textQuery: `${prof.address}, ${prof.city}`,
              fields: ['location', 'googleMapsURI'],
              maxResultCount: 1,
            });
            const first = ((found || []) as PlaceResultLike[])[0];
            if (first) {
              resolvedLoc = extractLatLng(first.location);
              resolvedUri = first.googleMapsURI ?? undefined;
            }
          }

          if (resolvedLoc) {
            proGeoCacheRef.current[cacheKey] = {
              location: resolvedLoc,
              googleMapsUri: resolvedUri,
            };
            resolvedList.push({
              prof,
              spaceKey: toProfSpaceKey(prof.id),
              location: resolvedLoc,
              googleMapsUri: resolvedUri,
            });
          }
        } catch (err: unknown) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }

      if (!cancelled) {
        setResolvedProfessionals(resolvedList);
      }
    };

    void resolveProfessionals();

    return () => {
      cancelled = true;
    };
  }, [placesLib, supportProfessionals, setResolvedProfessionals]);

  const visiblePlaces = useMemo(() => {
    if (mapCategory === 'professionals') return [];
    if (!onlyVerified) return places;
    return places.filter((p) => (reviewsByKey[p.spaceKey]?.length || 0) > 0);
  }, [places, mapCategory, onlyVerified, reviewsByKey]);

  const visibleProfessionals = useMemo(() => {
    if (mapCategory === 'spaces') return [];
    return resolvedProfessionals;
  }, [resolvedProfessionals, mapCategory]);

  if (apiStatus === APILoadingStatus.AUTH_FAILURE || apiStatus === APILoadingStatus.FAILED) {
    return (
      <div className="w-full h-full bg-[#F2EFE9] flex flex-col items-center justify-center p-8 text-center space-y-2">
        <MapPin className="w-7 h-7 text-[#881337]" />
        <p className="font-serif text-xl font-semibold text-[#1C1917]">
          {t.map.mapInitErrorTitle}
        </p>
        <p className="text-xs text-[#57534E] max-w-md">{t.map.mapInitErrorBody}</p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      center={camera.center}
      zoom={camera.zoom}
      onCameraChanged={handleCameraChanged}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      gestureHandling="cooperative"
      className="w-full h-full"
    >
      {visiblePlaces.map((place) => {
        const placeReviews = reviewsByKey[place.spaceKey] || [];
        const isVerified = placeReviews.length > 0;
        const avgScore =
          placeReviews.length > 0
            ? placeReviews.reduce((acc, r) => acc + r.safetyScore, 0) / placeReviews.length
            : null;

        return (
          <SpaceMarkerWithInfoWindow
            key={place.placeId}
            t={t}
            place={place}
            isSelected={selectedItem?.kind === 'place' && selectedItem.place.placeId === place.placeId}
            isVerified={isVerified}
            reviewCount={placeReviews.length}
            avgScore={avgScore}
            onSelect={(p) => setSelectedItem({ kind: 'place', place: p })}
            onClose={() => setSelectedItem(null)}
          />
        );
      })}

      {visibleProfessionals.map((item) => {
        const profReviews = reviewsByKey[item.spaceKey] || [];
        const avgScore =
          profReviews.length > 0
            ? profReviews.reduce((acc, r) => acc + r.safetyScore, 0) / profReviews.length
            : null;

        return (
          <ProfessionalMarkerWithInfoWindow
            key={item.prof.id}
            t={t}
            item={item}
            isSelected={
              selectedItem?.kind === 'professional' && selectedItem.item.prof.id === item.prof.id
            }
            reviewCount={profReviews.length}
            avgScore={avgScore}
            onSelect={(pro) => setSelectedItem({ kind: 'professional', item: pro })}
            onClose={() => setSelectedItem(null)}
          />
        );
      })}
    </GoogleMap>
  );
};

interface SafeSpacesMapContentProps extends SafeSpacesMapSectionProps {
  hasMapsKey: boolean;
}

const SafeSpacesMapContent: React.FC<SafeSpacesMapContentProps> = ({
  t,
  user,
  reviews,
  communitySpaces,
  supportProfessionals,
  onRefreshData,
  hasMapsKey,
}) => {
  const isAdmin = isAdminUser(user);
  const [placesLib, setPlacesLib] = useState<PlacesLibraryHandle>(null);

  const [selectedCityId, setSelectedCityId] = useState<string>('Barcelona');
  const [mapCategory, setMapCategory] = useState<MapCategoryFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [searchNonce, setSearchNonce] = useState(0);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const [places, setPlaces] = useState<MapPlaceResult[]>([]);
  const [resolvedProfessionals, setResolvedProfessionals] = useState<ResolvedProfessional[]>([]);
  const [selectedItem, setSelectedItem] = useState<SelectedMapItem | null>(null);
  const [panTarget, setPanTarget] = useState<{ lat: number; lng: number; nonce: number } | null>(
    null
  );
  const [searchState, setSearchState] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });

  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [safetyScore, setSafetyScore] = useState(5);
  const [hasVisibleProtocol, setHasVisibleProtocol] = useState(true);
  const [respectfulCabeceo, setRespectfulCabeceo] = useState(true);
  const [staffResponsive, setStaffResponsive] = useState(true);
  const [reviewerLabel, setReviewerLabel] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  // Space nomination form state
  const [showNominationForm, setShowNominationForm] = useState(false);
  const [nomName, setNomName] = useState('');
  const [nomType, setNomType] = useState<SpaceType>('Milonga');
  const [nomCity, setNomCity] = useState('Barcelona');
  const [nomNeighborhood, setNomNeighborhood] = useState('');
  const [nomAddress, setNomAddress] = useState('');
  const [nomSchedule, setNomSchedule] = useState('');
  const [nomWhySafe, setNomWhySafe] = useState('');
  const [nomContact, setNomContact] = useState('');
  const [nomSubmitting, setNomSubmitting] = useState(false);
  const [nomFeedback, setNomFeedback] = useState<string | null>(null);

  // Support professional form state
  const [showProForm, setShowProForm] = useState(false);
  const [proName, setProName] = useState('');
  const [proSpecialty, setProSpecialty] = useState<SupportSpecialty>('Psicologia del trauma');
  const [proFocus, setProFocus] = useState<SupportFocus>('Agressions físiques i psicològiques');
  const [proModality, setProModality] = useState<SupportModality>('Presencial i Online');
  const [proCity, setProCity] = useState('Barcelona');
  const [proAddress, setProAddress] = useState('');
  const [proPlaceId, setProPlaceId] = useState('');
  const [proLocatedAddress, setProLocatedAddress] = useState<string | null>(null);
  const [proLocating, setProLocating] = useState(false);
  const [proCollegiateNumber, setProCollegiateNumber] = useState('');
  const [proLanguages, setProLanguages] = useState('Español');
  const [proPhone, setProPhone] = useState('');
  const [proEmail, setProEmail] = useState('');
  const [proWeb, setProWeb] = useState('');
  const [proDescription, setProDescription] = useState('');
  const [proSubmitting, setProSubmitting] = useState(false);
  const [proFeedback, setProFeedback] = useState<string | null>(null);

  const reviewsByKey = useMemo(() => {
    const grouped: Record<string, SpaceReview[]> = {};
    for (const r of reviews) {
      if (!grouped[r.spaceKey]) grouped[r.spaceKey] = [];
      grouped[r.spaceKey].push(r);
    }
    return grouped;
  }, [reviews]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(searchInput);
    setSearchNonce((n) => n + 1);
  };

  const selectedSpaceKey = useMemo(() => {
    if (!selectedItem) return null;
    return selectedItem.kind === 'place' ? selectedItem.place.spaceKey : selectedItem.item.spaceKey;
  }, [selectedItem]);

  const selectedReviews = useMemo(() => {
    if (!selectedSpaceKey) return [];
    return reviewsByKey[selectedSpaceKey] || [];
  }, [selectedSpaceKey, reviewsByKey]);

  const selectedStats = useMemo(() => {
    if (selectedReviews.length === 0) return null;
    const count = selectedReviews.length;
    const avg = selectedReviews.reduce((s, r) => s + r.safetyScore, 0) / count;
    const protocolPct = Math.round(
      (selectedReviews.filter((r) => r.hasVisibleProtocol).length / count) * 100
    );
    const cabeceoPct = Math.round(
      (selectedReviews.filter((r) => r.respectfulCabeceo).length / count) * 100
    );
    const staffPct = Math.round(
      (selectedReviews.filter((r) => r.staffResponsive).length / count) * 100
    );
    return { count, avg, protocolPct, cabeceoPct, staffPct };
  }, [selectedReviews]);

  const visiblePlaces = useMemo(() => {
    if (mapCategory === 'professionals') return [];
    if (!onlyVerified) return places;
    return places.filter((p) => (reviewsByKey[p.spaceKey]?.length || 0) > 0);
  }, [places, mapCategory, onlyVerified, reviewsByKey]);

  const visibleResolvedProfessionals = useMemo(() => {
    if (mapCategory === 'spaces') return [];
    const cityNorm = selectedCityId.toLowerCase();
    const sorted = [...resolvedProfessionals].sort((a, b) => {
      const aMatch = a.prof.city.toLowerCase().includes(cityNorm) ? 0 : 1;
      const bMatch = b.prof.city.toLowerCase().includes(cityNorm) ? 0 : 1;
      return aMatch - bMatch;
    });
    if (mapCategory === 'professionals') return sorted;
    return sorted.filter((item) => {
      const c = item.prof.city.toLowerCase();
      return c.includes(cityNorm) || cityNorm.includes(c);
    });
  }, [resolvedProfessionals, mapCategory, selectedCityId]);

  const totalVisibleOnPanel = visiblePlaces.length + visibleResolvedProfessionals.length;

  const focusProfessionalOnMap = (profId: string) => {
    const resolved = resolvedProfessionals.find((r) => r.prof.id === profId);
    if (resolved) {
      setSelectedItem({ kind: 'professional', item: resolved });
      setPanTarget({
        lat: resolved.location.lat,
        lng: resolved.location.lng,
        nonce: Date.now(),
      });
      setShowReviewForm(false);
      setReviewFeedback(null);
      const mapEl = document.getElementById('mapa-espais');
      if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLocateProAddress = async () => {
    if (!placesLib || !proAddress.trim() || !proCity.trim()) return;
    setProLocating(true);
    setProFeedback(null);
    try {
      const { places: found } = await placesLib.Place.searchByText({
        textQuery: `${proAddress.trim()}, ${proCity.trim()}`,
        fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
        maxResultCount: 3,
      });
      const first = ((found || []) as PlaceResultLike[])[0];
      if (first?.id && first.location) {
        setProPlaceId(first.id.slice(0, 140));
        setProLocatedAddress(first.formattedAddress || first.displayName || proAddress.trim());
      } else {
        setProPlaceId('');
        setProLocatedAddress(null);
        setProFeedback(t.map.proLocateNotFound);
      }
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setProFeedback(t.map.proLocateNotFound);
    } finally {
      setProLocating(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setReviewFeedback(null);

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setReviewFeedback(t.map.reviewLoginRequired);
        return;
      }
    }

    const cleanComment = reviewComment.trim().slice(0, FIELD_LIMITS.COMMENT_MAX);
    const cleanLabel = (reviewerLabel.trim() || t.map.reviewAliasPlaceholder).slice(0, 80);

    if (cleanComment.length < FIELD_LIMITS.COMMENT_MIN) {
      setReviewFeedback(t.map.reviewMinChars(FIELD_LIMITS.COMMENT_MIN));
      return;
    }

    const targetKey =
      selectedItem.kind === 'place' ? selectedItem.place.spaceKey : selectedItem.item.spaceKey;
    const targetName =
      selectedItem.kind === 'place' ? selectedItem.place.name : selectedItem.item.prof.name;
    const targetCity =
      selectedItem.kind === 'place' ? selectedItem.place.city : selectedItem.item.prof.city;

    setReviewSubmitting(true);
    try {
      await addDoc(collection(db, 'space_reviews'), {
        spaceKey: targetKey,
        spaceName: targetName.slice(0, FIELD_LIMITS.SPACE_NAME_MAX),
        city: targetCity.slice(0, FIELD_LIMITS.CITY_MAX),
        reviewerUid: activeUser.uid,
        reviewerLabel: cleanLabel,
        safetyScore,
        hasVisibleProtocol,
        respectfulCabeceo,
        staffResponsive,
        comment: cleanComment,
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      setReviewerLabel('');
      setShowReviewForm(false);
      setReviewFeedback(t.map.reviewSuccess);
      onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'space_reviews');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleSubmitNomination = async (e: React.FormEvent) => {
    e.preventDefault();
    setNomFeedback(null);

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setNomFeedback(t.map.nomFeedbackLogin);
        return;
      }
    }

    if (nomWhySafe.trim().length < FIELD_LIMITS.WHY_SAFE_MIN) {
      setNomFeedback(t.map.nomFeedbackMin(FIELD_LIMITS.WHY_SAFE_MIN));
      return;
    }

    setNomSubmitting(true);
    try {
      await addDoc(collection(db, 'space_nominations'), {
        nomineeUid: activeUser.uid,
        name: nomName.trim().slice(0, 140),
        spaceType: nomType,
        city: nomCity.trim().slice(0, 80),
        neighborhood: nomNeighborhood.trim().slice(0, 80) || 'Centre',
        address: nomAddress.trim().slice(0, 200),
        schedule: nomSchedule.trim().slice(0, 160),
        whySafe: nomWhySafe.trim().slice(0, 1000),
        contactInfo: nomContact.trim().slice(0, 140),
        status: 'pendent',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNomName('');
      setNomNeighborhood('');
      setNomAddress('');
      setNomSchedule('');
      setNomWhySafe('');
      setNomContact('');
      setNomFeedback(t.map.nomFeedbackSuccess);
      onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'space_nominations');
    } finally {
      setNomSubmitting(false);
    }
  };

  const handleSubmitProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    setProFeedback(null);

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setProFeedback(t.map.nomFeedbackLogin);
        return;
      }
    }

    const cleanDesc = proDescription.trim().slice(0, 800);
    if (cleanDesc.length < FIELD_LIMITS.DESCRIPTION_MIN) {
      setProFeedback(t.map.proErrMin(FIELD_LIMITS.DESCRIPTION_MIN));
      return;
    }

    let resolvedId = proPlaceId;
    if (!resolvedId && placesLib && proAddress.trim().length >= 4 && proCity.trim().length >= 2) {
      try {
        const { places: found } = await placesLib.Place.searchByText({
          textQuery: `${proAddress.trim()}, ${proCity.trim()}`,
          fields: ['id', 'location'],
          maxResultCount: 1,
        });
        const first = ((found || []) as PlaceResultLike[])[0];
        if (first?.id && first.location) {
          resolvedId = first.id.slice(0, 140);
          setProPlaceId(resolvedId);
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    }

    if (!resolvedId && placesLib && proModality !== 'Online') {
      setProFeedback(t.map.proErrLocation);
      return;
    }

    setProSubmitting(true);
    const adminSubmit = isAdminUser(activeUser);
    try {
      if (adminSubmit) {
        await addDoc(collection(db, 'support_professionals'), {
          name: proName.trim().slice(0, 140),
          specialty: proSpecialty,
          supportFocus: proFocus,
          modality: proModality,
          city: proCity.trim().slice(0, 80),
          address: proAddress.trim().slice(0, 200),
          placeId: resolvedId,
          collegiateNumber: proCollegiateNumber.trim().slice(0, 100),
          languages: proLanguages.trim().slice(0, 120),
          contactPhone: proPhone.trim().slice(0, 40),
          contactEmail: proEmail.trim().slice(0, 120),
          websiteUrl: proWeb.trim().slice(0, 250),
          description: cleanDesc,
          verifiedBy: t.brandName,
          createdBy: activeUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProFeedback(t.map.proSuccessAdmin);
        setMapCategory('all');
      } else {
        await addDoc(collection(db, 'professional_nominations'), {
          nomineeUid: activeUser.uid,
          name: proName.trim().slice(0, 140),
          specialty: proSpecialty,
          supportFocus: proFocus,
          modality: proModality,
          city: proCity.trim().slice(0, 80),
          address: proAddress.trim().slice(0, 200),
          placeId: resolvedId,
          collegiateNumber: proCollegiateNumber.trim().slice(0, 100),
          languages: proLanguages.trim().slice(0, 120),
          contactPhone: proPhone.trim().slice(0, 40),
          contactEmail: proEmail.trim().slice(0, 120),
          websiteUrl: proWeb.trim().slice(0, 250),
          whyVerified: cleanDesc,
          status: 'pendent',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProFeedback(t.map.proSuccessCommunity);
      }

      setProName('');
      setProAddress('');
      setProPlaceId('');
      setProLocatedAddress(null);
      setProCollegiateNumber('');
      setProPhone('');
      setProEmail('');
      setProWeb('');
      setProDescription('');
      onRefreshData();
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        adminSubmit ? 'support_professionals' : 'professional_nominations'
      );
    } finally {
      setProSubmitting(false);
    }
  };

  return (
    <section id="mapa-espais" className="py-16 border-b border-[#E6E1D6] bg-[#F7F4EE]">
      {hasMapsKey && <PlacesLibraryBridge onReady={setPlacesLib} />}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#D6CEBE]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-[#881337] font-medium">
              {t.map.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              {t.map.heading}
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">{t.map.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowProForm((v) => !v);
                setShowNominationForm(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#0F766E] bg-[#0F766E] text-white hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              {showProForm ? t.map.addProToggleClose : t.map.addProToggleOpen}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNominationForm((v) => !v);
                setShowProForm(false);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              {showNominationForm ? t.map.nominateToggleClose : t.map.nominateToggleOpen}
            </button>
          </div>
        </div>

        {/* Add / Propose Support Professional Form */}
        {showProForm && (
          <form
            onSubmit={handleSubmitProfessional}
            className="bg-white border border-[#0F766E]/40 p-6 sm:p-8 space-y-5"
          >
            <div className="border-b border-[#E6E1D6] pb-3">
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {isAdmin ? t.map.proFormTitleAdmin : t.map.proFormTitleCommunity}
              </h3>
              <p className="text-xs text-[#57534E] mt-0.5">
                {isAdmin ? t.map.proFormSubtitleAdmin : t.map.proFormSubtitleCommunity}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proNameLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={proName}
                  onChange={(e) => setProName(e.target.value)}
                  placeholder={t.map.proNamePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proSpecialtyLabel}
                </label>
                <select
                  value={proSpecialty}
                  onChange={(e) => setProSpecialty(e.target.value as SupportSpecialty)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                >
                  {(
                    [
                      'Psicologia del trauma',
                      'Assessoria jurídica',
                      'Atenció mèdica i crisi',
                      'Treball social i acompanyament',
                      'Teràpia corporal i somàtica',
                    ] as SupportSpecialty[]
                  ).map((sp) => (
                    <option key={sp} value={sp}>
                      {t.enums.specialties[sp]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proFocusLabel}
                </label>
                <select
                  value={proFocus}
                  onChange={(e) => setProFocus(e.target.value as SupportFocus)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                >
                  {(
                    [
                      'Agressions físiques i psicològiques',
                      'Agressions psicològiques i assetjament',
                      'Agressions físiques i sexuals',
                      'Suport integral a víctimes',
                    ] as SupportFocus[]
                  ).map((f) => (
                    <option key={f} value={f}>
                      {t.enums.supportFocuses[f]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proModalityLabel}
                </label>
                <select
                  value={proModality}
                  onChange={(e) => setProModality(e.target.value as SupportModality)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                >
                  {(['Presencial i Online', 'Presencial', 'Online'] as SupportModality[]).map(
                    (m) => (
                      <option key={m} value={m}>
                        {t.enums.modalities[m]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proCityLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={proCity}
                  onChange={(e) => {
                    setProCity(e.target.value);
                    setProPlaceId('');
                    setProLocatedAddress(null);
                  }}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proAddressLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={200}
                    value={proAddress}
                    onChange={(e) => {
                      setProAddress(e.target.value);
                      setProPlaceId('');
                      setProLocatedAddress(null);
                    }}
                    placeholder={t.map.proAddressPlaceholder}
                    className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                  />
                  {hasMapsKey && (
                    <button
                      type="button"
                      disabled={proLocating || !proAddress.trim() || !proCity.trim()}
                      onClick={() => void handleLocateProAddress()}
                      className="px-3 py-2 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#0F766E] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {proLocating ? t.map.proLocatingBtn : t.map.proLocateBtn}
                    </button>
                  )}
                </div>
                {proLocatedAddress && (
                  <p className="mt-1 text-[11px] font-medium text-[#0F766E] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {t.map.proLocatedOk}: {proLocatedAddress}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proCollegiateLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={proCollegiateNumber}
                  onChange={(e) => setProCollegiateNumber(e.target.value)}
                  placeholder={t.map.proCollegiatePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proLanguagesLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={proLanguages}
                  onChange={(e) => setProLanguages(e.target.value)}
                  placeholder={t.map.proLanguagesPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proPhoneLabel}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={proPhone}
                  onChange={(e) => setProPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proEmailLabel}
                </label>
                <input
                  type="email"
                  maxLength={120}
                  value={proEmail}
                  onChange={(e) => setProEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.proWebLabel}
                </label>
                <input
                  type="text"
                  maxLength={250}
                  value={proWeb}
                  onChange={(e) => setProWeb(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1">
                {t.map.proDescLabel}
              </label>
              <textarea
                required
                rows={3}
                minLength={15}
                maxLength={800}
                value={proDescription}
                onChange={(e) => setProDescription(e.target.value)}
                placeholder={t.map.proDescPlaceholder}
                className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              {proFeedback ? (
                <p className="text-xs font-medium text-[#0F766E]">{proFeedback}</p>
              ) : (
                <span className="text-xs text-[#57534E]">
                  {user ? t.map.nomSignedAs(user.displayName || user.email || '') : t.map.nomLoginHint}
                </span>
              )}
              <button
                type="submit"
                disabled={proSubmitting}
                className="px-5 py-2 text-xs font-medium bg-[#0F766E] text-white hover:bg-[#115E59] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {proSubmitting
                  ? t.map.nomSubmitting
                  : isAdmin
                    ? t.map.proSubmitAdminBtn
                    : t.map.proSubmitCommunityBtn}
              </button>
            </div>
          </form>
        )}

        {/* Optional Community Nomination Form */}
        {showNominationForm && (
          <form
            onSubmit={handleSubmitNomination}
            className="bg-white border border-[#E6E1D6] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E6E1D6] pb-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {t.map.nomTitle}
                </h3>
                <p className="text-xs text-[#57534E]">{t.map.nomSubtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomName}
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={nomName}
                  onChange={(e) => setNomName(e.target.value)}
                  placeholder={t.map.nomNamePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomType}
                </label>
                <select
                  value={nomType}
                  onChange={(e) => setNomType(e.target.value as SpaceType)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                >
                  {(['Milonga', 'Pràctica', 'Escola', 'Festival'] as SpaceType[]).map((st) => (
                    <option key={st} value={st}>
                      {t.enums.spaceTypes[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomCity}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={nomCity}
                  onChange={(e) => setNomCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomNeighborhood}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={nomNeighborhood}
                  onChange={(e) => setNomNeighborhood(e.target.value)}
                  placeholder={t.map.nomNeighborhoodPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomAddress}
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={nomAddress}
                  onChange={(e) => setNomAddress(e.target.value)}
                  placeholder={t.map.nomAddressPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomSchedule}
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={nomSchedule}
                  onChange={(e) => setNomSchedule(e.target.value)}
                  placeholder={t.map.nomSchedulePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomWhySafe}
                </label>
                <textarea
                  required
                  rows={3}
                  minLength={15}
                  maxLength={1000}
                  value={nomWhySafe}
                  onChange={(e) => setNomWhySafe(e.target.value)}
                  placeholder={t.map.nomWhySafePlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  {t.map.nomContact}
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={nomContact}
                  onChange={(e) => setNomContact(e.target.value)}
                  placeholder={t.map.nomContactPlaceholder}
                  className="w-full px-3 py-2 text-sm border border-[#D6CEBE] bg-[#FBF9F5] focus:outline-none focus:border-[#881337]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              {nomFeedback ? (
                <p className="text-xs font-medium text-[#881337]">{nomFeedback}</p>
              ) : (
                <span className="text-xs text-[#57534E]">
                  {user ? t.map.nomSignedAs(user.displayName || user.email || '') : t.map.nomLoginHint}
                </span>
              )}
              <button
                type="submit"
                disabled={nomSubmitting}
                className="px-5 py-2 text-xs font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {nomSubmitting ? t.map.nomSubmitting : t.map.nomSubmitBtn}
              </button>
            </div>
          </form>
        )}

        {/* Map Toolbar: City tabs + Category filter + Search + Verified Filter */}
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {MAP_CITIES.map((city) => {
                const active = selectedCityId === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setSelectedCityId(city.id);
                      setSubmittedQuery('');
                      setSearchInput('');
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-white border border-[#E6E1D6] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {city.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-[#57534E] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.map.searchPlaceholder}
                  aria-label={t.map.searchAria}
                  className="pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#881337] w-56 sm:w-64"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.map.searchBtn}
                </button>
              </form>

              <button
                type="button"
                onClick={() => setOnlyVerified((v) => !v)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyVerified
                    ? 'bg-[#881337] border-[#881337] text-white'
                    : 'bg-white border-[#D6CEBE] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {onlyVerified ? t.map.filterVerifiedOn : t.map.filterVerifiedOff}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: t.map.filterAll },
                { id: 'spaces', label: t.map.filterSpaces },
                {
                  id: 'professionals',
                  label: `${t.map.filterProfessionals} (${supportProfessionals.length})`,
                },
              ] as Array<{ id: MapCategoryFilter; label: string }>
            ).map((cat) => {
              const active = mapCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMapCategory(cat.id)}
                  className={`px-3 py-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? cat.id === 'professionals'
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : 'bg-[#881337] border-[#881337] text-white'
                      : 'bg-white border-[#D6CEBE] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Map + Safety Verification Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Google Map Container */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="w-full h-[460px] lg:h-[560px] border border-[#D6CEBE] bg-[#EAE5DA] relative overflow-hidden">
              {hasMapsKey ? (
                <MapViewportContent
                  t={t}
                  selectedCityId={selectedCityId}
                  customQuery={submittedQuery}
                  searchNonce={searchNonce}
                  mapCategory={mapCategory}
                  places={places}
                  setPlaces={setPlaces}
                  supportProfessionals={supportProfessionals}
                  resolvedProfessionals={resolvedProfessionals}
                  setResolvedProfessionals={setResolvedProfessionals}
                  selectedItem={selectedItem}
                  setSelectedItem={setSelectedItem}
                  panTarget={panTarget}
                  reviewsByKey={reviewsByKey}
                  onlyVerified={onlyVerified}
                  onSearchStateChange={setSearchState}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <MapPin className="w-8 h-8 text-[#881337] mb-2" />
                  <p className="font-serif text-xl font-semibold text-[#1C1917]">
                    {t.map.mapConfigTitle}
                  </p>
                  <p className="text-xs text-[#57534E] max-w-sm mt-1">{t.map.mapConfigBody}</p>
                </div>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#881337]" />
                  {t.map.legendVerified}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#292524]" />
                  {t.map.legendPending}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-[#0F766E]" />
                  {t.map.legendProfessional}
                </span>
              </div>
              <span className="font-mono tabular-nums">
                {searchState.loading
                  ? t.map.searchingSpaces
                  : t.map.spacesCountInCity(totalVisibleOnPanel, selectedCityId)}
              </span>
            </div>

            {searchState.error && (
              <p className="mt-2 text-xs text-[#881337] bg-white border border-[#E6E1D6] px-3 py-2">
                {searchState.error}
              </p>
            )}
          </div>

          {/* Right Panel: Selected Space / Professional Sheet + Results List */}
          <div className="lg:col-span-5 flex flex-col bg-white border border-[#E6E1D6] h-[560px]">
            <div className="p-4 border-b border-[#E6E1D6] bg-[#FBF9F5]">
              <p className="text-xs font-medium text-[#57534E] mb-2">
                {t.map.listHeading(selectedCityId)}
              </p>
              {totalVisibleOnPanel === 0 ? (
                <p className="text-xs text-[#57534E] py-2">
                  {searchState.loading ? t.map.listLoading : t.map.listEmpty}
                </p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {visibleResolvedProfessionals.map((item) => {
                    const active =
                      selectedItem?.kind === 'professional' &&
                      selectedItem.item.prof.id === item.prof.id;
                    const count = reviewsByKey[item.spaceKey]?.length || 0;
                    return (
                      <button
                        key={`pro-${item.prof.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedItem({ kind: 'professional', item });
                          setPanTarget({
                            lat: item.location.lat,
                            lng: item.location.lng,
                            nonce: Date.now(),
                          });
                          setShowReviewForm(false);
                          setReviewFeedback(null);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'bg-white border-[#0F766E]/40 text-[#0F766E] hover:border-[#0F766E]'
                        }`}
                      >
                        <Stethoscope className="w-3 h-3 shrink-0" />
                        {item.prof.name} {count > 0 ? `(${count})` : ''}
                      </button>
                    );
                  })}

                  {visiblePlaces.map((p) => {
                    const active =
                      selectedItem?.kind === 'place' && selectedItem.place.placeId === p.placeId;
                    const count = reviewsByKey[p.spaceKey]?.length || 0;
                    return (
                      <button
                        key={p.placeId}
                        type="button"
                        onClick={() => {
                          setSelectedItem({ kind: 'place', place: p });
                          setShowReviewForm(false);
                          setReviewFeedback(null);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#1C1917] border-[#1C1917] text-white'
                            : 'bg-white border-[#E6E1D6] text-[#1C1917] hover:border-[#881337]'
                        }`}
                      >
                        {p.name} {count > 0 ? `(${count})` : ''}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {selectedItem ? (
                <>
                  {selectedItem.kind === 'professional' ? (
                    <>
                      <div className="space-y-2 pb-4 border-b border-[#E6E1D6]">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F766E]">
                            <HeartHandshake className="w-4 h-4" />
                            {t.map.selectedProfessionalVerified}
                          </span>
                          {selectedItem.item.googleMapsUri && (
                            <a
                              href={selectedItem.item.googleMapsUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] underline underline-offset-2 whitespace-nowrap"
                            >
                              Google Maps
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                          {selectedItem.item.prof.name}
                        </h3>
                        <p className="text-xs font-medium text-[#0F766E]">
                          {t.enums.specialties[selectedItem.item.prof.specialty]}
                        </p>
                        <p className="text-xs text-[#57534E]">
                          {selectedItem.item.prof.address}, {selectedItem.item.prof.city}
                        </p>
                      </div>

                      <div className="bg-[#FBF9F5] border border-[#E6E1D6] p-4 space-y-2.5 text-xs text-[#292524]">
                        <p className="leading-relaxed">{selectedItem.item.prof.description}</p>
                        <div className="pt-2 border-t border-[#E6E1D6] space-y-1 text-[#57534E]">
                          <p>
                            <span className="font-semibold text-[#1C1917]">
                              {t.map.proFocusLabelCard}{' '}
                            </span>
                            {t.enums.supportFocuses[selectedItem.item.prof.supportFocus]}
                          </p>
                          <p>
                            <span className="font-semibold text-[#1C1917]">
                              {t.map.proModalityLabelCard}{' '}
                            </span>
                            {t.enums.modalities[selectedItem.item.prof.modality]}
                          </p>
                          <p>
                            <span className="font-semibold text-[#1C1917]">
                              {t.map.proCredentialLabelCard}{' '}
                            </span>
                            {selectedItem.item.prof.collegiateNumber}
                          </p>
                          <p>
                            <span className="font-semibold text-[#1C1917]">
                              {t.map.proLanguagesLabelCard}{' '}
                            </span>
                            {selectedItem.item.prof.languages}
                          </p>
                        </div>

                        {(selectedItem.item.prof.contactPhone ||
                          selectedItem.item.prof.contactEmail ||
                          safeExternalUrl(selectedItem.item.prof.websiteUrl)) && (
                          <div className="pt-2 border-t border-[#E6E1D6] flex flex-wrap gap-3">
                            {selectedItem.item.prof.contactPhone && (
                              <a
                                href={`tel:${selectedItem.item.prof.contactPhone}`}
                                className="inline-flex items-center gap-1 text-[#0F766E] hover:underline"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {selectedItem.item.prof.contactPhone}
                              </a>
                            )}
                            {selectedItem.item.prof.contactEmail && (
                              <a
                                href={`mailto:${selectedItem.item.prof.contactEmail}`}
                                className="inline-flex items-center gap-1 text-[#0F766E] hover:underline"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                {selectedItem.item.prof.contactEmail}
                              </a>
                            )}
                            {safeExternalUrl(selectedItem.item.prof.websiteUrl) && (
                              <a
                                href={safeExternalUrl(selectedItem.item.prof.websiteUrl)!}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#0F766E] hover:underline"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                Web
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2 pb-4 border-b border-[#E6E1D6]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#881337]">
                          <ShieldCheck className="w-4 h-4" />
                          {selectedStats
                            ? t.map.selectedVerified(selectedStats.count)
                            : t.map.selectedPending}
                        </span>
                        {selectedItem.place.googleMapsUri && (
                          <a
                            href={selectedItem.place.googleMapsUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#1C1917] underline underline-offset-2 whitespace-nowrap"
                          >
                            Google Maps
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                        {selectedItem.place.name}
                      </h3>
                      <p className="text-xs text-[#57534E]">
                        {selectedItem.place.formattedAddress}
                      </p>
                    </div>
                  )}

                  {selectedStats ? (
                    <div className="grid grid-cols-2 gap-3 bg-[#FBF9F5] border border-[#E6E1D6] p-4">
                      <div>
                        <p className="text-xs text-[#57534E]">{t.map.safetyScoreLabel}</p>
                        <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums flex items-center gap-1.5 mt-0.5">
                          <Star className="w-4 h-4 text-[#881337] fill-[#881337]" />
                          {selectedStats.avg.toFixed(1)} / 5.0
                        </p>
                      </div>
                      <div className="space-y-1 text-xs text-[#57534E] tabular-nums">
                        <p>{t.map.protocolVisiblePct(selectedStats.protocolPct)}</p>
                        <p>{t.map.respectfulCabeceoPct(selectedStats.cabeceoPct)}</p>
                        <p>{t.map.staffSupportPct(selectedStats.staffPct)}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FBF9F5] border border-[#E6E1D6] p-4 text-xs text-[#57534E] leading-relaxed">
                      {t.map.noReviewsYetBox}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-lg font-semibold text-[#1C1917]">
                        {t.map.reviewsHeading(selectedReviews.length)}
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setShowReviewForm((v) => !v);
                          setReviewFeedback(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#881337] text-white hover:bg-[#6B0F2B] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        {showReviewForm ? t.map.verifyBtnClose : t.map.verifyBtnOpen}
                      </button>
                    </div>

                    {reviewFeedback && (
                      <p className="text-xs font-medium text-[#881337] bg-[#FBF9F5] border border-[#E6E1D6] p-2.5">
                        {reviewFeedback}
                      </p>
                    )}

                    {showReviewForm && (
                      <form
                        onSubmit={handleAddReview}
                        className="p-4 bg-[#FBF9F5] border border-[#D6CEBE] space-y-3"
                      >
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              {t.map.reviewScoreLabel}
                            </label>
                            <select
                              value={safetyScore}
                              onChange={(e) => setSafetyScore(Number(e.target.value))}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                            >
                              {[5, 4, 3, 2, 1].map((val, idx) => (
                                <option key={val} value={val}>
                                  {t.map.reviewScoreOpts[idx]}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#1C1917] mb-1">
                              {t.map.reviewAliasLabel}
                            </label>
                            <input
                              type="text"
                              maxLength={80}
                              value={reviewerLabel}
                              onChange={(e) => setReviewerLabel(e.target.value)}
                              placeholder={t.map.reviewAliasPlaceholder}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5 text-xs text-[#1C1917]">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={hasVisibleProtocol}
                              onChange={(e) => setHasVisibleProtocol(e.target.checked)}
                              className="accent-[#881337]"
                            />
                            {t.map.reviewCheckProtocol}
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={respectfulCabeceo}
                              onChange={(e) => setRespectfulCabeceo(e.target.checked)}
                              className="accent-[#881337]"
                            />
                            {t.map.reviewCheckCabeceo}
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={staffResponsive}
                              onChange={(e) => setStaffResponsive(e.target.checked)}
                              className="accent-[#881337]"
                            />
                            {t.map.reviewCheckStaff}
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#1C1917] mb-1">
                            {t.map.reviewCommentLabel}
                          </label>
                          <textarea
                            required
                            minLength={10}
                            maxLength={1000}
                            rows={3}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder={t.map.reviewCommentPlaceholder}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6CEBE]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={reviewSubmitting}
                          className="w-full py-2 text-xs font-medium bg-[#1C1917] text-white hover:bg-[#881337] disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          {reviewSubmitting ? t.map.reviewSubmitting : t.map.reviewSubmitBtn}
                        </button>
                      </form>
                    )}

                    {selectedReviews.length > 0 && (
                      <ul className="space-y-3">
                        {selectedReviews.map((rev) => (
                          <li
                            key={rev.id}
                            className="p-3.5 border border-[#E6E1D6] bg-[#FBF9F5] space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#1C1917]">
                                {rev.reviewerLabel}
                              </span>
                              <span className="font-mono tabular-nums text-[#881337] font-medium">
                                {rev.safetyScore}/5
                              </span>
                            </div>
                            <p className="text-xs text-[#292524] leading-relaxed">{rev.comment}</p>
                            <div className="flex flex-wrap gap-3 text-[11px] text-[#57534E]">
                              {rev.hasVisibleProtocol && (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-[#881337]" />
                                  {t.map.reviewProtocolTag}
                                </span>
                              )}
                              {rev.respectfulCabeceo && (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-[#881337]" />
                                  {t.map.reviewConsentTag}
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center text-center text-xs text-[#57534E]">
                  {t.map.selectMarkerPrompt}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vetted Support Professionals Directory from Firestore */}
        {supportProfessionals.length > 0 && (
          <div className="pt-6 border-t border-[#D6CEBE] space-y-4">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {t.map.proDirectoryTitle}
              </h3>
              <p className="text-xs text-[#57534E]">{t.map.proDirectorySubtitle}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {supportProfessionals.map((prof) => {
                const webHref = safeExternalUrl(prof.websiteUrl);
                return (
                  <div
                    key={prof.id}
                    className="bg-white border border-[#E6E1D6] border-t-2 border-t-[#0F766E] p-6 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#0F766E]">
                          {t.enums.specialties[prof.specialty]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.enums.modalities[prof.modality]}</span>
                      </div>
                      <h4 className="font-serif text-xl font-semibold text-[#1C1917]">
                        <button
                          type="button"
                          onClick={() => focusProfessionalOnMap(prof.id)}
                          className="text-left hover:text-[#0F766E] transition-colors cursor-pointer"
                        >
                          {prof.name}
                        </button>
                      </h4>
                      <p className="text-xs text-[#57534E]">
                        {prof.address}, {prof.city}
                      </p>
                      <p className="text-xs text-[#292524] leading-relaxed">{prof.description}</p>
                    </div>

                    <div className="space-y-1.5 pt-3 border-t border-[#E6E1D6] text-xs text-[#57534E]">
                      <p>
                        <span className="font-semibold text-[#1C1917]">
                          {t.map.proFocusLabelCard}{' '}
                        </span>
                        {t.enums.supportFocuses[prof.supportFocus]}
                      </p>
                      <p>
                        <span className="font-semibold text-[#1C1917]">
                          {t.map.proCredentialLabelCard}{' '}
                        </span>
                        {prof.collegiateNumber}
                      </p>
                      <p>
                        <span className="font-semibold text-[#1C1917]">
                          {t.map.proLanguagesLabelCard}{' '}
                        </span>
                        {prof.languages}
                      </p>
                      {(prof.contactPhone || prof.contactEmail || webHref) && (
                        <div className="pt-1 flex flex-wrap gap-3 text-[#0F766E]">
                          {prof.contactPhone && (
                            <a href={`tel:${prof.contactPhone}`} className="hover:underline">
                              {prof.contactPhone}
                            </a>
                          )}
                          {prof.contactEmail && (
                            <a href={`mailto:${prof.contactEmail}`} className="hover:underline">
                              {prof.contactEmail}
                            </a>
                          )}
                          {webHref && (
                            <a
                              href={webHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              Web
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Verified Community Directory Additions from Firestore */}
        {communitySpaces.length > 0 && (
          <div className="pt-6 border-t border-[#D6CEBE] space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {t.map.approvedDirectoryTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {communitySpaces.map((sp) => (
                <div key={sp.id} className="bg-white border border-[#E6E1D6] p-6 space-y-3">
                  <div className="text-xs text-[#57534E] flex items-center gap-2">
                    <span className="font-semibold text-[#881337]">
                      {t.enums.spaceTypes[sp.spaceType]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {sp.city}, {sp.neighborhood}
                    </span>
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-[#1C1917]">{sp.name}</h4>
                  <p className="text-xs text-[#57534E]">
                    {sp.address} · {sp.schedule}
                  </p>
                  <p className="text-xs text-[#292524] leading-relaxed">{sp.protocolSummary}</p>
                  <ul className="space-y-1 pt-2 border-t border-[#E6E1D6]">
                    {sp.commitments.map((c, i) => (
                      <li key={i} className="text-xs text-[#57534E] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#881337] shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export const SafeSpacesMapSection: React.FC<SafeSpacesMapSectionProps> = (props) => {
  if (MAPS_API_KEY) {
    return (
      <APIProvider
        apiKey={MAPS_API_KEY}
        language="es"
        region="ES"
        libraries={['places', 'marker']}
      >
        <SafeSpacesMapContent {...props} hasMapsKey />
      </APIProvider>
    );
  }
  return <SafeSpacesMapContent {...props} hasMapsKey={false} />;
};
