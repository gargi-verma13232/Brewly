import { ChevronDown, List, Map as MapIcon, RotateCcw } from "lucide-react";

const RATING_OPTIONS = [
  { label: "Rating", value: "0" },
  { label: "4.5+ Stars", value: "4.5" },
  { label: "4.0+ Stars", value: "4.0" },
  { label: "3.5+ Stars", value: "3.5" },
];

const DISTANCE_OPTIONS = [
  { label: "Distance", value: "" },
  { label: "Within 2 km", value: "2" },
  { label: "Within 5 km", value: "5" },
  { label: "Within 10 km", value: "10" },
];

const CUISINE_OPTIONS = [
  { label: "Cuisine", value: "" },
  { label: "Coffee & Espresso", value: "coffee" },
  { label: "Bakery & Pastries", value: "bakery" },
  { label: "Breakfast & Brunch", value: "breakfast" },
  { label: "Desserts", value: "dessert" },
];

const PRICE_OPTIONS = [
  { label: "Price", value: "" },
  { label: "$ (Budget)", value: "PRICE_LEVEL_INEXPENSIVE" },
  { label: "$$ (Moderate)", value: "PRICE_LEVEL_MODERATE" },
  { label: "$$$ (Upscale)", value: "PRICE_LEVEL_EXPENSIVE" },
];

export default function FilterBar({
  filters,
  onFilterChange,
  onResetFilters,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onDistanceRequest,
}) {
  function handleDistanceSelect(value) {
    if (value && onDistanceRequest) {
      onDistanceRequest(value);
    } else {
      onFilterChange("maxDistance", value);
    }
  }

  const pillSelectClass = (isActive) =>
    [
      "appearance-none pl-3.5 pr-8 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer outline-none",
      isActive
        ? "bg-[#ead8f0] border-[#cba7da] text-[#492515]"
        : "bg-[#fffdfb] border-[#e7dad4] text-[#3b2116] hover:bg-[#f7eee9]",
    ].join(" ");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Rating */}
        <div className="relative">
          <select
            aria-label="Filter by minimum rating"
            value={filters.minRating}
            onChange={(e) => onFilterChange("minRating", e.target.value)}
            className={pillSelectClass(filters.minRating !== "0")}
          >
            {RATING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5349]"
          />
        </div>

        {/* Open Now */}
        <button
          type="button"
          onClick={() => onFilterChange("openNow", !filters.openNow)}
          aria-pressed={filters.openNow}
          className={[
            "inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-medium border transition-colors",
            filters.openNow
              ? "bg-[#ead8f0] border-[#cba7da] text-[#492515]"
              : "bg-[#fffdfb] border-[#e7dad4] text-[#3b2116] hover:bg-[#f7eee9]",
          ].join(" ")}
        >
          <span>Open Now</span>
          <span
            className={[
              "w-7 h-4 rounded-full p-0.5 transition-colors flex items-center",
              filters.openNow ? "bg-[#743d23] justify-end" : "bg-[#dfd2cc] justify-start",
            ].join(" ")}
          >
            <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
          </span>
        </button>

        {/* Distance */}
        <div className="relative">
          <select
            aria-label="Filter by distance"
            value={filters.maxDistance}
            onChange={(e) => handleDistanceSelect(e.target.value)}
            className={pillSelectClass(Boolean(filters.maxDistance))}
          >
            {DISTANCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5349]"
          />
        </div>

        {/* Cuisine */}
        <div className="relative">
          <select
            aria-label="Filter by cuisine or category"
            value={filters.cuisine}
            onChange={(e) => onFilterChange("cuisine", e.target.value)}
            className={pillSelectClass(Boolean(filters.cuisine))}
          >
            {CUISINE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5349]"
          />
        </div>

        {/* Price */}
        <div className="relative">
          <select
            aria-label="Filter by price level"
            value={filters.priceLevel}
            onChange={(e) => onFilterChange("priceLevel", e.target.value)}
            className={pillSelectClass(Boolean(filters.priceLevel))}
          >
            {PRICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6b5349]"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[12.5px] font-medium text-[#743d23] hover:bg-[#f4e7e1] transition-colors"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* List / Map Segmented Toggle */}
      <div
        className="inline-flex items-center p-1 rounded-full bg-[#fffdfb] border border-[#e7dad4] shadow-xs"
        role="group"
        aria-label="View mode"
      >
        <button
          type="button"
          onClick={() => onViewModeChange("list")}
          aria-pressed={viewMode === "list"}
          className={[
            "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors",
            viewMode === "list"
              ? "bg-[#743d23] text-white"
              : "text-[#492515] hover:bg-[#f7eee9]",
          ].join(" ")}
        >
          <List size={15} />
          <span>List</span>
        </button>

        <button
          type="button"
          onClick={() => onViewModeChange("map")}
          aria-pressed={viewMode === "map"}
          className={[
            "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors",
            viewMode === "map"
              ? "bg-[#743d23] text-white"
              : "text-[#492515] hover:bg-[#f7eee9]",
          ].join(" ")}
        >
          <MapIcon size={15} />
          <span>Map</span>
        </button>
      </div>
    </div>
  );
}
