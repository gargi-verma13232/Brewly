const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const axios = require("axios");

const BASE_URL = "https://places.googleapis.com/v1/places";
const GOOGLE_API_ORIGIN = "https://places.googleapis.com/v1";

const LIST_FIELD_MASK =
    "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.currentOpeningHours,places.priceLevel,places.types,places.primaryTypeDisplayName";
const DETAILS_FIELD_MASK =
    "id,displayName,formattedAddress,location,rating,userRatingCount,photos,currentOpeningHours,websiteUri,priceLevel,types,primaryTypeDisplayName";

const SEARCH_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const DETAILS_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const SEARCH_TEXT_COOLDOWN_MS = 15 * 60 * 1000; // avoid hammering exhausted SearchText quota
const CACHE_FILE_PATH = path.join(os.tmpdir(), "brewly-places-cache.json");

const AREA_COORDS = [
    { keywords: ["aipl", "joy central", "sector 65", "de flora"], latitude: 28.4049312, longitude: 77.0606688, radius: 4000 },
    { keywords: ["hauz khas"], latitude: 28.5494, longitude: 77.206, radius: 3000 },
    { keywords: ["connaught place", "cp"], latitude: 28.6315, longitude: 77.2167, radius: 3000 },
    { keywords: ["kalu sarai", "essex farms", "tesu", "rustique"], latitude: 28.5432, longitude: 77.2066, radius: 2500 },
    { keywords: ["greater kailash", "gk1", "gk-1", "gk 1"], latitude: 28.5482, longitude: 77.2345, radius: 2500 },
    { keywords: ["mehrauli", "one style mile", "grammar room"], latitude: 28.5244, longitude: 77.1855, radius: 2500 },
    { keywords: ["malviya nagar", "saket", "eldeco"], latitude: 28.526, longitude: 77.21, radius: 3500 },
    { keywords: ["shahpur jat"], latitude: 28.5488, longitude: 77.214, radius: 2000 },
    { keywords: ["chittaranjan", "cr park", "new sky"], latitude: 28.54, longitude: 77.25, radius: 2500 },
    { keywords: ["kailash colony"], latitude: 28.5528, longitude: 77.2412, radius: 2000 },
    { keywords: ["gurugram", "gurgaon"], latitude: 28.4595, longitude: 77.0266, radius: 8000 },
    { keywords: ["bandra", "mumbai"], latitude: 19.0596, longitude: 72.8295, radius: 5000 },
    { keywords: ["indiranagar", "bengaluru", "bangalore"], latitude: 12.9784, longitude: 77.6408, radius: 5000 },
    { keywords: ["south delhi", "new delhi", "delhi"], latitude: 28.5494, longitude: 77.2001, radius: 6000 },
];

const QUERY_STOP_WORDS = new Set([
    "cafe", "cafes", "coffee", "shop", "shops", "spot", "spots",
    "in", "near", "around", "at", "the", "a", "an", "and",
    "best", "top", "rated", "popular", "trending", "new", "specialty",
    "new", "delhi", "south", "india", "ncr",
]);

let cacheState = {
    nearby: {},
    search: {},
    details: {},
    placesById: {},
};
let persistTimer = null;
let searchTextBlockedUntil = 0;

function loadCacheFromDisk() {
    try {
        if (!fs.existsSync(CACHE_FILE_PATH)) return;
        const parsed = JSON.parse(fs.readFileSync(CACHE_FILE_PATH, "utf8"));
        if (parsed && typeof parsed === "object") {
            cacheState = {
                nearby: parsed.nearby || {},
                search: parsed.search || {},
                details: parsed.details || {},
                placesById: parsed.placesById || {},
            };
        }
    } catch {
        // Ignore corrupt or unreadable temp cache
    }
}

function schedulePersistCache() {
    if (persistTimer) return;
    persistTimer = setTimeout(() => {
        persistTimer = null;
        try {
            fs.writeFileSync(CACHE_FILE_PATH, JSON.stringify(cacheState), "utf8");
        } catch {
            // Non-blocking temp cache write
        }
    }, 250);
}

loadCacheFromDisk();

function isFresh(entry, ttlMs) {
    return Boolean(entry && typeof entry.ts === "number" && Date.now() - entry.ts < ttlMs);
}

function indexPlaces(places) {
    if (!Array.isArray(places)) return;
    for (const place of places) {
        if (place?.id) {
            cacheState.placesById[place.id] = place;
        }
    }
}

function isQuotaError(err) {
    const status = err?.response?.status;
    const message = String(err?.response?.data?.error?.message || err?.message || "").toLowerCase();
    return status === 429 || message.includes("quota exceeded") || message.includes("resource_exhausted");
}

function resolveAreaForQuery(query) {
    const lower = query.toLowerCase();
    for (const area of AREA_COORDS) {
        if (area.keywords.some((kw) => lower.includes(kw))) {
            return area;
        }
    }
    return { keywords: [], latitude: 28.5494, longitude: 77.2001, radius: 6000 };
}

function extractNameTokens(query, matchedArea) {
    const areaWords = new Set(
        (matchedArea?.keywords || []).flatMap((kw) => kw.split(/[\s,-]+/))
    );
    return query
        .toLowerCase()
        .split(/[\s,]+/)
        .map((token) => token.trim())
        .filter((token) => token.length >= 2 && !QUERY_STOP_WORDS.has(token) && !areaWords.has(token));
}

function sortByQueryIntent(places, query) {
    const lower = query.toLowerCase();
    const list = [...places];
    if (lower.includes("top rated") || lower.includes("highest rated")) {
        list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (lower.includes("popular") || lower.includes("trending")) {
        list.sort((a, b) => (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0));
    }
    return list;
}

const getApiKey = () => {
    if (!process.env.GOOGLE_MAPS_API_KEY) {
        throw new Error("Google Maps API key is not configured");
    }

    return process.env.GOOGLE_MAPS_API_KEY;
};

const searchNearby = async (latitude, longitude, radius = 5000) => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    const boundedRadius = Math.min(Number(radius) || 5000, 50000);
    const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}:${Math.round(boundedRadius)}`;
    const cached = cacheState.nearby[cacheKey];

    if (isFresh(cached, SEARCH_CACHE_TTL_MS)) {
        return cached.data;
    }

    try {
        const response = await axios.post(
            `${BASE_URL}:searchNearby`,
            {
                includedTypes: ["cafe"],
                maxResultCount: 20,
                locationRestriction: {
                    circle: {
                        center: {
                            latitude: lat,
                            longitude: lng
                        },
                        radius: boundedRadius
                    }
                }
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "X-Goog-Api-Key": getApiKey(),
                    "X-Goog-FieldMask": LIST_FIELD_MASK
                }
            }
        );

        const places = response.data.places || [];
        cacheState.nearby[cacheKey] = { ts: Date.now(), data: places };
        indexPlaces(places);
        schedulePersistCache();
        return places;
    } catch (err) {
        if (cached?.data) {
            return cached.data;
        }
        throw err;
    }
};

/**
 * Resolves text search queries using live Nearby Search and cached places when Google's SearchText daily quota is exhausted.
 */
async function searchViaNearbyFallback(query) {
    const area = resolveAreaForQuery(query);
    const nearbyPlaces = await searchNearby(area.latitude, area.longitude, area.radius);
    const nameTokens = extractNameTokens(query, area);

    if (nameTokens.length > 0) {
        const poolMap = new Map();
        for (const p of Object.values(cacheState.placesById)) {
            if (p?.id) poolMap.set(p.id, p);
        }
        for (const p of nearbyPlaces) {
            if (p?.id) poolMap.set(p.id, p);
        }

        const matched = [...poolMap.values()].filter((place) => {
            const haystack = `${place.displayName?.text || ""} ${place.formattedAddress || ""}`.toLowerCase();
            return nameTokens.every((token) => haystack.includes(token));
        });

        if (matched.length > 0) {
            return sortByQueryIntent(matched, query);
        }
    }

    return sortByQueryIntent(nearbyPlaces, query);
}

const searchPlaces = async (query) => {
    const normalizedKey = query.trim().toLowerCase();
    const cached = cacheState.search[normalizedKey];

    if (isFresh(cached, SEARCH_CACHE_TTL_MS)) {
        return cached.data;
    }

    if (Date.now() < searchTextBlockedUntil) {
        if (cached?.data) return cached.data;
        const fallbackPlaces = await searchViaNearbyFallback(query);
        cacheState.search[normalizedKey] = { ts: Date.now(), data: fallbackPlaces };
        schedulePersistCache();
        return fallbackPlaces;
    }

    try {
        const response = await axios.post(
            `${BASE_URL}:searchText`,
            {
                textQuery: query,
                includedType: "cafe"
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "X-Goog-Api-Key": getApiKey(),
                    "X-Goog-FieldMask": LIST_FIELD_MASK
                }
            }
        );

        const places = response.data.places || [];
        cacheState.search[normalizedKey] = { ts: Date.now(), data: places };
        indexPlaces(places);
        schedulePersistCache();
        return places;
    } catch (err) {
        if (isQuotaError(err)) {
            searchTextBlockedUntil = Date.now() + SEARCH_TEXT_COOLDOWN_MS;
            if (cached?.data) return cached.data;

            try {
                const fallbackPlaces = await searchViaNearbyFallback(query);
                cacheState.search[normalizedKey] = { ts: Date.now(), data: fallbackPlaces };
                schedulePersistCache();
                return fallbackPlaces;
            } catch {
                // Fall through to cached check or upstream error
            }
        }

        if (cached?.data) {
            return cached.data;
        }
        throw err;
    }
};

const getPlaceDetails = async (placeId) => {
    const cached = cacheState.details[placeId];
    if (isFresh(cached, DETAILS_CACHE_TTL_MS)) {
        return cached.data;
    }

    try {
        const response = await axios.get(
            `${BASE_URL}/${encodeURIComponent(placeId)}`,
            {
                headers: {
                    "X-Goog-Api-Key": getApiKey(),
                    "X-Goog-FieldMask": DETAILS_FIELD_MASK
                }
            }
        );

        const place = response.data;
        cacheState.details[placeId] = { ts: Date.now(), data: place };
        if (place?.id) {
            cacheState.placesById[place.id] = place;
        }
        schedulePersistCache();
        return place;
    } catch (err) {
        if (cached?.data) {
            return cached.data;
        }
        if (cacheState.placesById[placeId]) {
            return cacheState.placesById[placeId];
        }
        throw err;
    }
};

const fetchPlacePhoto = async (photoName, maxWidthPx = 800) => {
    const width = Math.min(Math.max(Number(maxWidthPx) || 800, 100), 1600);

    // Resolve signed CDN photoUri first so X-Goog-Api-Key is never forwarded on redirects
    const metaResponse = await axios.get(
        `${GOOGLE_API_ORIGIN}/${photoName}/media`,
        {
            params: {
                maxWidthPx: width,
                skipHttpRedirect: true
            },
            headers: {
                "X-Goog-Api-Key": getApiKey()
            },
            timeout: 15000
        }
    );

    const photoUri = metaResponse.data?.photoUri;
    if (!photoUri) {
        throw new Error("Photo URI unavailable");
    }

    const imageResponse = await axios.get(photoUri, {
        responseType: "arraybuffer",
        timeout: 15000
    });

    return {
        data: imageResponse.data,
        contentType: imageResponse.headers["content-type"] || "image/jpeg"
    };
};

module.exports = {
    searchNearby,
    searchPlaces,
    getPlaceDetails,
    fetchPlacePhoto
};
