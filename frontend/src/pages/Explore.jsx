import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  ChevronDown,
  Crosshair,
  Loader2,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import CafeListCard from "../components/cafe/CafeListCard";
import FilterBar from "../components/cafe/FilterBar";
import ExploreMap from "../components/cafe/ExploreMap";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import ShimmerSkeleton from "../components/common/ShimmerSkeleton";
import cafeService from "../services/cafeService";
import { useGeolocation } from "../hooks/useGeolocation";
import { getErrorMessage } from "../utils/errorHandler";
import { calculateDistanceKm } from "../utils/distance";
import {
  BREWLY_EASE,
  fadeUpItem,
  panelFade,
  staggerContainer,
} from "../utils/motionVariants";
import brewlyLogo from "../assets/images/brewly-logo.png";

const AREA_PRESETS = [
  "South Delhi",
  "Hauz Khas, New Delhi",
  "Connaught Place, New Delhi",
  "Bandra, Mumbai",
  "Indiranagar, Bengaluru",
];

const INITIAL_FILTERS = {
  minRating: "0",
  openNow: false,
  maxDistance: "",
  cuisine: "",
  priceLevel: "",
};

const CATEGORY_QUERY_MAP = {
  "top-rated": "top rated cafes in South Delhi",
  trending: "popular cafes in South Delhi",
  "new-cafes": "new specialty cafes in South Delhi",
};

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("query") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlArea = searchParams.get("area") || "South Delhi";

  const { coords, locating, geoError, requestLocation, setGeoError } =
    useGeolocation();

  const [searchInput, setSearchInput] = useState(urlQuery);

  const discoveryMode = urlCategory === "nearby" ? "nearby" : "text";
  const selectedArea = discoveryMode === "nearby" ? "Near Me" : urlArea;

  const activeQuery = useMemo(() => {
    if (urlQuery) {
      return urlQuery.toLowerCase().includes("cafe")
        ? urlQuery
        : `cafes in ${urlQuery}`;
    }
    if (urlCategory && CATEGORY_QUERY_MAP[urlCategory]) {
      return CATEGORY_QUERY_MAP[urlCategory];
    }
    return `cafes in ${urlArea}`;
  }, [urlQuery, urlCategory, urlArea]);

  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${discoveryMode}:${activeQuery}:${reloadTick}`;

  const [rawCafes, setRawCafes] = useState([]);
  const [fetchedKey, setFetchedKey] = useState("");
  const [error, setError] = useState("");

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState(() =>
    urlCategory === "top-rated" ? "rating" : "relevance"
  );
  const [viewMode, setViewMode] = useState("list");
  const [selectedCafe, setSelectedCafe] = useState(null);

  const loading = fetchedKey !== requestKey;

  useEffect(() => {
    let active = true;

    async function fetchCafes() {
      try {
        if (discoveryMode === "nearby") {
          let currentCoords = coords;
          if (!currentCoords) {
            currentCoords = await requestLocation();
          }

          if (!active) return;

          if (currentCoords) {
            const { cafes } = await cafeService.getNearbyCafes(
              {
                latitude: currentCoords.latitude,
                longitude: currentCoords.longitude,
                radius: 5000,
              },
              currentCoords
            );
            if (!active) return;
            setRawCafes(cafes);
            setSelectedCafe(cafes[0] || null);
            setError("");
            setFetchedKey(requestKey);
            return;
          }

          const { cafes } = await cafeService.searchCafes("cafes in South Delhi");
          if (!active) return;
          setRawCafes(cafes);
          setSelectedCafe(cafes[0] || null);
          setError("");
          setFetchedKey(requestKey);
          return;
        }

        const { cafes } = await cafeService.searchCafes(activeQuery, coords);
        if (!active) return;
        setRawCafes(cafes);
        setSelectedCafe(cafes[0] || null);
        setError("");
        setFetchedKey(requestKey);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to fetch cafes right now."));
        setFetchedKey(requestKey);
      }
    }

    fetchCafes();

    return () => {
      active = false;
    };
  }, [discoveryMode, activeQuery, coords, requestKey, requestLocation]);

  const cafesWithDistance = useMemo(() => {
    if (!coords) return rawCafes;
    return rawCafes.map((cafe) => ({
      ...cafe,
      distanceKm: calculateDistanceKm(coords, cafe.location),
    }));
  }, [rawCafes, coords]);

  const filteredCafes = useMemo(() => {
    const minRating = Number(filters.minRating) || 0;
    const maxDist = filters.maxDistance ? Number(filters.maxDistance) : null;
    const cuisineTerm = filters.cuisine.toLowerCase();

    const filtered = cafesWithDistance.filter((cafe) => {
      if (minRating > 0 && (cafe.rating ?? 0) < minRating) {
        return false;
      }

      if (filters.openNow && cafe.isOpenNow !== true) {
        return false;
      }

      if (maxDist !== null && cafe.distanceKm !== null && cafe.distanceKm > maxDist) {
        return false;
      }

      if (cuisineTerm) {
        const haystack = [
          cafe.name,
          cafe.primaryType,
          ...(cafe.types || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(cuisineTerm)) {
          return false;
        }
      }

      if (filters.priceLevel && cafe.priceLevel !== filters.priceLevel) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "rating") {
      sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sortBy === "reviews") {
      sorted.sort((a, b) => (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0));
    } else if (sortBy === "distance") {
      sorted.sort(
        (a, b) =>
          (a.distanceKm ?? Number.MAX_SAFE_INTEGER) -
          (b.distanceKm ?? Number.MAX_SAFE_INTEGER)
      );
    }

    return sorted;
  }, [cafesWithDistance, filters, sortBy]);

  const hasActiveFilters = Boolean(
    filters.minRating !== "0" ||
      filters.openNow ||
      filters.maxDistance ||
      filters.cuisine ||
      filters.priceLevel
  );

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setGeoError("");
    setError("");

    if (trimmed) {
      setSearchParams({ query: trimmed });
    } else {
      setSearchParams({ area: urlArea });
    }
  }

  function handleAreaChange(value) {
    setGeoError("");
    setError("");
    if (value === "__near_me__") {
      setSearchParams({ category: "nearby" });
      return;
    }

    setSearchInput("");
    setSearchParams({ area: value });
  }

  async function handleUseCurrentLocation() {
    setGeoError("");
    setError("");
    setSearchParams({ category: "nearby" });
    await requestLocation();
  }

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function handleDistanceFilterRequest(value) {
    if (!coords) {
      await requestLocation();
    }
    setFilters((prev) => ({ ...prev, maxDistance: value }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function handleRetry() {
    setError("");
    setReloadTick((prev) => prev + 1);
  }

  const locationSummary =
    discoveryMode === "nearby" && coords
      ? "near your location"
      : urlQuery
        ? `for "${urlQuery}"`
        : `in ${urlArea}`;

  const missingHoursNotice =
    filters.openNow &&
    filteredCafes.length === 0 &&
    cafesWithDistance.length > 0 &&
    cafesWithDistance.every((c) => c.isOpenNow === null);

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        {/* TOP DISCOVERY HEADER */}
        <section className="border-b border-[#efe2dc] dark:border-[#34221b] brewly-banner-gradient">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9">
            <div className="flex items-start justify-between gap-6">
              <motion.div
                variants={staggerContainer(0.06, 0.02)}
                initial="hidden"
                animate="visible"
                className="max-w-[820px] w-full"
              >
                <motion.div
                  variants={fadeUpItem}
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.2em] uppercase text-[#8b4c32] dark:text-[#dca589] mb-2"
                >
                  <Sparkles
                    size={13}
                    className="text-[#a66bc0] dark:text-[#d2a3e8]"
                  />
                  <span>EXPLORE CAFES</span>
                </motion.div>

                <h1 className="font-display text-[34px] sm:text-[44px] font-extrabold text-[#492515] dark:text-[#f8ede7] leading-tight m-0">
                  <MaskedText delay={0.04}>Explore Cafes</MaskedText>
                </h1>
                <motion.p
                  variants={fadeUpItem}
                  className="mt-1.5 text-[15px] sm:text-[16px] text-[#5a443b] dark:text-[#d7c2b7]"
                >
                  Discover amazing cafes around you.
                </motion.p>

                {/* Search + Location Selector Row */}
                <motion.div
                  variants={fadeUpItem}
                  className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                >
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex-1 bg-white dark:bg-[#241712] rounded-full p-1.5 pl-4 flex items-center gap-2.5 border border-[#eadfda] dark:border-[#3d2921] shadow-[0_6px_18px_rgba(73,37,21,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.3)] focus-within:border-[#c8a3d8] dark:focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] transition-all"
                  >
                    <Search
                      size={18}
                      className="text-[#8b6f63] dark:text-[#b49b8f] shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search by cafe name or location..."
                      aria-label="Search by cafe name or location"
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14.5px] text-[#492515] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
                    />
                    <MagneticButton
                      type="submit"
                      aria-label="Search cafes"
                      className="w-10 h-10 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white flex items-center justify-center transition-colors shrink-0"
                    >
                      <Search size={17} />
                    </MagneticButton>
                  </form>

                  {/* Location Preset + Near Me */}
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:flex-initial">
                      <MapPin
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#743d23] dark:text-[#d99f82]"
                      />
                      <select
                        aria-label="Select discovery area"
                        value={
                          selectedArea === "Near Me" ? "__near_me__" : selectedArea
                        }
                        onChange={(e) => handleAreaChange(e.target.value)}
                        className="w-full sm:w-auto appearance-none pl-9 pr-9 py-2.5 rounded-full bg-white dark:bg-[#241712] border border-[#eadfda] dark:border-[#3d2921] text-[14px] font-medium text-[#492515] dark:text-[#f7ece6] shadow-[0_4px_12px_rgba(73,37,21,0.05)] cursor-pointer outline-none"
                      >
                        <option value="__near_me__">Near Me (GPS)</option>
                        {AREA_PRESETS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={15}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6b5349] dark:text-[#b49b8f]"
                      />
                    </div>

                    <MagneticButton
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={locating}
                      title="Use my current location"
                      aria-label="Use my current location"
                      className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#ead8f0] hover:bg-[#dec4e8] dark:bg-[#3a2644] dark:hover:bg-[#4b3158] border border-[#d6b7e3] dark:border-[#5e3f6e] text-[#492515] dark:text-[#f2e4f7] transition-colors shrink-0 disabled:opacity-60"
                    >
                      {locating && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-[#a66bc0]/35 animate-ping"
                        />
                      )}
                      {locating ? (
                        <Loader2 size={17} className="animate-spin relative z-10" />
                      ) : (
                        <Crosshair size={17} className="relative z-10" />
                      )}
                    </MagneticButton>
                  </div>
                </motion.div>
              </motion.div>

              {/* Official BREWLY Emblem Accent */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: BREWLY_EASE }}
                whileHover={{ rotate: 4, scale: 1.04 }}
                className="hidden lg:flex items-center justify-center w-36 h-36 rounded-full bg-[#ead8f0]/45 dark:bg-[#3a2644]/55 border border-[#e3cceb] dark:border-[#5b3d69] p-2 shrink-0 self-center"
              >
                <img
                  src={brewlyLogo}
                  alt=""
                  className="w-full h-full object-contain drop-shadow-xs"
                />
              </motion.div>
            </div>

            {/* Filter & View Toggle Bar */}
            <div className="mt-5 pt-4 border-t border-[#efe2dc]/80 dark:border-[#34221b]">
              <FilterBar
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                hasActiveFilters={hasActiveFilters}
                onDistanceRequest={handleDistanceFilterRequest}
              />
            </div>

            {geoError && (
              <p className="mt-3 text-[13px] text-[#8b4c32] dark:text-[#e6b398] bg-[#fffaf8] dark:bg-[#241712] border border-[#ead9d2] dark:border-[#3d2921] rounded-xl px-3.5 py-2 inline-block">
                {geoError}
              </p>
            )}
          </div>
        </section>

        {/* RESULTS + INTERACTIVE MAP */}
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          {/* Count & Sort Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-[15px] text-[#4a3730] dark:text-[#d7c2b7] m-0">
              <strong className="font-bold text-[#492515] dark:text-[#f7ece6]">
                {loading ? "..." : `${filteredCafes.length} cafes`}
              </strong>{" "}
              found {locationSummary}
            </p>

            <div className="flex items-center gap-2 text-[13.5px]">
              <label
                htmlFor="explore-sort"
                className="text-[#755e54] dark:text-[#bfa69b]"
              >
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="explore-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none pl-3 pr-7 py-1.5 rounded-full bg-[#fffdfb] dark:bg-[#241712] border border-[#e7dad4] dark:border-[#3d2921] font-semibold text-[#492515] dark:text-[#f7ece6] cursor-pointer outline-none"
                >
                  <option value="relevance">Relevance</option>
                  <option value="rating">Highest Rated</option>
                  <option value="reviews">Most Reviewed</option>
                  {coords && <option value="distance">Nearest</option>}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b5349] dark:text-[#b49b8f]"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-[1.06fr_0.94fr] gap-6">
              <div className="space-y-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-[18px] bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-3.5 flex flex-col sm:flex-row gap-4"
                  >
                    <ShimmerSkeleton className="w-full sm:w-[168px] h-[140px] sm:h-[128px] rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2.5 py-1">
                      <ShimmerSkeleton className="h-5 w-2/3 rounded" />
                      <ShimmerSkeleton className="h-3.5 w-1/3 rounded" />
                      <ShimmerSkeleton className="h-3.5 w-3/4 rounded" />
                      <ShimmerSkeleton className="h-8 w-28 rounded-full ml-auto mt-4" />
                    </div>
                  </div>
                ))}
              </div>
              <ShimmerSkeleton className="hidden md:block h-[520px] lg:h-[600px] rounded-2xl" />
            </div>
          ) : error ? (
            <div className="grid grid-cols-1 md:grid-cols-[1.06fr_0.94fr] gap-6 items-start">
              <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-8 text-center">
                <p className="text-[#743d23] dark:text-[#e6c3af] font-medium mb-3">
                  {error}
                </p>
                <MagneticButton
                  type="button"
                  onClick={handleRetry}
                  className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold transition-colors"
                >
                  Try Again
                </MagneticButton>
              </div>
              <div className="hidden md:block">
                <ExploreMap
                  cafes={[]}
                  selectedCafe={null}
                  onSelectCafe={setSelectedCafe}
                  userCoords={coords}
                  heightClass="h-[520px] lg:h-[600px]"
                />
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === "map" ? (
                <motion.div
                  key="explore-map-view"
                  variants={panelFade}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <ExploreMap
                    cafes={filteredCafes}
                    selectedCafe={selectedCafe}
                    onSelectCafe={setSelectedCafe}
                    userCoords={coords}
                    heightClass="h-[540px] sm:h-[620px]"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="explore-list-view"
                  variants={panelFade}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-1 md:grid-cols-[1.06fr_0.94fr] gap-6 items-start"
                >
                  {/* Left List with LayoutGroup reordering */}
                  <LayoutGroup id="explore-results-list">
                    <motion.div
                      variants={staggerContainer(0.05, 0.02)}
                      initial="hidden"
                      animate="visible"
                      className="space-y-4"
                    >
                      <AnimatePresence mode="popLayout">
                        {filteredCafes.length > 0 ? (
                          filteredCafes.map((cafe) => (
                            <CafeListCard
                              key={cafe.placeId || cafe.id}
                              cafe={cafe}
                              isSelected={
                                (selectedCafe?.placeId || selectedCafe?.id) ===
                                (cafe.placeId || cafe.id)
                              }
                              onSelect={setSelectedCafe}
                            />
                          ))
                        ) : (
                          <motion.div
                            key="explore-empty"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-8 text-center"
                          >
                            <p className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] mb-1.5">
                              No matching cafes found
                            </p>
                            <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] mb-4">
                              {missingHoursNotice
                                ? "Live opening hours are available when using Near Me GPS discovery. Try switching to Near Me or clearing the Open Now filter."
                                : "Try adjusting your search query or clearing active filters."}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2.5">
                              {hasActiveFilters && (
                                <button
                                  type="button"
                                  onClick={handleResetFilters}
                                  className="px-4 py-2 rounded-full bg-[#743d23] text-white text-sm font-semibold"
                                >
                                  Clear Filters
                                </button>
                              )}
                              {missingHoursNotice && (
                                <button
                                  type="button"
                                  onClick={handleUseCurrentLocation}
                                  className="px-4 py-2 rounded-full bg-[#ead8f0] dark:bg-[#3a2644] text-[#492515] dark:text-[#f2e4f7] text-sm font-semibold"
                                >
                                  Use Near Me
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </LayoutGroup>

                  {/* Right Sticky Interactive Map (tablet & desktop) */}
                  <div className="hidden md:block md:sticky md:top-[92px]">
                    <ExploreMap
                      cafes={filteredCafes}
                      selectedCafe={selectedCafe}
                      onSelectCafe={setSelectedCafe}
                      userCoords={coords}
                      heightClass="h-[520px] lg:h-[600px]"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </section>
      </main>
    </div>
  );
}
