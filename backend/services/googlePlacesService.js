const axios = require("axios");

const BASE_URL = "https://places.googleapis.com/v1/places";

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
                    "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.currentOpeningHours"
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
                    "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos"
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
                    "id,displayName,formattedAddress,location,rating,userRatingCount,photos,currentOpeningHours,websiteUri"
            }
        }
    );

    return response.data;
};

module.exports = {
    searchNearby,
    searchPlaces,
    getPlaceDetails
};