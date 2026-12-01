const express = require("express");

const {
    getNearbyCafes,
    searchCafes,
    getCafeDetails
} = require("../controllers/cafeController");

const router = express.Router();

router.get("/nearby", getNearbyCafes);
router.get("/search", searchCafes);
router.get("/:placeId", getCafeDetails);

module.exports = router;