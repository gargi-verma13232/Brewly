const googlePlacesService = require("../services/googlePlacesService");
const asyncHandler = require("../utils/asyncHandler");

const PHOTO_NAME_PATTERN = /^places\/[A-Za-z0-9_.-]+\/photos\/[A-Za-z0-9_.-]+$/;

const getNearbyCafes = asyncHandler(async (req, res) => {
    const { latitude, longitude, radius = 5000 } = req.query;

    if (
        !Number.isFinite(Number(latitude)) ||
        !Number.isFinite(Number(longitude)) ||
        Number(latitude) < -90 ||
        Number(latitude) > 90 ||
        Number(longitude) < -180 ||
        Number(longitude) > 180
    ) {
        res.status(400);
        throw new Error("Valid latitude and longitude are required");
    }

    if (!Number.isFinite(Number(radius)) || Number(radius) <= 0) {
        res.status(400);
        throw new Error("Invalid search radius");
    }

    const cafes = await googlePlacesService.searchNearby(
        latitude,
        longitude,
        radius
    );

    res.status(200).json({
        success: true,
        count: cafes.length,
        cafes
    });
});

const searchCafes = asyncHandler(async (req, res) => {
    const { query } = req.query;

    if (!query || !query.trim()) {
        res.status(400);
        throw new Error("Search query is required");
    }

    const cafes = await googlePlacesService.searchPlaces(query.trim());

    res.status(200).json({
        success: true,
        count: cafes.length,
        cafes
    });
});

const getCafeDetails = asyncHandler(async (req, res) => {
    const cafe = await googlePlacesService.getPlaceDetails(
        req.params.placeId
    );

    res.status(200).json({
        success: true,
        cafe
    });
});

const getCafePhoto = asyncHandler(async (req, res) => {
    const { name, maxWidthPx = 800 } = req.query;

    if (
        !name ||
        typeof name !== "string" ||
        name.includes("..") ||
        !PHOTO_NAME_PATTERN.test(name.trim())
    ) {
        res.status(400);
        throw new Error("Valid Google Places photo reference is required");
    }

    const { data, contentType } = await googlePlacesService.fetchPlacePhoto(
        name.trim(),
        maxWidthPx
    );

    res.set("Content-Type", contentType);
    res.set("Cache-Control", "public, max-age=86400");
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    res.status(200).send(Buffer.from(data));
});

module.exports = {
    getNearbyCafes,
    searchCafes,
    getCafeDetails,
    getCafePhoto
};
