import { masterDb, getCompanyDatabase } from "../config/database.js";
import logger from "../config/logger.js";
import _default from "../utils/responseFormatter.js";
import jwt from "jsonwebtoken";
import CompanyModel from "../components/Authentication/companies.js";

const { errorResponse } = _default;

const databaseSwitcher = async (req, res, next) => {
    let companyCode;

    try {
        // Extract token from Authorization header
        const token = req.headers["authorization"]?.split(" ")[1]; // Bearer <token>
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            companyCode = decoded.companyCode; // Extract companyCode from the token
            req.user = { companyCode: decoded.companyCode, userId: decoded.userId, userRole: decoded.userRole};
        }
        
        // Fall back to companyCode from request body if token is not available or doesn't have it
        if (!companyCode) {
            companyCode = req.body.companyCode;
        }
        // Fall back to companyCode from request if token and request body doesn't provide the companyCode
        if (!companyCode) {
            companyCode = req.companyCode;
        }
        // If companyCode is still missing, return an error
        if (!companyCode) {
            logger.error("Missing 'companyCode' in token or request body");
            return res
                .status(400)
                .json(errorResponse(new Error("Company code is required")));
        }

        // Check if the companyCode is for the system admin
        if (companyCode === process.env.SYSTEM_ADMIN_CODE) {
            logger.info("System admin detected; using Master DB");
            req.masterDb = masterDb;
            req.companyDb = masterDb; // Explicitly set for consistency
            req.companyCode = companyCode; // Attach to request
            return next();
        }

        // Try to get the company's database connection
        try {
            const companyDb = await getCompanyDatabase(companyCode.trim());

            req.masterDb = masterDb; // Attach masterDb for fallback usage
            req.companyDb = companyDb; // Attach companyDb for queries
            req.companyCode = companyCode; // Attach to request

            logger.info(`Database connection established for company code: $/*{companyCode}*/`);
            return next();
        } catch (dbError) {
            // Log and propagate specific database connection errors
            logger.error(`Failed to connect to company database: ${dbError.message}`);
            return res
                .status(404)
                .json(errorResponse(new Error(dbError.message))); // Return the specific error message
        }
    } catch (err) {
        // Handle unexpected errors like JWT verification issues
        logger.error(`Error in databaseSwitcher middleware: ${err.message}`);
        return res
            .status(500)
            .json(errorResponse(new Error("Internal server error during database switching")));
    }
};

export default databaseSwitcher;
