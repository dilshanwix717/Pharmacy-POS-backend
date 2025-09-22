const isDevelopment = process.env.NODE_ENV === "development";

// Format success responses
const successResponse = (data, message = "Request successful", meta = {}) => ({
    success: true,
    message,
    data,
    meta,
});

// Format error responses
const errorResponse = (error, message = "An error occurred") => ({
    success: false,
    message,
    error: isDevelopment
        ? { message: error.message || error, stack: error.stack }
        : error.message || error || "An unknown error occurred",
});

export default { successResponse, errorResponse };