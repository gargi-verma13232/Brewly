import { Heart, MapPin, Star } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import CafePhoto from "../common/CafePhoto";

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
    <article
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
      className="group rounded-[18px] bg-[#fffdfb] border border-[#eadfda] shadow-[0_6px_18px_rgba(73,37,21,0.06)] hover:shadow-[0_12px_28px_rgba(73,37,21,0.11)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a66bc0]"
    >
      <div className="relative h-[168px] sm:h-[176px] w-full overflow-hidden bg-[#f2e7e1]">
        <CafePhoto
          src={cafe.photoUrl}
          alt={cafe.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />

        <button
          type="button"
          onClick={handleFavouriteClick}
          aria-label={saved ? `Remove ${cafe.name} from favourites` : `Save ${cafe.name} to favourites`}
          aria-pressed={saved}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm border border-[#efe2dc] flex items-center justify-center transition-transform duration-150 hover:scale-105"
        >
          <Heart
            size={16}
            strokeWidth={2}
            className={saved ? "text-[#d1495b] fill-[#d1495b]" : "text-[#492515]"}
          />
        </button>
      </div>

      <div className="px-4 pt-3 pb-4 flex flex-col gap-1.5">
        <h3 className="font-display text-[17px] font-bold text-[#492515] leading-snug truncate">
          {cafe.name}
        </h3>

        <div className="flex items-center gap-1.5 text-[13px]">
          <Star size={14} className="text-[#e09124] fill-[#e09124] shrink-0" />
          <span className="font-semibold text-[#3b2116]">
            {cafe.rating !== null ? cafe.rating.toFixed(1) : "New"}
          </span>
          {reviewCountLabel && (
            <span className="text-[#7d685e]">{reviewCountLabel}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[12.5px] text-[#755e54]">
          <MapPin size={13.5} className="text-[#917263] shrink-0" />
          <span className="truncate">{shortLocation}</span>
        </div>
      </div>
    </article>
  );
}
