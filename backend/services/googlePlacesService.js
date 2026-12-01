const axios = require("axios");

const BASE_URL = "https://places.googleapis.com/v1/places";
const GOOGLE_API_ORIGIN = "https://places.googleapis.com/v1";

const getApiKey = () => {
    if (!process.env.GOOGLE_MAPS_API_KEY) {
        throw new Error("Google Maps API key is not configured");
    }

    return process.env.GOOGLE_MAPS_API_KEY;
};

const searchNearby = async (latitude, longitude, radius = 5000) => {
    const response = await axios.post(
        `${BASE_URL}:searchNearby`,
        {
            includedTypes: ["cafe"],
            maxResultCount: 20,
            locationRestriction: {
                circle: {
                    center: {
                        latitude: Number(latitude),
                        longitude: Number(longitude)
                    },
                    radius: Math.min(Number(radius), 50000)
                }
            }
        },
        {
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": getApiKey(),
                "X-Goog-FieldMask":
                    "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.currentOpeningHours,places.priceLevel,places.types,places.primaryTypeDisplayName"
            }
        }
    );

    return response.data.places || [];
};

const searchPlaces = async (query) => {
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
                "X-Goog-FieldMask":
                    "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.currentOpeningHours,places.priceLevel,places.types,places.primaryTypeDisplayName"
            }
        }
    );

    return response.data.places || [];
};

const getPlaceDetails = async (placeId) => {
    const response = await axios.get(
        `${BASE_URL}/${encodeURIComponent(placeId)}`,
        {
            headers: {
                "X-Goog-Api-Key": getApiKey(),
                "X-Goog-FieldMask":
                    "id,displayName,formattedAddress,location,rating,userRatingCount,photos,currentOpeningHours,websiteUri,priceLevel,types,primaryTypeDisplayName"
            }
        }
    );

    return response.data;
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
