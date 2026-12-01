const RecentlyViewed = require("../models/RecentlyViewed");
const asyncHandler = require("../utils/asyncHandler");

const addRecentlyViewed = asyncHandler(async (req, res) => {
    const { placeId } = req.body;

    if (!placeId) {
        res.status(400);
        throw new Error("Place ID is required");
    }

    const recentlyViewed = await RecentlyViewed.findOneAndUpdate(
        {
            userId: req.user._id,
            placeId
        },
        {
            $set: { viewedAt: new Date() }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    res.status(200).json({
        success: true,
        message: "Recently viewed updated",
        recentlyViewed
    });
});

const getRecentlyViewed = asyncHandler(async (req, res) => {
    const recentlyViewed = await RecentlyViewed.find({
        userId: req.user._id
    })
        .sort({ viewedAt: -1 })
        .limit(20);

    res.status(200).json({
        success: true,
        count: recentlyViewed.length,
        recentlyViewed
    });
});

const clearRecentlyViewed = asyncHandler(async (req, res) => {
    await RecentlyViewed.deleteMany({
        userId: req.user._id
    });

    res.status(200).json({
        success: true,
        message: "Recently viewed history cleared"
    });
});

module.exports = {
    addRecentlyViewed,
    getRecentlyViewed,
    clearRecentlyViewed
};