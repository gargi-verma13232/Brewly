import api from "../services/api";
import { getManualCafePhotos } from "../config/cafeImageMap";
import { calculateDistanceKm } from "./distance";

const API_BASE_URL = (api.defaults.baseURL || "http://localhost:5000/api").replace(/\/+$/, "");

/**
 * Builds an image URL for either a direct/local asset path or a backend-proxied Google Places photo.
 */
export function buildPlacePhotoUrl(photo, maxWidthPx = 800) {
  if (!photo) return null;

  if (typeof photo === "string") {
    if (
      photo.startsWith("http") ||
      photo.startsWith("/") ||
      photo.startsWith("data:") ||
      photo.startsWith("blob:")
    ) {
      return photo;
    }
    return `${API_BASE_URL}/cafes/photo?name=${encodeURIComponent(photo)}&maxWidthPx=${maxWidthPx}`;
  }

  if (photo.url) return photo.url;
  if (photo.photoUrl) return photo.photoUrl;

  if (photo.name) {
    return `${API_BASE_URL}/cafes/photo?name=${encodeURIComponent(photo.name)}&maxWidthPx=${maxWidthPx}`;
  }

  return null;
}

/**
 * Normalizes a Google Places API (New) place object returned by the BREWLY backend.
 */
export function normalizeCafe(raw, userCoords = null) {
  if (!raw) return null;

  const placeId = raw.id || raw.placeId || "";
  const name = raw.displayName?.text || raw.name || "Cafe";
  const address = raw.formattedAddress || raw.address || "";

  const lat = raw.location?.latitude ?? null;
  const lng = raw.location?.longitude ?? null;
  const location = {
    latitude: Number.isFinite(Number(lat)) ? Number(lat) : null,
    longitude: Number.isFinite(Number(lng)) ? Number(lng) : null,
  };

  const manualPhotos = getManualCafePhotos(placeId);
  const googlePhotos = Array.isArray(raw.photos)
    ? raw.photos
        .map((photo) => ({
          name: photo?.name || "",
          url: buildPlacePhotoUrl(photo),
          widthPx: photo?.widthPx || null,
          heightPx: photo?.heightPx || null,
          authorAttributions: Array.isArray(photo?.authorAttributions)
            ? photo.authorAttributions
            : [],
          source: photo?.source || "google",
        }))
        .filter((photo) => Boolean(photo.url))
    : [];

  const photos = manualPhotos.length > 0 ? manualPhotos : googlePhotos;
  const primaryPhotoUrl =
    photos[0]?.url ||
    (manualPhotos.length === 0 ? raw.photoUrl || raw.imageUrl : null) ||
    null;
  const openingHours = raw.currentOpeningHours || null;

  const googleMapsUrl = placeId
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${encodeURIComponent(placeId)}`
    : location.latitude !== null && location.longitude !== null
      ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`
      : null;

  return {
    id: placeId,
    placeId,
    name,
    address,
    location,
    rating: typeof raw.rating === "number" ? raw.rating : null,
    userRatingCount:
      typeof raw.userRatingCount === "number" ? raw.userRatingCount : 0,
    photos,
    photoUrl: primaryPhotoUrl,
    openingHours,
    isOpenNow:
      typeof openingHours?.openNow === "boolean" ? openingHours.openNow : null,
    weekdayDescriptions: Array.isArray(openingHours?.weekdayDescriptions)
      ? openingHours.weekdayDescriptions
      : [],
    websiteUri: raw.websiteUri || null,
    priceLevel: raw.priceLevel || null,
    types: Array.isArray(raw.types) ? raw.types : [],
    primaryType: raw.primaryTypeDisplayName?.text || null,
    distanceKm: calculateDistanceKm(userCoords, location),
    googleMapsUrl,
    raw,
  };
}

export function normalizeCafeList(list, userCoords = null) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => normalizeCafe(item, userCoords)).filter(Boolean);
}
