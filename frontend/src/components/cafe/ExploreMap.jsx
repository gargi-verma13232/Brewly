import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Navigation, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";
import { BREWLY_EASE } from "../../utils/motionVariants";
import CafePhoto from "../common/CafePhoto";

const DEFAULT_CENTER = [28.5494, 77.2001]; // South Delhi fallback

function createCafePinIcon(isSelected) {
  const bg = isSelected ? "#743d23" : "#a66bc0";
  const ring = isSelected ? "#ead8f0" : "#ffffff";
  const size = isSelected ? 40 : 34;

  const html = `
    <div class="brewly-pin-inner ${isSelected ? "brewly-pin-selected" : ""}" style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${bg};
      border: 3px solid ${ring};
      box-shadow: 0 6px 16px rgba(73,37,21,0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.18s ease;
    ">
      <svg width="${isSelected ? 18 : 15}" height="${isSelected ? 18 : 15}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 2v2"/>
        <path d="M14 2v2"/>
        <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>
        <path d="M6 2v2"/>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: "brewly-map-pin",
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: "brewly-map-pin",
    html: `
      <div style="
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        background: #743d23;
        border: 3px solid #ffffff;
        box-shadow: 0 0 0 6px rgba(166,107,192,0.35);
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export default function ExploreMap({
  cafes,
  selectedCafe,
  onSelectCafe,
  userCoords = null,
  heightClass = "h-[520px] lg:h-[600px]",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const onSelectCafeRef = useRef(onSelectCafe);
  const prevBoundsKeyRef = useRef("");

  useEffect(() => {
    onSelectCafeRef.current = onSelectCafe;
  }, [onSelectCafe]);

  const mappableCafes = useMemo(
    () =>
      cafes.filter(
        (cafe) =>
          Number.isFinite(cafe.location?.latitude) &&
          Number.isFinite(cafe.location?.longitude)
      ),
    [cafes]
  );

  const selectedId = selectedCafe?.placeId || selectedCafe?.id || null;

  // Initialize Leaflet map safely under React 19 StrictMode
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;

    const map = L.map(node, {
      center: DEFAULT_CENTER,
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const invalidateTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 60);

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(node);
    }

    return () => {
      window.clearTimeout(invalidateTimer);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      prevBoundsKeyRef.current = "";
    };
  }, []);

  // Render cafe and user markers
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (
      Number.isFinite(userCoords?.latitude) &&
      Number.isFinite(userCoords?.longitude)
    ) {
      L.marker([userCoords.latitude, userCoords.longitude], {
        icon: createUserLocationIcon(),
        zIndexOffset: 250,
      }).addTo(layerGroup);
    }

    mappableCafes.forEach((cafe) => {
      const id = cafe.placeId || cafe.id;
      const isSelected = id === selectedId;

      const marker = L.marker(
        [cafe.location.latitude, cafe.location.longitude],
        {
          icon: createCafePinIcon(isSelected),
          zIndexOffset: isSelected ? 500 : 0,
        }
      );

      marker.on("click", () => {
        onSelectCafeRef.current?.(cafe);
      });

      marker.addTo(layerGroup);
    });
  }, [mappableCafes, selectedId, userCoords]);

  // Fit bounds when the set of displayed cafes or user location changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const boundsKey = [
      mappableCafes.map((c) => c.placeId || c.id).join(","),
      userCoords?.latitude ?? "",
      userCoords?.longitude ?? "",
    ].join("|");

    if (prevBoundsKeyRef.current === boundsKey) return;
    prevBoundsKeyRef.current = boundsKey;

    if (mappableCafes.length > 0) {
      const bounds = L.latLngBounds(
        mappableCafes.map((c) => [c.location.latitude, c.location.longitude])
      );
      if (
        Number.isFinite(userCoords?.latitude) &&
        Number.isFinite(userCoords?.longitude)
      ) {
        bounds.extend([userCoords.latitude, userCoords.longitude]);
      }
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 });
    } else if (
      Number.isFinite(userCoords?.latitude) &&
      Number.isFinite(userCoords?.longitude)
    ) {
      map.setView([userCoords.latitude, userCoords.longitude], 13);
    } else {
      map.setView(DEFAULT_CENTER, 13);
    }
  }, [mappableCafes, userCoords]);

  // Pan smoothly to selected cafe
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedCafe) return;

    const lat = selectedCafe.location?.latitude;
    const lng = selectedCafe.location?.longitude;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.panTo([lat, lng], { animate: true, duration: 0.45 });
    }
  }, [selectedCafe]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#eadfda] dark:border-[#3b2720] bg-[#f4ebe6] dark:bg-[#221612] shadow-[0_8px_24px_rgba(73,37,21,0.08)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.4)]`}
    >
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Interactive map of cafes"
      />

      {/* Floating Selected Cafe Preview Card */}
      <AnimatePresence mode="wait">
        {selectedCafe && (
          <motion.div
            key={selectedId || selectedCafe.name}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.24, ease: BREWLY_EASE }}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[340px] z-[400] rounded-2xl bg-[#fffdfb] dark:bg-[#241712] border border-[#eadfda] dark:border-[#3f2a22] shadow-[0_12px_30px_rgba(73,37,21,0.18)] p-3 flex items-center gap-3"
          >
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f2e7e1] dark:bg-[#2e1f19] shrink-0">
              <CafePhoto
                src={selectedCafe.photoUrl}
                alt={selectedCafe.name}
                iconSize={22}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display text-[15.5px] font-bold text-[#492515] dark:text-[#f7ece6] truncate m-0">
                  {selectedCafe.name}
                </h4>
                <button
                  type="button"
                  onClick={() => onSelectCafe?.(null)}
                  aria-label="Close selected cafe preview"
                  className="text-[#8b7368] dark:text-[#bfa69b] hover:text-[#492515] dark:hover:text-white p-0.5 shrink-0"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-0.5 flex items-center gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#3b2116] dark:text-[#f2dfd6]">
                  <Star size={13} className="text-[#e09124] fill-[#e09124]" />
                  {selectedCafe.rating !== null
                    ? selectedCafe.rating.toFixed(1)
                    : "New"}
                </span>
                {selectedCafe.userRatingCount > 0 && (
                  <span className="text-[#7d685e] dark:text-[#b49b8f]">
                    ({selectedCafe.userRatingCount})
                  </span>
                )}
                {selectedCafe.distanceKm !== null && (
                  <span className="inline-flex items-center gap-1 text-[#755e54] dark:text-[#bfa69b]">
                    <Navigation size={11} />
                    {selectedCafe.distanceKm} km
                  </span>
                )}
              </div>

              <Link
                to={`/cafe/${encodeURIComponent(selectedCafe.placeId || selectedCafe.id)}`}
                state={{ cafe: selectedCafe }}
                className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#743d23] dark:text-[#e2aa8e] hover:text-[#562812] dark:hover:text-[#f2c8b0]"
              >
                <span>View Details</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
