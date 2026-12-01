const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const cafeRoutes = require("./routes/cafeRoutes");
const favouriteRoutes = require("./routes/favouriteRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const recentlyViewedRoutes = require("./routes/recentlyViewedRoutes");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json({ limit: "10kb" }));

// Root Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to BREWLY API ☕"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BREWLY API is running successfully!",
        status: "Healthy",
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cafes", cafeRoutes);
app.use("/api/favourites", favouriteRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/recently-viewed", recentlyViewedRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log("-----------------------------------");
        console.log("☕ BREWLY BACKEND SERVER");
        console.log("-----------------------------------");
        console.log(`Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV}`);
        console.log("-----------------------------------");
    });
};

startServer();