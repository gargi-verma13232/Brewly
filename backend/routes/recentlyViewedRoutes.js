const express = require("express");

const {
    addRecentlyViewed,
    getRecentlyViewed,
    clearRecentlyViewed
} = require("../controllers/recentlyViewedController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", addRecentlyViewed);
router.get("/", getRecentlyViewed);
router.delete("/", clearRecentlyViewed);

module.exports = router;