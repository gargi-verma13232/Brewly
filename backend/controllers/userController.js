const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const getProfile = asyncHandler(async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

const updateProfile = asyncHandler(async (req, res) => {
    const { name, preferences } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (preferences !== undefined) updates.preferences = preferences;

    const user = await User.findByIdAndUpdate(
        req.user._id,
        updates,
        {
            new: true,
            runValidators: true
        }
    );

    res.status(200).json({
        success: true,
        message: "Profile updated",
        user
    });
});

const updatePreferences = asyncHandler(async (req, res) => {
    const { preferences } = req.body;

    if (!Array.isArray(preferences)) {
        res.status(400);
        throw new Error("Preferences must be an array");
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { preferences },
        { new: true }
    );

    res.status(200).json({
        success: true,
        message: "Preferences updated",
        preferences: user.preferences
    });
});

module.exports = {
    getProfile,
    updateProfile,
    updatePreferences
};