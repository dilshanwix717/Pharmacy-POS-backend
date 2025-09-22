// import jwt from "jsonwebtoken";
// import _default from "../utils/responseFormatter.js";
// import { masterDb, getCompanyDatabase } from "../config/database.js";

// const { errorResponse, successResponse } = _default;
// /**
//  * Middleware to verify authentication token
//  */
// const verifyToken = async (req, res, next) => {
//     const token = req.headers["authorization"]?.split(" ")[1]; // Extract Bearer token
//     if (!token) {
//         return res.status(401).json(errorResponse(new Error("Access token is required")));
//     }

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         const { companyCode, userRole, userId } = decoded;

//         if (!companyCode) {
//             return res.status(400).json(errorResponse(new Error("Invalid token: Missing companyCode")));
//         }

//         req.user = decoded; // Attach user data to request

//         // Handle system admin case (bypass company-specific database)
//         if (companyCode === process.env.SYSTEM_ADMIN_CODE) {
//             req.companyDb = masterDb;
//             req.companyCode = companyCode;
//             req.userRole = userRole;
//             return next();
//         }

//         // Set company database connection
//         try {
//             req.companyDb = await getCompanyDatabase(companyCode);
//             req.companyCode = companyCode;
//             req.userRole = userRole; // Attach role for access control
//             next();
//         } catch (dbErr) {
//             console.error(`Database connection error for companyCode ${companyCode}: ${dbErr.message}`);
//             return res.status(500).json(errorResponse(new Error("Database connection failed")));
//         }
//     } catch (err) {
//         console.error(`Token verification failed: ${err.message}`);
//         return res.status(403).json(errorResponse(new Error("Invalid or expired token")));
//     }
// };

// /**
//  * Middleware to restrict access based on user roles
//  */
// const authorizeRoles = (...allowedRoles) => {
//     return (req, res, next) => {
//         if (!req.userRole || !allowedRoles.includes(req.userRole)) {
//             return res.status(403).json(errorResponse(new Error("Access denied: Insufficient permissions")));
//         }
//         next();
//     };
// };

// export { verifyToken, authorizeRoles };
import jwt from "jsonwebtoken";
import _default from "../utils/responseFormatter.js";
import { masterDb, getCompanyDatabase } from "../config/database.js";

const { errorResponse, successResponse } = _default;

/**
 * Middleware to verify authentication token
 */
const verifyToken = async (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1]; // Extract Bearer token
    if (!token) {
        return res.status(401).json(errorResponse(new Error("Access token is required")));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { companyCode, userRole, userId } = decoded;

        if (!companyCode) {
            return res.status(400).json(errorResponse(new Error("Invalid token: Missing companyCode")));
        }

        req.user = decoded; // Attach user data to request

        // Handle system admin case (bypass company-specific database)
        if (companyCode === process.env.SYSTEM_ADMIN_CODE) {
            req.companyDb = masterDb;
            req.companyCode = companyCode;
            req.userRole = userRole;
            return next();
        }

        // Get company-specific database connection (reuse if exists)
        try {
            if (!req.companyDb) {
                req.companyDb = await getCompanyDatabase(companyCode);
            }
            req.companyCode = companyCode;
            req.userRole = userRole; // Attach role for access control
            next();
        } catch (dbErr) {
            console.error(`Database connection error for companyCode ${companyCode}: ${dbErr.message}`);
            return res.status(500).json(errorResponse(new Error("Database connection failed")));
        }
    } catch (err) {
        console.error(`Token verification failed: ${err.message}`);
        return res.status(403).json(errorResponse(new Error("Invalid or expired token")));
    }
};

/**
 * Middleware to restrict access based on user roles
 */
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.userRole || !allowedRoles.includes(req.userRole)) {
            return res.status(403).json(errorResponse(new Error("Access denied: Insufficient permissions")));
        }
        next();
    };
};

export { verifyToken, authorizeRoles };
