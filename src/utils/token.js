import jwt from "jsonwebtoken";

/**
 * Generate a JWT token
 * @param {Object} payload - Data to include in the token
 * @returns {string} - Signed JWT token
 */
export const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });
};

/**
 * Verify a JWT token
 * @param {string} token - Token to verify
 * @returns {Object} - Decoded token payload
 */
export const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};
