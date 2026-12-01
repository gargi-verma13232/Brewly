import { Heart, MapPin, Star } from "lucide-react";
import { motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { fadeScaleCard } from "../../utils/motionVariants";
import CafePhoto from "../common/CafePhoto";
import TiltCard from "../common/TiltCard";

function formatReviewCount(count) {
  if (!count || count <= 0) return null;
  if (count >= 1000) {
    return `(${(count / 1000).toFixed(1).replace(/\.0$/, "")}k)`;
  }
  return `(${count})`;
}

function getShortLocation(address) {
  if (!address) return "Location unavailable";
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    return parts.slice(-3, -1).join(", ") || parts[0];
  }
  return parts[0] || address;
}

export default function CafeCard({ cafe, onToggleFavourite }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isFavourite, toggleFavourite } = useAuth();

  const placeId = cafe.placeId || cafe.id;
  const saved = isFavourite(placeId);
  const reviewCountLabel = formatReviewCount(cafe.userRatingCount);
  const shortLocation = getShortLocation(cafe.address);

  function handleNavigate() {
    if (!placeId) return;
    navigate(`/cafe/${encodeURIComponent(placeId)}`, { state: { cafe } });
  }

  async function handleFavouriteClick(event) {
    event.stopPropagation();
    if (!placeId) return;

    if (onToggleFavourite) {
      await onToggleFavourite(cafe);
      return;
    }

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
      variants={fadeScaleCard}
      onClick={handleNavigate}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleNavigate();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${cafe.name}`}
      className="group rounded-[18px] bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] shadow-[0_6px_18px_rgba(73,37,21,0.06)] hover:shadow-[0_14px_32px_rgba(73,37,21,0.14)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-shadow duration-200 overflow-hidden flex flex-col cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a66bc0]"
    >
      <div className="relative h-[168px] sm:h-[176px] w-full overflow-hidden bg-[#f2e7e1] dark:bg-[#2d1e18]">
        <CafePhoto
          src={cafe.photoUrl}
          alt={cafe.name}
          className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
        />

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
          className="relative z-20 absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 dark:bg-[#241712]/90 hover:bg-white dark:hover:bg-[#31201a] shadow-sm border border-[#efe2dc] dark:border-[#493229] flex items-center justify-center"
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
                  : "text-[#492515] dark:text-[#f2dfd6]"
              }
            />
          </motion.span>
        </motion.button>
      </div>

      <div className="px-4 pt-3 pb-4 flex flex-col gap-1.5 relative z-20">
        <h3 className="font-display text-[17px] font-bold text-[#492515] dark:text-[#f7ece6] leading-snug truncate">
          {cafe.name}
        </h3>

        <div className="flex items-center gap-1.5 text-[13px]">
          <Star size={14} className="text-[#e09124] fill-[#e09124] shrink-0" />
          <span className="font-semibold text-[#3b2116] dark:text-[#f2dfd6]">
            {cafe.rating !== null ? cafe.rating.toFixed(1) : "New"}
          </span>
          {reviewCountLabel && (
            <span className="text-[#7d685e] dark:text-[#b49b8f]">
              {reviewCountLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[12.5px] text-[#755e54] dark:text-[#bfa69b]">
          <MapPin
            size={13.5}
            className="text-[#917263] dark:text-[#c89be0] shrink-0"
          />
          <span className="truncate">{shortLocation}</span>
        </div>
      </div>
    </TiltCard>
  );
}
