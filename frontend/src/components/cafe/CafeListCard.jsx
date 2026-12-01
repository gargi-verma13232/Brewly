import { ArrowRight, Heart, MapPin, Navigation, Star } from "lucide-react";
import { motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { fadeScaleCard } from "../../utils/motionVariants";
import CafePhoto from "../common/CafePhoto";
import TiltCard from "../common/TiltCard";
import MagneticButton from "../common/MagneticButton";

function formatReviewCount(count) {
  if (!count || count <= 0) return null;
  if (count >= 1000) {
    return `(${(count / 1000).toFixed(1).replace(/\.0$/, "")}k)`;
  }
  return `(${count})`;
}

export default function CafeListCard({ cafe, isSelected = false, onSelect }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isFavourite, toggleFavourite } = useAuth();

  const placeId = cafe.placeId || cafe.id;
  const saved = isFavourite(placeId);
  const reviewCountLabel = formatReviewCount(cafe.userRatingCount);

  function goToDetails(event) {
    event?.stopPropagation();
    if (!placeId) return;
    navigate(`/cafe/${encodeURIComponent(placeId)}`, { state: { cafe } });
  }

  async function handleFavouriteClick(event) {
    event.stopPropagation();
    if (!placeId) return;

    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    try {
      await toggleFavourite(placeId);
    } catch (error) {
      console.error("Failed to toggle favourite:", error);
    }
  }

  return (
    <TiltCard
      maxTilt={2.6}
      variants={fadeScaleCard}
      onClick={() => onSelect?.(cafe)}
      className={[
        "group rounded-[18px] bg-[#fffdfb] dark:bg-[#221612] border p-3.5 transition-shadow duration-200 flex flex-col sm:flex-row gap-4 cursor-pointer",
        isSelected
          ? "border-[#a66bc0] dark:border-[#c89be0] ring-2 ring-[#ead8f0] dark:ring-[#4e315d] shadow-[0_12px_28px_rgba(116,61,35,0.12)]"
          : "border-[#eadfda] dark:border-[#3b2720] shadow-[0_5px_16px_rgba(73,37,21,0.05)] hover:shadow-[0_12px_28px_rgba(73,37,21,0.1)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.3)]",
      ].join(" ")}
    >
      {/* Thumbnail */}
      <div className="relative z-20 w-full sm:w-[168px] h-[160px] sm:h-[128px] rounded-xl overflow-hidden bg-[#f2e7e1] dark:bg-[#2d1e18] shrink-0">
        <CafePhoto
          src={cafe.photoUrl}
          alt={cafe.name}
          className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
        />
      </div>

      {/* Content */}
      <div className="relative z-20 flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={goToDetails}
              className="font-display text-[18px] font-bold text-[#492515] dark:text-[#f7ece6] leading-snug truncate hover:text-[#743d23] dark:hover:text-[#e2aa8e] transition-colors"
            >
              {cafe.name}
            </h3>

            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.82 }}
              onClick={handleFavouriteClick}
              aria-label={
                saved
                  ? `Remove ${cafe.name} from favourites`
                  : `Save ${cafe.name} to favourites`
              }
              aria-pressed={saved}
              className="w-8 h-8 rounded-full bg-[#fffaf8] dark:bg-[#2c1d17] hover:bg-[#f7ece7] dark:hover:bg-[#3a261f] border border-[#efe2dc] dark:border-[#493229] flex items-center justify-center shrink-0"
            >
              <motion.span
                key={saved ? "saved" : "unsaved"}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 480, damping: 18 }}
                className="inline-flex items-center justify-center"
              >
                <Heart
                  size={16}
                  strokeWidth={2}
                  className={
                    saved
                      ? "text-[#d1495b] fill-[#d1495b]"
                      : "text-[#5f4337] dark:text-[#e5cec2]"
                  }
                />
              </motion.span>
            </motion.button>
          </div>

          {/* Rating & Distance */}
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
            <span className="inline-flex items-center gap-1">
              <Star size={14} className="text-[#e09124] fill-[#e09124]" />
              <span className="font-semibold text-[#3b2116] dark:text-[#f2dfd6]">
                {cafe.rating !== null ? cafe.rating.toFixed(1) : "New"}
              </span>
              {reviewCountLabel && (
                <span className="text-[#7d685e] dark:text-[#b49b8f]">
                  {reviewCountLabel}
                </span>
              )}
            </span>

            {cafe.distanceKm !== null && (
              <span className="inline-flex items-center gap-1 text-[#755e54] dark:text-[#bfa69b]">
                <span aria-hidden="true">&bull;</span>
                <Navigation
                  size={12}
                  className="text-[#8b4c32] dark:text-[#d99f82]"
                />
                <span>{cafe.distanceKm} km away</span>
              </span>
            )}

            {cafe.primaryType && (
              <span className="px-2 py-0.5 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#6d4282] dark:text-[#e4c6f2] text-[11px] font-medium">
                {cafe.primaryType}
              </span>
            )}
          </div>

          {/* Address */}
          <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-[#6e564c] dark:text-[#bfa69b] leading-snug line-clamp-1">
            <MapPin
              size={13.5}
              className="text-[#917263] dark:text-[#c89be0] shrink-0 mt-0.5"
            />
            <span className="truncate">
              {cafe.address || "Address unavailable"}
            </span>
          </p>
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="text-[12px] font-medium">
            {cafe.isOpenNow === true && (
              <span className="inline-flex items-center gap-1.5 text-[#2c7a4b] dark:text-[#6fd195]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2c7a4b] dark:bg-[#6fd195]" />
                Open Now
              </span>
            )}
            {cafe.isOpenNow === false && (
              <span className="inline-flex items-center gap-1.5 text-[#b44646] dark:text-[#f08b8b]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b44646] dark:bg-[#f08b8b]" />
                Closed
              </span>
            )}
          </div>

          <MagneticButton
            type="button"
            onClick={goToDetails}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-[12.5px] font-semibold transition-colors shadow-xs"
          >
            <span>View Details</span>
            <ArrowRight size={14} />
          </MagneticButton>
        </div>
      </div>
    </TiltCard>
  );
}
