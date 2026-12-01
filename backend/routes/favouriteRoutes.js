const express = require("express");

const {
    addFavourite,
    getFavourites,
    removeFavourite
} = require("../controllers/favouriteController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", addFavourite);
router.get("/", getFavourites);
router.delete("/:placeId", removeFavourite);

module.exports = router;