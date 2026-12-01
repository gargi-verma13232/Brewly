const mongoose = require("mongoose");

const favouriteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    placeId: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

favouriteSchema.index(
    { userId: 1, placeId: 1 },
    { unique: true }
);

module.exports = mongoose.model("Favourite", favouriteSchema);