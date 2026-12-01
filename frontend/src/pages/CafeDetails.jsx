import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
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
import cafeService from "../services/cafeService";
import reviewService from "../services/reviewService";
import recentlyViewedService from "../services/recentlyViewedService";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";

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
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon...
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
    <div className="min-h-screen bg-[#fff8f5] text-[#3b2116] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1260px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
        {/* Back Link */}
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6e564c] hover:text-[#492515] transition-colors mb-4"
        >
          <ArrowLeft size={16} />
          <span>Back to Explore</span>
        </Link>

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-[320px] rounded-2xl bg-[#f1e4de]" />
            <div className="h-10 w-1/2 rounded bg-[#efe2dc]" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-20 rounded-2xl bg-[#f4ebe6]" />
              <div className="h-20 rounded-2xl bg-[#f4ebe6]" />
              <div className="h-20 rounded-2xl bg-[#f4ebe6]" />
            </div>
          </div>
        ) : error && !cafe ? (
          <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-10 text-center shadow-xs">
            <h1 className="font-display text-2xl font-bold text-[#492515] mb-2">
              Unable to load cafe
            </h1>
            <p className="text-sm text-[#6e564c] mb-5">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold"
              >
                Try Again
              </button>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-full bg-[#ead8f0] text-[#492515] text-sm font-semibold"
              >
                Back to Explore
              </Link>
            </div>
          </div>
        ) : cafe ? (
          <>
            {/* Photo Collage */}
            <PhotoGallery photos={cafe.photos} cafeName={cafe.name} />

            {/* Title & Actions Row */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[32px] sm:text-[42px] font-extrabold text-[#492515] leading-tight m-0">
                  {cafe.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[15px]">
                  <span className="inline-flex items-center gap-1.5">
                    <Star
                      size={17}
                      className="text-[#e09124] fill-[#e09124]"
                    />
                    <strong className="font-bold text-[#3b2116]">
                      {cafe.rating !== null ? cafe.rating.toFixed(1) : "New"}
                    </strong>
                    {cafe.userRatingCount > 0 && (
                      <span className="text-[#6e564c]">
                        ({cafe.userRatingCount.toLocaleString()} reviews)
                      </span>
                    )}
                  </span>

                  {cafe.primaryType && (
                    <span className="px-3 py-0.5 rounded-full bg-[#f4eaf8] text-[#6d4282] text-xs font-semibold">
                      {cafe.primaryType}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleFavouriteToggle}
                  aria-label={
                    saved
                      ? `Remove ${cafe.name} from favourites`
                      : `Save ${cafe.name} to favourites`
                  }
                  aria-pressed={saved}
                  className="w-11 h-11 rounded-full bg-[#fffdfb] hover:bg-[#f7ece7] border border-[#e7dad4] shadow-xs flex items-center justify-center transition-transform hover:scale-105"
                >
                  <Heart
                    size={20}
                    strokeWidth={2}
                    className={
                      saved
                        ? "text-[#d1495b] fill-[#d1495b]"
                        : "text-[#492515]"
                    }
                  />
                </button>

                {cafe.googleMapsUrl && (
                  <a
                    href={cafe.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold shadow-sm transition-colors"
                  >
                    <span>Get Directions</span>
                    <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>

            {/* 3-Column Quick Info Strip */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* Address */}
              <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]">
                <div className="w-10 h-10 rounded-full bg-[#f4eaf8] text-[#743d23] flex items-center justify-center shrink-0">
                  <MapPin size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] m-0">
                    Address
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#3b2116] leading-snug m-0">
                    {cafe.address || "Address unavailable"}
                  </p>
                </div>
              </div>

              {/* Opening Hours Summary */}
              <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]">
                <div className="w-10 h-10 rounded-full bg-[#f4eaf8] text-[#743d23] flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] m-0">
                    Hours
                  </p>
                  <p className="mt-0.5 text-sm font-semibold m-0">
                    {cafe.isOpenNow === true ? (
                      <span className="text-[#2c7a4b]">Open Now</span>
                    ) : cafe.isOpenNow === false ? (
                      <span className="text-[#b44646]">Closed Now</span>
                    ) : (
                      <span className="text-[#5e4438]">Hours unavailable</span>
                    )}
                  </p>
                  {todayHours && (
                    <p className="mt-0.5 text-xs text-[#6e564c] truncate m-0">
                      {todayHours}
                    </p>
                  )}
                </div>
              </div>

              {/* Website / Google Rating */}
              <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-4 flex items-start gap-3 shadow-[0_4px_14px_rgba(73,37,21,0.04)]">
                <div className="w-10 h-10 rounded-full bg-[#f4eaf8] text-[#743d23] flex items-center justify-center shrink-0">
                  {cafe.websiteUri ? <Globe size={18} /> : <Star size={18} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7368] m-0">
                    {cafe.websiteUri ? "Official Website" : "Google Rating"}
                  </p>
                  {cafe.websiteUri ? (
                    <a
                      href={cafe.websiteUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#743d23] hover:underline truncate max-w-full"
                    >
                      <span className="truncate">
                        {formatDomain(cafe.websiteUri)}
                      </span>
                      <ExternalLink size={13} className="shrink-0" />
                    </a>
                  ) : (
                    <p className="mt-0.5 text-sm font-semibold text-[#3b2116] m-0">
                      {cafe.rating !== null
                        ? `${cafe.rating.toFixed(1)} / 5.0 (${cafe.userRatingCount} ratings)`
                        : "No Google rating yet"}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section Tabs */}
            <div
              className="mt-7 flex flex-wrap items-center gap-2 border-b border-[#efe2dc] pb-4"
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
                      "px-5 py-2 rounded-full text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-[#743d23] text-white shadow-xs"
                        : "bg-[#fffdfb] border border-[#eadfda] text-[#492515] hover:bg-[#f7eee9]",
                    ].join(" ")}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="mt-6">
              {activeTab === "overview" && (
                <div className="space-y-8">
                  {/* About + Opening Hours */}
                  <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6">
                    <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                      <h2 className="font-display text-2xl font-bold text-[#492515] mb-3">
                        About {cafe.name}
                      </h2>
                      <dl className="space-y-3 text-sm text-[#4a3730] m-0">
                        <div>
                          <dt className="font-semibold text-[#492515]">
                            Location
                          </dt>
                          <dd className="m-0 mt-0.5 text-[#6e564c]">
                            {cafe.address || "Address unavailable"}
                          </dd>
                        </div>

                        <div>
                          <dt className="font-semibold text-[#492515]">
                            Google Rating
                          </dt>
                          <dd className="m-0 mt-0.5 text-[#6e564c]">
                            {cafe.rating !== null
                              ? `${cafe.rating.toFixed(1)} out of 5 based on ${cafe.userRatingCount.toLocaleString()} Google reviews`
                              : "Rating unavailable"}
                          </dd>
                        </div>

                        {cafe.websiteUri && (
                          <div>
                            <dt className="font-semibold text-[#492515]">
                              Website
                            </dt>
                            <dd className="m-0 mt-0.5">
                              <a
                                href={cafe.websiteUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#743d23] hover:underline inline-flex items-center gap-1"
                              >
                                <span>{cafe.websiteUri}</span>
                                <ExternalLink size={13} />
                              </a>
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                      <h2 className="font-display text-2xl font-bold text-[#492515] mb-3">
                        Opening Hours
                      </h2>

                      {cafe.weekdayDescriptions.length > 0 ? (
                        <ul className="space-y-2 text-sm text-[#4a3730] m-0 p-0 list-none">
                          {cafe.weekdayDescriptions.map((line) => {
                            const isToday = line === todayHours;
                            return (
                              <li
                                key={line}
                                className={[
                                  "px-3 py-1.5 rounded-lg flex items-center justify-between gap-2",
                                  isToday
                                    ? "bg-[#f4eaf8] text-[#492515] font-semibold"
                                    : "text-[#5e4438]",
                                ].join(" ")}
                              >
                                <span>{line}</span>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-sm text-[#6e564c] m-0">
                          Detailed opening hours are not available for this cafe.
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
                </div>
              )}

              {activeTab === "reviews" && (
                <ReviewSection
                  placeId={placeId}
                  reviews={reviews}
                  loading={reviewsLoading}
                  error={reviewsError}
                  onReviewsChange={loadReviews}
                />
              )}

              {activeTab === "photos" && (
                <div>
                  {cafe.photos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {cafe.photos.map((photo, idx) => (
                        <figure
                          key={photo.name || idx}
                          className="rounded-2xl overflow-hidden bg-[#fffdfb] border border-[#eadfda] shadow-xs m-0"
                        >
                          <div className="h-56 bg-[#f2e7e1]">
                            <CafePhoto
                              src={photo.url}
                              alt={`${cafe.name} photo ${idx + 1}`}
                            />
                          </div>
                          {photo.authorAttributions?.length > 0 && (
                            <figcaption className="px-3.5 py-2 text-xs text-[#755e54] bg-[#fffaf8] border-t border-[#efe2dc]">
                              Photo:{" "}
                              {photo.authorAttributions
                                .map((attr) => attr.displayName)
                                .filter(Boolean)
                                .join(", ")}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-10 text-center text-sm text-[#6e564c]">
                      No photographs are available for this cafe.
                    </div>
                  )}
                </div>
              )}

              {activeTab === "location" && (
                <div className="space-y-4">
                  <ExploreMap
                    cafes={[cafe]}
                    selectedCafe={cafe}
                    onSelectCafe={() => {}}
                    heightClass="h-[420px]"
                  />
                  <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#4a3730] m-0">
                      <strong className="text-[#492515]">{cafe.name}:</strong>{" "}
                      {cafe.address || "Address unavailable"}
                    </p>
                    {cafe.googleMapsUrl && (
                      <a
                        href={cafe.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#743d23] text-white text-xs sm:text-sm font-semibold"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
