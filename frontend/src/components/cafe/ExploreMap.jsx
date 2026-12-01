import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Navigation, Star, X } from "lucide-react";
import { Link } from "react-router-dom";
import CafePhoto from "../common/CafePhoto";

const DEFAULT_CENTER = [28.5494, 77.2001]; // South Delhi fallback

function createCafePinIcon(isSelected) {
  const bg = isSelected ? "#743d23" : "#a66bc0";
  const ring = isSelected ? "#ead8f0" : "#ffffff";
  const size = isSelected ? 40 : 34;

  const html = `
    <div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${bg};
      border: 3px solid ${ring};
      box-shadow: 0 6px 16px rgba(73,37,21,0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translate(-50%, -50%);
      transition: transform 0.15s ease;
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
    iconAnchor: [0, 0],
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
        transform: translate(-50%, -50%);
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [0, 0],
  });
}

function MapViewportController({ mappableCafes, selectedCafe, userCoords }) {
  const map = useMap();

  useEffect(() => {
    if (mappableCafes.length > 0) {
      const bounds = L.latLngBounds(
        mappableCafes.map((cafe) => [cafe.location.latitude, cafe.location.longitude])
      );
      if (userCoords?.latitude && userCoords?.longitude) {
        bounds.extend([userCoords.latitude, userCoords.longitude]);
      }
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 });
    } else if (userCoords?.latitude && userCoords?.longitude) {
      map.setView([userCoords.latitude, userCoords.longitude], 13);
    }
  }, [map, mappableCafes, userCoords]);

  useEffect(() => {
    if (
      selectedCafe?.location?.latitude !== null &&
      selectedCafe?.location?.latitude !== undefined &&
      selectedCafe?.location?.longitude !== null &&
      selectedCafe?.location?.longitude !== undefined
    ) {
      map.panTo([selectedCafe.location.latitude, selectedCafe.location.longitude], {
        animate: true,
        duration: 0.45,
      });
    }
  }, [map, selectedCafe]);

  return null;
}

export default function ExploreMap({
  cafes,
  selectedCafe,
  onSelectCafe,
  userCoords = null,
  heightClass = "h-[520px] lg:h-[600px]",
}) {
  const mappableCafes = useMemo(
    () =>
      cafes.filter(
        (cafe) =>
          Number.isFinite(cafe.location?.latitude) &&
          Number.isFinite(cafe.location?.longitude)
      ),
    [cafes]
  );

  const defaultIcon = useMemo(() => createCafePinIcon(false), []);
  const selectedIcon = useMemo(() => createCafePinIcon(true), []);
  const userIcon = useMemo(() => createUserLocationIcon(), []);

  const initialCenter = useMemo(() => {
    if (mappableCafes.length > 0) {
      return [mappableCafes[0].location.latitude, mappableCafes[0].location.longitude];
    }
    if (userCoords?.latitude && userCoords?.longitude) {
      return [userCoords.latitude, userCoords.longitude];
    }
    return DEFAULT_CENTER;
  }, [mappableCafes, userCoords]);

  const selectedId = selectedCafe?.placeId || selectedCafe?.id;

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#eadfda] bg-[#f4ebe6] shadow-[0_8px_24px_rgba(73,37,21,0.08)]`}
    >
      <MapContainer
        center={initialCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportController
          mappableCafes={mappableCafes}
          selectedCafe={selectedCafe}
          userCoords={userCoords}
        />

        {userCoords?.latitude && userCoords?.longitude && (
          <Marker
            position={[userCoords.latitude, userCoords.longitude]}
            icon={userIcon}
          />
        )}

        {mappableCafes.map((cafe) => {
          const id = cafe.placeId || cafe.id;
          const isSelected = id === selectedId;

          return (
            <Marker
              key={id}
              position={[cafe.location.latitude, cafe.location.longitude]}
              icon={isSelected ? selectedIcon : defaultIcon}
              zIndexOffset={isSelected ? 500 : 0}
              eventHandlers={{
                click: () => onSelectCafe?.(cafe),
              }}
            />
          );
        })}
      </MapContainer>

      {/* Floating Selected Cafe Preview Card */}
      {selectedCafe && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[340px] z-[400] rounded-2xl bg-[#fffdfb] border border-[#eadfda] shadow-[0_12px_30px_rgba(73,37,21,0.18)] p-3 flex items-center gap-3">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#f2e7e1] shrink-0">
            <CafePhoto
              src={selectedCafe.photoUrl}
              alt={selectedCafe.name}
              iconSize={22}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-display text-[15.5px] font-bold text-[#492515] truncate">
                {selectedCafe.name}
              </h4>
              <button
                type="button"
                onClick={() => onSelectCafe?.(null)}
                aria-label="Close selected cafe preview"
                className="text-[#8b7368] hover:text-[#492515] p-0.5 shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-0.5 flex items-center gap-2 text-[12.5px]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#3b2116]">
                <Star size={13} className="text-[#e09124] fill-[#e09124]" />
                {selectedCafe.rating !== null
                  ? selectedCafe.rating.toFixed(1)
                  : "New"}
              </span>
              {selectedCafe.userRatingCount > 0 && (
                <span className="text-[#7d685e]">
                  ({selectedCafe.userRatingCount})
                </span>
              )}
              {selectedCafe.distanceKm !== null && (
                <span className="inline-flex items-center gap-1 text-[#755e54]">
                  <Navigation size={11} />
                  {selectedCafe.distanceKm} km
                </span>
              )}
            </div>

            <Link
              to={`/cafe/${encodeURIComponent(selectedCafe.placeId || selectedCafe.id)}`}
              state={{ cafe: selectedCafe }}
              className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#743d23] hover:text-[#562812]"
            >
              <span>View Details</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
