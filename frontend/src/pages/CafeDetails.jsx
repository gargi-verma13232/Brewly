import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  Star,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import PhotoGallery from "../components/cafe/PhotoGallery";
import ReviewSection from "../components/cafe/ReviewSection";
import ExploreMap from "../components/cafe/ExploreMap";
import CafePhoto from "../components/common/CafePhoto";
import StarRating from "../components/common/StarRating";
import CountUpNumber from "../components/common/CountUpNumber";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import ShimmerSkeleton from "../components/common/ShimmerSkeleton";
import TiltCard from "../components/common/TiltCard";
import cafeService from "../services/cafeService";
import reviewService from "../services/reviewService";
import recentlyViewedService from "../services/recentlyViewedService";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";
import {
  BREWLY_SPRING,
  fadeScaleCard,
  panelFade,
  staggerContainer,
} from "../utils/motionVariants";

function formatDomain(url) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getTodayDescription(weekdayDescriptions = []) {
  if (!Array.isArray(weekdayDescriptions) || weekdayDescriptions.length === 0) {
    return null;
  }
  const jsDay = new Date().getDay();
  const googleOrderIndex = jsDay === 0 ? 6 : jsDay - 1;
  return weekdayDescriptions[googleOrderIndex] || weekdayDescriptions[0];
}

export default function CafeDetails() {
  const { placeId: rawPlaceId } = useParams();
  const placeId = decodeURIComponent(rawPlaceId || "");
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isFavourite, toggleFavourite } = useAuth();

  const initialCafe = location.state?.cafe || null;
  const [cafe, setCafe] = useState(() =>
    initialCafe && (initialCafe.placeId || initialCafe.id) === placeId
      ? initialCafe
      : null
  );
  const [fetchedPlaceId, setFetchedPlaceId] = useState("");
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [reviews, setReviews] = useState([]);
  const [reviewsFetchedFor, setReviewsFetchedFor] = useState("");
  const [reviewsError, setReviewsError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const recordedVisitRef = useRef("");

  const loading = !cafe && fetchedPlaceId !== `${placeId}:${reloadTick}`;
  const reviewsLoading = reviewsFetchedFor !== placeId;
  const saved = isFavourite(placeId);

  const loadReviews = useCallback(async () => {
    if (!placeId) return;
    try {
      setReviewsError("");
      const data = await reviewService.getReviews(placeId);
      setReviews(data);
    } catch (err) {
      setReviewsError(getErrorMessage(err, "Unable to load customer reviews."));
    } finally {
      setReviewsFetchedFor(placeId);
    }
  }, [placeId]);

  useEffect(() => {
    let active = true;

    async function fetchDetails() {
      if (!placeId) return;
      try {
        const detailedCafe = await cafeService.getCafeDetails(placeId);
        if (!active) return;
        setCafe(detailedCafe);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load cafe details."));
      } finally {
        if (active) {
          setFetchedPlaceId(`${placeId}:${reloadTick}`);
        }
      }
    }

    fetchDetails();

    return () => {
      active = false;
    };
  }, [placeId, reloadTick]);

  useEffect(() => {
    let active = true;

    async function fetchReviews() {
      if (!placeId) return;
      try {
        const data = await reviewService.getReviews(placeId);
        if (!active) return;
        setReviews(data);
        setReviewsError("");
      } catch (err) {
        if (!active) return;
        setReviewsError(
          getErrorMessage(err, "Unable to load customer reviews.")
        );
      } finally {
        if (active) {
          setReviewsFetchedFor(placeId);
        }
      }
    }

    fetchReviews();

    return () => {
      active = false;
    };
  }, [placeId]);

  useEffect(() => {
    if (!isAuthenticated || !placeId) return;
    if (recordedVisitRef.current === placeId) return;
    recordedVisitRef.current = placeId;

    recentlyViewedService.addRecentlyViewed(placeId).catch(() => {
      // Non-blocking history recording
    });
  }, [isAuthenticated, placeId]);

  async function handleFavouriteToggle() {
    if (!placeId) return;
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    try {
      await toggleFavourite(placeId);
    } catch (err) {
      console.error("Failed to update favourite:", err);
    }
  }

  function handleRetry() {
    setError("");
    setCafe(null);
    setReloadTick((prev) => prev + 1);
  }

  const todayHours = useMemo(
    () => getTodayDescription(cafe?.weekdayDescriptions),
    [cafe?.weekdayDescriptions]
  );

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "reviews", label: `Reviews (${reviews.length})` },
    { id: "photos", label: `Photos (${cafe?.photos?.length || 0})` },
    { id: "location", label: "Location" },
  ];

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-[1260px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
        {/* Back Link */}
        <Link
          to="/explore"
          className="group inline-flex items-center gap-2 text-sm font-medium text-[#6e564c] dark:text-[#bfa69b] hover:text-[#492515] dark:hover:text-[#f7ece6] transition-colors mb-4"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-200 group-hover:-translate-x-1"
          />
          <span>Back to Explore</span>
        </Link>

        {loading ? (
          <div className="space-y-6">
            <ShimmerSkeleton className="h-[340px] w-full rounded-2xl" />
            <ShimmerSkeleton className="h-10 w-1/2 rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ShimmerSkeleton className="h-20 rounded-2xl" />
              <ShimmerSkeleton className="h-20 rounded-2xl" />
              <ShimmerSkeleton className="h-20 rounded-2xl" />
            </div>
          </div>
        ) : error && !cafe ? (
          <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-10 text-center shadow-xs">
            <h1 className="font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] mb-2">
              Unable to load cafe
            </h1>
            <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] mb-5">
              {error}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <MagneticButton
                type="button"
                onClick={handleRetry}
                className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold"
              >
                Try Again
              </MagneticButton>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-full bg-[#ead8f0] dark:bg-[#3a2644] text-[#492515] dark:text-[#f2e4f7] text-sm font-semibold"
              >
                Back to Explore
              </Link>
            </div>
          </div>
        ) : cafe ? (
          <>
            {/* Cinematic Photo Collage */}
            <PhotoGallery photos={cafe.photos} cafeName={cafe.name} />

            {/* Title & Actions Row */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[32px] sm:text-[42px] font-extrabold text-[#492515] dark:text-[#f8ede7] leading-tight m-0">
                  <MaskedText delay={0.05}>{cafe.name}</MaskedText>
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px]">
                  <span className="inline-flex items-center gap-2">
                    {cafe.rating !== null && (
                      <StarRating
                        value={cafe.rating}
                        readOnly
                        animated
                        size={16}
                      />
                    )}
                    <strong className="font-bold text-[#3b2116] dark:text-[#f2dfd6]">
                      {cafe.rating !== null ? cafe.rating.toFixed(1) : "New"}
                    </strong>
                    {cafe.userRatingCount > 0 && (
                      <span className="text-[#6e564c] dark:text-[#bfa69b]">
                        (<CountUpNumber value={cafe.userRatingCount} /> reviews)
                      </span>
                    )}
                  </span>

                  {cafe.primaryType && (
                    <span className="px-3 py-0.5 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#6d4282] dark:text-[#e4c6f2] text-xs font-semibold">
                      {cafe.primaryType}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.84 }}
                  onClick={handleFavouriteToggle}
                  aria-label={
                    saved
                      ? `Remove ${cafe.name} from favourites`
                      : `Save ${cafe.name} to favourites`
                  }
                  aria-pressed={saved}
                  className="relative w-11 h-11 rounded-full bg-[#fffdfb] dark:bg-[#221612] hover:bg-[#f7ece7] dark:hover:bg-[#31201a] border border-[#e7dad4] dark:border-[#3d2921] shadow-xs flex items-center justify-center"
                >
                  {saved && (
                    <motion.span
                      key="heart-ripple"
                      initial={{ scale: 0.8, opacity: 0.7 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      transition={{ duration: 0.45 }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#d1495b]"
                    />
                  )}
                  <motion.span
                    key={saved ? "saved" : "unsaved"}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 480, damping: 16 }}
                    className="inline-flex items-center justify-center"
                  >
                    <Heart
                      size={20}
                      strokeWidth={2}
                      className={
                        saved
                          ? "text-[#d1495b] fill-[#d1495b]"
                          : "text-[#492515] dark:text-[#f2dfd6]"
                      }
                    />
                  </motion.span>
                </motion.button>

                {cafe.googleMapsUrl && (
                  <MagneticButton
                    href={cafe.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-sm font-semibold shadow-sm transition-colors"
                  >
                    <span>Get Directions</span>
                    <ExternalLink size={15} />
                  </MagneticButton>
                )}
              </div>
            </div>

            {/* 3-Column Quick Info Strip with 3D Tilt */}
            <motion.div
              variants={staggerContainer(0.08, 0.06)}
              initial="hidden"
              animate="visible"
              className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3.5"
            >
              {/* Address */}
              <TiltCard
                maxTilt={3}
                variants={fadeScaleCard}
                className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]"
              >
                <div className="relative z-20 w-10 h-10 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#743d23] dark:text-[#e4c6f2] flex items-center justify-center shrink-0">
                  <MapPin size={18} />
                </div>
                <div className="relative z-20 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] dark:text-[#9c8276] m-0">
                    Address
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#3b2116] dark:text-[#ead8cf] leading-snug m-0">
                    {cafe.address || "Address unavailable"}
                  </p>
                </div>
              </TiltCard>

              {/* Opening Hours Summary */}
              <TiltCard
                maxTilt={3}
                variants={fadeScaleCard}
                className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]"
              >
                <div className="relative z-20 w-10 h-10 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#743d23] dark:text-[#e4c6f2] flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </div>
                <div className="relative z-20 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] dark:text-[#9c8276] m-0">
                    Hours
                  </p>
                  <p className="mt-0.5 text-sm font-semibold m-0">
                    {cafe.isOpenNow === true ? (
                      <span className="text-[#2c7a4b] dark:text-[#6fd195]">
                        Open Now
                      </span>
                    ) : cafe.isOpenNow === false ? (
                      <span className="text-[#b44646] dark:text-[#f08b8b]">
                        Closed Now
                      </span>
                    ) : (
                      <span className="text-[#5e4438] dark:text-[#c7afa3]">
                        Hours unavailable
                      </span>
                    )}
                  </p>
                  {todayHours && (
                    <p className="mt-0.5 text-xs text-[#6e564c] dark:text-[#bfa69b] truncate m-0">
                      {todayHours}
                    </p>
                  )}
                </div>
              </TiltCard>

              {/* Website / Google Rating */}
              <TiltCard
                maxTilt={3}
                variants={fadeScaleCard}
                className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]"
              >
                <div className="relative z-20 w-10 h-10 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#743d23] dark:text-[#e4c6f2] flex items-center justify-center shrink-0">
                  {cafe.websiteUri ? <Globe size={18} /> : <Star size={18} />}
                </div>
                <div className="relative z-20 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] dark:text-[#9c8276] m-0">
                    {cafe.websiteUri ? "Official Website" : "Google Rating"}
                  </p>
                  {cafe.websiteUri ? (
                    <a
                      href={cafe.websiteUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#743d23] dark:text-[#e2aa8e] hover:underline truncate max-w-full"
                    >
                      <span className="truncate">
                        {formatDomain(cafe.websiteUri)}
                      </span>
                      <ExternalLink size={13} className="shrink-0" />
                    </a>
                  ) : (
                    <p className="mt-0.5 text-sm font-semibold text-[#3b2116] dark:text-[#ead8cf] m-0">
                      {cafe.rating !== null
                        ? `${cafe.rating.toFixed(1)} / 5.0 (${cafe.userRatingCount} ratings)`
                        : "No Google rating yet"}
                    </p>
                  )}
                </div>
              </TiltCard>
            </motion.div>

            {/* Section Tabs */}
            <LayoutGroup id="cafe-details-tabs">
              <div
                className="mt-7 flex flex-wrap items-center gap-2 border-b border-[#efe2dc] dark:border-[#34221b] pb-4"
                role="tablist"
                aria-label="Cafe details sections"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={[
                        "relative px-5 py-2 rounded-full text-sm font-semibold transition-colors",
                        isActive
                          ? "text-white"
                          : "bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] text-[#492515] dark:text-[#ead8cf] hover:bg-[#f7eee9] dark:hover:bg-[#31201a]",
                      ].join(" ")}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="cafe-details-active-tab"
                          transition={BREWLY_SPRING}
                          className="absolute inset-0 rounded-full bg-[#743d23] dark:bg-[#9c5332] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* Tab Panels */}
            <div className="mt-6">
              <AnimatePresence mode="wait">
                {activeTab === "overview" && (
                  <motion.div
                    key="tab-overview"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="space-y-8"
                  >
                    {/* About + Opening Hours */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6">
                      <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                        <h2 className="font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] mb-3">
                          About {cafe.name}
                        </h2>
                        <dl className="space-y-3 text-sm text-[#4a3730] dark:text-[#d7c2b7] m-0">
                          <div>
                            <dt className="font-semibold text-[#492515] dark:text-[#f7ece6]">
                              Location
                            </dt>
                            <dd className="m-0 mt-0.5 text-[#6e564c] dark:text-[#bfa69b]">
                              {cafe.address || "Address unavailable"}
                            </dd>
                          </div>

                          <div>
                            <dt className="font-semibold text-[#492515] dark:text-[#f7ece6]">
                              Google Rating
                            </dt>
                            <dd className="m-0 mt-0.5 text-[#6e564c] dark:text-[#bfa69b]">
                              {cafe.rating !== null
                                ? `${cafe.rating.toFixed(1)} out of 5 based on ${cafe.userRatingCount.toLocaleString()} Google reviews`
                                : "Rating unavailable"}
                            </dd>
                          </div>

                          {cafe.websiteUri && (
                            <div>
                              <dt className="font-semibold text-[#492515] dark:text-[#f7ece6]">
                                Website
                              </dt>
                              <dd className="m-0 mt-0.5">
                                <a
                                  href={cafe.websiteUri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#743d23] dark:text-[#e2aa8e] hover:underline inline-flex items-center gap-1"
                                >
                                  <span>{cafe.websiteUri}</span>
                                  <ExternalLink size={13} />
                                </a>
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>

                      <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                        <h2 className="font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] mb-3">
                          Opening Hours
                        </h2>

                        {cafe.weekdayDescriptions.length > 0 ? (
                          <ul className="space-y-2 text-sm text-[#4a3730] dark:text-[#d7c2b7] m-0 p-0 list-none">
                            {cafe.weekdayDescriptions.map((line) => {
                              const isToday = line === todayHours;
                              return (
                                <li
                                  key={line}
                                  className={[
                                    "px-3 py-1.5 rounded-lg flex items-center justify-between gap-2",
                                    isToday
                                      ? "bg-[#f4eaf8] dark:bg-[#3a2644] text-[#492515] dark:text-[#f2e4f7] font-semibold"
                                      : "text-[#5e4438] dark:text-[#c7afa3]",
                                  ].join(" ")}
                                >
                                  <span>{line}</span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] m-0">
                            Detailed opening hours are not available for this
                            cafe.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Customer Reviews */}
                    <ReviewSection
                      placeId={placeId}
                      reviews={reviews}
                      loading={reviewsLoading}
                      error={reviewsError}
                      onReviewsChange={loadReviews}
                    />
                  </motion.div>
                )}

                {activeTab === "reviews" && (
                  <motion.div
                    key="tab-reviews"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <ReviewSection
                      placeId={placeId}
                      reviews={reviews}
                      loading={reviewsLoading}
                      error={reviewsError}
                      onReviewsChange={loadReviews}
                    />
                  </motion.div>
                )}

                {activeTab === "photos" && (
                  <motion.div
                    key="tab-photos"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {cafe.photos.length > 0 ? (
                      <motion.div
                        variants={staggerContainer(0.06, 0.02)}
                        initial="hidden"
                        animate="visible"
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                      >
                        {cafe.photos.map((photo, idx) => (
                          <motion.figure
                            variants={fadeScaleCard}
                            key={photo.name || idx}
                            className="group rounded-2xl overflow-hidden bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] shadow-xs m-0"
                          >
                            <div className="h-56 bg-[#f2e7e1] dark:bg-[#2d1e18] overflow-hidden">
                              <CafePhoto
                                src={photo.url}
                                alt={`${cafe.name} photo ${idx + 1}`}
                                className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                              />
                            </div>
                            {photo.authorAttributions?.length > 0 && (
                              <figcaption className="px-3.5 py-2 text-xs text-[#755e54] dark:text-[#bfa69b] bg-[#fffaf8] dark:bg-[#19100c] border-t border-[#efe2dc] dark:border-[#34221b]">
                                Photo:{" "}
                                {photo.authorAttributions
                                  .map((attr) => attr.displayName)
                                  .filter(Boolean)
                                  .join(", ")}
                              </figcaption>
                            )}
                          </motion.figure>
                        ))}
                      </motion.div>
                    ) : (
                      <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-10 text-center text-sm text-[#6e564c] dark:text-[#bfa69b]">
                        No photographs are available for this cafe.
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "location" && (
                  <motion.div
                    key="tab-location"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="space-y-4"
                  >
                    <ExploreMap
                      cafes={[cafe]}
                      selectedCafe={cafe}
                      onSelectCafe={() => {}}
                      heightClass="h-[420px]"
                    />
                    <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-[#4a3730] dark:text-[#d7c2b7] m-0">
                        <strong className="text-[#492515] dark:text-[#f7ece6]">
                          {cafe.name}:
                        </strong>{" "}
                        {cafe.address || "Address unavailable"}
                      </p>
                      {cafe.googleMapsUrl && (
                        <MagneticButton
                          href={cafe.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#743d23] dark:bg-[#9c5332] text-white text-xs sm:text-sm font-semibold"
                        >
                          <span>Open in Google Maps</span>
                          <ExternalLink size={14} />
                        </MagneticButton>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
