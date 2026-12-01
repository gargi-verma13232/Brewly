const notFound = (req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);

    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    void next;

    // Duplicate MongoDB unique index (e.g. duplicate Favourite or Review)
    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Record already exists"
        });
    }

    // Mongoose schema validation error
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors || {})
            .map((item) => item.message)
            .filter(Boolean)
            .join(", ");
        return res.status(400).json({
            success: false,
            message: message || "Validation failed"
        });
    }

    // Invalid MongoDB ObjectId cast
    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource identifier"
        });
    }

    // Upstream Google Places Axios error — return safe status/message without exposing keys
    if (err.isAxiosError && err.response) {
        const upstreamStatus = err.response.status;
        const safeStatus =
            upstreamStatus === 400 || upstreamStatus === 404 ? upstreamStatus : 502;
        const upstreamMessage =
            err.response.data?.error?.message ||
            "External places service request failed";

        return res.status(safeStatus).json({
            success: false,
            message: upstreamMessage
        });
    }

    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

module.exports = {
    notFound,
    errorHandler
};
