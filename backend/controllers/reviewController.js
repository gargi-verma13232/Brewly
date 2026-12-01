
const mongoose = require("mongoose");
const Review = require("../models/Review");
const asyncHandler = require("../utils/asyncHandler");

const addReview = asyncHandler(async (req, res) => {
    const { placeId, rating, comment } = req.body;

    const review = await Review.create({
        userId: req.user._id,
        placeId,
        rating,
        comment
    });

    res.status(201).json({
        success: true,
        message: "Review added successfully",
        review
    });
});

const getReviews = asyncHandler(async (req, res) => {
    const reviews = await Review.find({
        placeId: req.params.placeId
    }).populate("userId", "name");

    res.status(200).json({
        success: true,
        count: reviews.length,
        reviews
    });
});

const updateReview = asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const reviewId = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        res.status(400);
        throw new Error("Invalid review ID");
    }

    const review = await Review.findOne({
        _id: reviewId,
        userId: req.user._id
    });

    if (!review) {
        res.status(404);
        throw new Error("Review not found");
    }

    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    res.status(200).json({
        success: true,
        message: "Review updated successfully",
        review
    });
});

const deleteReview = asyncHandler(async (req, res) => {
    const reviewId = req.params.id;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        res.status(400);
        throw new Error("Invalid review ID");
    }

    const review = await Review.findOneAndDelete({
        _id: reviewId,
        userId: req.user._id
    });

    if (!review) {
        res.status(404);
        throw new Error("Review not found");
    }

    res.status(200).json({
        success: true,
        message: "Review deleted successfully"
    });
});

module.exports = {
    addReview,
    getReviews,
    updateReview,
    deleteReview
};
