const Favourite = require("../models/Favourite");
const asyncHandler = require("../utils/asyncHandler");

const addFavourite = asyncHandler(async (req, res) => {
    const { placeId } = req.body;

    if (!placeId) {
        res.status(400);
        throw new Error("Place ID is required");
    }

    const favourite = await Favourite.create({
        userId: req.user._id,
        placeId
    });

    res.status(201).json({
        success: true,
        message: "Cafe added to favourites",
        favourite
    });
});

const getFavourites = asyncHandler(async (req, res) => {
    const favourites = await Favourite.find({
        userId: req.user._id
    });

    res.status(200).json({
        success: true,
        count: favourites.length,
        favourites
    });
});

const removeFavourite = asyncHandler(async (req, res) => {
    const favourite = await Favourite.findOneAndDelete({
        userId: req.user._id,
        placeId: req.params.placeId
    });

    if (!favourite) {
        res.status(404);
        throw new Error("Favourite not found");
    }

    res.status(200).json({
        success: true,
        message: "Favourite removed successfully"
    });
});

module.exports = {
    addFavourite,
    getFavourites,
    removeFavourite
};