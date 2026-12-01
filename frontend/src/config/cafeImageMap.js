/**
 * Centralized outlet-specific photography registry keyed strictly by Google Places `placeId`.
 *
 * Guidelines:
 * - Keys MUST be exact Google Places `placeId` strings (never cafe display names alone).
 * - Image files live in `frontend/public/cafe-images/` and are referenced as `/cafe-images/...`.
 * - Each outlet supports multiple images (`photos[0]` is used as the primary card/thumbnail photo,
 *   and all entries appear in the Cafe Details gallery and lightbox).
 * - Leave an outlet empty (`[]`) until verified photographs for that exact outlet are added.
 */
export const cafeImageMap = {
  // Cafe De Flora — GF-31 - GF38, AIPL Joy Central, Sector 65, Gurugram
  "ChIJZS4pGAAjDTkRbvI3hgl-YuA": [
    // "/cafe-images/cafe-de-flora-aipl-joy-central-1.jpg",
    // "/cafe-images/cafe-de-flora-aipl-joy-central-2.jpg",
    // "/cafe-images/cafe-de-flora-aipl-joy-central-3.jpg",
  ],

  // Featured / Default South Delhi Outlets (Home & Explore)
  // Cafe Tesu — 4, Sri Aurobindo Marg, Vijay Mandal Enclave, Kalu Sarai, New Delhi
  "ChIJUfN2Ow_iDDkRp100El3Xduo": [
    // "/cafe-images/cafe-tesu-kalu-sarai-1.jpg",
    // "/cafe-images/cafe-tesu-kalu-sarai-2.jpg",
  ],

  // Rustique - Cafe & Bar — Essex Farms, 4, Sri Aurobindo Marg, Kalu Sarai, New Delhi
  "ChIJUfN2Ow_iDDkR5smbmdHRVFI": [
    // "/cafe-images/rustique-essex-farms-1.jpg",
    // "/cafe-images/rustique-essex-farms-2.jpg",
  ],

  // Music & Mountains - Hillside Cafe & Cocktail Bar — M 23, Greater Kailash-1, New Delhi
  "ChIJSbxF7jPiDDkRFCSE3PBPkl0": [
    // "/cafe-images/music-and-mountains-gk1-1.jpg",
    // "/cafe-images/music-and-mountains-gk1-2.jpg",
  ],

  // The Grammar Room — One Style Mile, Mehrauli, New Delhi
  "ChIJ57ybywceDTkR3aI00HPUzHY": [
    // "/cafe-images/the-grammar-room-mehrauli-1.jpg",
    // "/cafe-images/the-grammar-room-mehrauli-2.jpg",
  ],

  // Spaced Out Cafe — 4A, 2nd Floor, Shahpur Jat, New Delhi
  "ChIJyTWoS9DjDDkRL6oe3H6iJbk": [
    // "/cafe-images/spaced-out-cafe-shahpur-jat-1.jpg",
  ],

  // Rose Cafe — Eldeco Centre, Malviya Nagar, New Delhi
  "ChIJP7ynB-ThDDkRefXHodun2uQ": [
    // "/cafe-images/rose-cafe-malviya-nagar-1.jpg",
  ],

  // New Sky Coffee — Block A, Chittaranjan Park, New Delhi
  "ChIJwZVgDYvhDDkRpRvBzJ-XBBc": [
    // "/cafe-images/new-sky-coffee-cr-park-1.jpg",
  ],

  // Café 27 — H-S-26, Kailash Colony Market, New Delhi
  "ChIJ7aa5KcvjDDkRLBoEsGOmbLs": [
    // "/cafe-images/cafe-27-kailash-colony-1.jpg",
  ],
};

function resolveLocalAssetPath(rawPath) {
  if (typeof rawPath !== "string") return "";
  const trimmed = rawPath.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const baseUrl = import.meta.env?.BASE_URL || "/";
  if (baseUrl === "/") {
    return normalizedPath;
  }

  const normalizedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  return normalizedPath.startsWith(`${normalizedBase}/`)
    ? normalizedPath
    : `${normalizedBase}${normalizedPath}`;
}

/**
 * Resolves manually curated photo objects for a single outlet by exact Google Places `placeId`.
 */
export function getManualCafePhotos(placeId) {
  if (typeof placeId !== "string") return [];
  const key = placeId.trim();
  if (!key || !Object.prototype.hasOwnProperty.call(cafeImageMap, key)) {
    return [];
  }

  const entries = cafeImageMap[key];
  if (!Array.isArray(entries) || entries.length === 0) {
    return [];
  }

  const seenUrls = new Set();
  const resolvedPhotos = [];

  for (const entry of entries) {
    const rawUrl = typeof entry === "string" ? entry : entry?.url;
    const url = resolveLocalAssetPath(rawUrl);
    if (!url || seenUrls.has(url)) continue;

    seenUrls.add(url);
    resolvedPhotos.push({
      name: `manual:${key}:${resolvedPhotos.length + 1}`,
      url,
      widthPx: null,
      heightPx: null,
      authorAttributions: Array.isArray(entry?.authorAttributions)
        ? entry.authorAttributions
        : [],
      source: "manual",
    });
  }

  return resolvedPhotos;
}

export default cafeImageMap;
