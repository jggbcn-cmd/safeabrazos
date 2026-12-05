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
  MapPin,
  MessageSquarePlus,
  PlusCircle,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType, signInWithGoogle } from '../firebase';
import { MAP_CITIES } from '../data/editorialData';
import type { TranslationBundle } from '../i18n/translations';
import {
  FIELD_LIMITS,
  type MapPlaceResult,
  type SafeSpace,
  type SpaceReview,
  type SpaceType,
} from '../types';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

interface SafeSpacesMapSectionProps {
  t: TranslationBundle;
  user: User | null;
  reviews: SpaceReview[];
  communitySpaces: SafeSpace[];
  onRefreshData: () => void;
}

function toSpaceKey(raw: string): string {
  return `place_${raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`;
}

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

interface MapViewportContentProps {
  t: TranslationBundle;
  selectedCityId: string;
  customQuery: string;
  searchNonce: number;
  places: MapPlaceResult[];
  setPlaces: React.Dispatch<React.SetStateAction<MapPlaceResult[]>>;
  selectedPlace: MapPlaceResult | null;
  setSelectedPlace: React.Dispatch<React.SetStateAction<MapPlaceResult | null>>;
  reviewsByKey: Record<string, SpaceReview[]>;
  onlyVerified: boolean;
  onSearchStateChange: (state: { loading: boolean; error: string | null }) => void;
}

const MapViewportContent: React.FC<MapViewportContentProps> = ({
  t,
  selectedCityId,
  customQuery,
  searchNonce,
  places,
  setPlaces,
  selectedPlace,
  setSelectedPlace,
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

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera(ev.detail);
  }, []);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const searchMsgRef = useRef(t.map.placesError);
  searchMsgRef.current = t.map.placesError;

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

        const rawPlaces = (foundPlaces || []) as PlaceResultLike[];
        const mapped: MapPlaceResult[] = rawPlaces
          .filter((p) => Boolean(p.location && p.displayName))
          .map((p) => {
            const loc = p.location!;
            const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
            const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
            const pid = p.id || `${lat}_${lng}`;
            return {
              placeId: pid,
              spaceKey: toSpaceKey(pid),
              name: p.displayName || 'Tango',
              formattedAddress: p.formattedAddress || selectedCityId,
              city: selectedCityId,
              location: { lat, lng },
              rating: p.rating ?? undefined,
              userRatingCount: p.userRatingCount ?? undefined,
              types: p.types ?? undefined,
              googleMapsUri: p.googleMapsURI ?? undefined,
            };
          });

        setPlaces(mapped);
        if (mapped.length > 0) {
          setSelectedPlace(mapped[0]);
        } else {
          setSelectedPlace(null);
        }
        onSearchStateChange({ loading: false, error: null });
      } catch (err: unknown) {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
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
    setSelectedPlace,
    onSearchStateChange,
  ]);

  const visiblePlaces = useMemo(() => {
    if (!onlyVerified) return places;
    return places.filter((p) => (reviewsByKey[p.spaceKey]?.length || 0) > 0);
  }, [places, onlyVerified, reviewsByKey]);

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
            isSelected={selectedPlace?.placeId === place.placeId}
            isVerified={isVerified}
            reviewCount={placeReviews.length}
            avgScore={avgScore}
            onSelect={(p) => setSelectedPlace(p)}
            onClose={() => setSelectedPlace(null)}
          />
        );
      })}
    </GoogleMap>
  );
};

export const SafeSpacesMapSection: React.FC<SafeSpacesMapSectionProps> = ({
  t,
  user,
  reviews,
  communitySpaces,
  onRefreshData,
}) => {
  const [selectedCityId, setSelectedCityId] = useState<string>('Barcelona');
  const [searchInput, setSearchInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [searchNonce, setSearchNonce] = useState(0);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const [places, setPlaces] = useState<MapPlaceResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<MapPlaceResult | null>(null);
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

  // Nomination modal state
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

  const selectedReviews = useMemo(() => {
    if (!selectedPlace) return [];
    return reviewsByKey[selectedPlace.spaceKey] || [];
  }, [selectedPlace, reviewsByKey]);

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
    if (!onlyVerified) return places;
    return places.filter((p) => (reviewsByKey[p.spaceKey]?.length || 0) > 0);
  }, [places, onlyVerified, reviewsByKey]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlace) return;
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

    setReviewSubmitting(true);
    try {
      await addDoc(collection(db, 'space_reviews'), {
        spaceKey: selectedPlace.spaceKey,
        spaceName: selectedPlace.name.slice(0, FIELD_LIMITS.SPACE_NAME_MAX),
        city: selectedPlace.city.slice(0, FIELD_LIMITS.CITY_MAX),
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

  return (
    <section id="mapa-espais" className="py-16 border-b border-[#E6E1D6] bg-[#F7F4EE]">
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

          <button
            type="button"
            onClick={() => setShowNominationForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            {showNominationForm ? t.map.nominateToggleClose : t.map.nominateToggleOpen}
          </button>
        </div>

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

        {/* Map Toolbar: City tabs + Search + Verified Filter */}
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

        {/* Main 2-Column Map + Safety Verification Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Google Map Container */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="w-full h-[460px] lg:h-[560px] border border-[#D6CEBE] bg-[#EAE5DA] relative overflow-hidden">
              {MAPS_API_KEY ? (
                <APIProvider
                  apiKey={MAPS_API_KEY}
                  language="es"
                  region="ES"
                  libraries={['places', 'marker']}
                >
                  <MapViewportContent
                    t={t}
                    selectedCityId={selectedCityId}
                    customQuery={submittedQuery}
                    searchNonce={searchNonce}
                    places={places}
                    setPlaces={setPlaces}
                    selectedPlace={selectedPlace}
                    setSelectedPlace={setSelectedPlace}
                    reviewsByKey={reviewsByKey}
                    onlyVerified={onlyVerified}
                    onSearchStateChange={setSearchState}
                  />
                </APIProvider>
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
              </div>
              <span className="font-mono tabular-nums">
                {searchState.loading
                  ? t.map.searchingSpaces
                  : t.map.spacesCountInCity(visiblePlaces.length, selectedCityId)}
              </span>
            </div>

            {searchState.error && (
              <p className="mt-2 text-xs text-[#881337] bg-white border border-[#E6E1D6] px-3 py-2">
                {searchState.error}
              </p>
            )}
          </div>

          {/* Right Panel: Selected Space Safety Sheet + Results List */}
          <div className="lg:col-span-5 flex flex-col bg-white border border-[#E6E1D6] h-[560px]">
            <div className="p-4 border-b border-[#E6E1D6] bg-[#FBF9F5]">
              <p className="text-xs font-medium text-[#57534E] mb-2">
                {t.map.listHeading(selectedCityId)}
              </p>
              {visiblePlaces.length === 0 ? (
                <p className="text-xs text-[#57534E] py-2">
                  {searchState.loading ? t.map.listLoading : t.map.listEmpty}
                </p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {visiblePlaces.map((p) => {
                    const active = selectedPlace?.placeId === p.placeId;
                    const count = reviewsByKey[p.spaceKey]?.length || 0;
                    return (
                      <button
                        key={p.placeId}
                        type="button"
                        onClick={() => {
                          setSelectedPlace(p);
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
              {selectedPlace ? (
                <>
                  <div className="space-y-2 pb-4 border-b border-[#E6E1D6]">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#881337]">
                        <ShieldCheck className="w-4 h-4" />
                        {selectedStats
                          ? t.map.selectedVerified(selectedStats.count)
                          : t.map.selectedPending}
                      </span>
                      {selectedPlace.googleMapsUri && (
                        <a
                          href={selectedPlace.googleMapsUri}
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
                      {selectedPlace.name}
                    </h3>
                    <p className="text-xs text-[#57534E]">{selectedPlace.formattedAddress}</p>
                  </div>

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
