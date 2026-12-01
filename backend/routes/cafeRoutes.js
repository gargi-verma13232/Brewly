const express = require("express");

const {
    getNearbyCafes,
    searchCafes,
    getCafeDetails,
    getCafePhoto
} = require("../controllers/cafeController");

const router = express.Router();

router.get("/nearby", getNearbyCafes);
router.get("/search", searchCafes);
router.get("/photo", getCafePhoto);
router.get("/:placeId", getCafeDetails);

module.exports = router;
