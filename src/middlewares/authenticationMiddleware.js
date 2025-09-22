/*
import { verify } from "jsonwebtoken";
import { errorResponse } from "../utils/responseFormatter";

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json(errorResponse(new Error("No token provided")));
    }

    try {
        const decoded = verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.companyCode = decoded.companyCode; // Extract company code from token
        next();
    } catch (err) {
        res.status(401).json(errorResponse(new Error("Invalid token")));
    }
};

export default authMiddleware;
*/

import verify from "jsonwebtoken";
import errorResponse from "../utils/responseFormatter.js";

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json(errorResponse(new Error("No token provided")));
    }

    try {
        const decoded = verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Attach user details to the request
        next();
    } catch (err) {
        return res.status(401).json(errorResponse(new Error("Invalid token")));
    }
};

export default authMiddleware;

