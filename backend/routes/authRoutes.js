const express = require("express");
const { body } = require("express-validator");

const {
    registerUser,
    loginUser,
    getCurrentUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateMiddleware");

const router = express.Router();

router.post(
    "/register",
    [
        body("name").trim().notEmpty().withMessage("Name is required"),
        body("email").isEmail().withMessage("Valid email required"),
        body("password").isLength({ min: 8 }).withMessage("Password must contain at least 8 characters")
    ],
    validateRequest,
    registerUser
);

router.post(
    "/login",
    [
        body("email").isEmail(),
        body("password").notEmpty()
    ],
    validateRequest,
    loginUser
);

router.get("/me", protect, getCurrentUser);

module.exports = router;