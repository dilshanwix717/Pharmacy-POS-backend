import CompaniesModel from "./companies.js";
import CompanyModel from "../Company/companyModel.js";
import _default from "../../utils/responseFormatter.js";
import { getCompanyDatabase } from "../../config/database.js";
import AuthUserModel from "./users.js";
import { compareEncrypted } from "../../utils/encryption.js";
import pkg from "jsonwebtoken";
import { activeUsers } from "../../config/websocket.js"; // Import activeUsers Map

const { sign } = pkg;
const { errorResponse, successResponse } = _default;

/**
 * Step 1: Verify Company Code and Set Database Connection
 */
export const verifyCompanyCode = async (req, res) => {
    const { companyCode } = req.body;

    if (!companyCode || typeof companyCode !== "string") {
        return res.status(400).json(errorResponse(new Error("Valid company code is required")));
    }

    try {
        if (companyCode === process.env.SYSTEM_ADMIN_CODE) {
            req.companyDb = req.masterDb;
            const details = {
                companyConfigured: false,
            }
            return res.status(200).json(successResponse(details, "System admin detected, using Master Database"));
        }

        const companiesModel = new CompaniesModel(req.masterDb);
        const companyDetails = await companiesModel.getCompanyByCode(companyCode);

        if (!companyDetails) {
            return res.status(404).json(errorResponse(new Error(`Invalid company code:`)));
        }

        try {
            req.companyCode = companyDetails.companyCode.trim();
            //console.log("Company Code:", req.companyCode);
            req.companyDb = await getCompanyDatabase(companyCode.trim());
            const companyModel = new CompanyModel(req.companyDb);
            const hasCompanyTableData = await companyModel.checkCompanyCode(companyCode.trim());
            //console.log("hasCompanyTableData", hasCompanyTableData);
            const details = {
                companyConfigured: hasCompanyTableData,
            };
            return res.status(200).json(successResponse(details, "Company code verified, database connected"));
        } catch (dBerr) {
            console.error(`Error verifying company code: ${dBerr.message}`);
            return res.status(500).json(errorResponse(new Error("Server error")));
        }
    } catch (err) {
        console.error(`Error verifying company code: ${err.message}`);
        return res.status(500).json(errorResponse(new Error("Server error")));
    }
};
// export const verifyCompanyCode = async (req, res) => {
//     const { companyCode } = req.body;

//     if (!companyCode || typeof companyCode !== "string") {
//         return res.status(400).json(errorResponse(new Error("Valid company code is required")));
//     }

//     const trimmedCompanyCode = companyCode.trim();
//     //console.log("Verifying company code:", trimmedCompanyCode);

//     try {
//         if (trimmedCompanyCode === process.env.SYSTEM_ADMIN_CODE) {
//             console.log("System admin detected, using Master Database");
//             req.companyDb = req.masterDb;
//             const details = {
//                 companyConfigured: false,
//             };
//             return res.status(200).json(successResponse(details, "System admin detected, using Master Database"));
//         }

//         const companiesModel = new CompaniesModel(req.masterDb);
//         //console.log("Fetching company details for code:", trimmedCompanyCode);
//         const companyDetails = await companiesModel.getCompanyByCode(trimmedCompanyCode);
//         //console.log("Company details found:", companyDetails);

//         if (!companyDetails) {
//             return res.status(404).json(errorResponse(new Error(`Invalid company code: ${trimmedCompanyCode}`)));
//         }

//         try {
//             req.companyCode = trimmedCompanyCode;
//             req.companyDb = await getCompanyDatabase(trimmedCompanyCode);
//             //console.log("Database connection successful for company:", trimmedCompanyCode);

//             const companyModel = new CompanyModel(req.companyDb);
//             const hasCompanyTableData = await companyModel.checkCompanyTableData(trimmedCompanyCode);
//             console.log("Company table data check result:", hasCompanyTableData);

//             const details = {
//                 companyConfigured: hasCompanyTableData,
//             };
//             return res.status(200).json(successResponse(details, "Company code verified, database connected"));
//         } catch (dBerr) {
//             console.error(`Error verifying company code: ${dBerr.message}`);
//             return res.status(500).json(errorResponse(new Error("Server error")));
//         }
//     } catch (err) {
//         console.error(`Error verifying company code: ${err.message}`);
//         return res.status(500).json(errorResponse(new Error("Server error")));
//     }
// };
/**
 * Step 2: User Login with Email, Password, and Branch ID
 */
export const login = async (req, res) => {
    const { email, password, branchId } = req.body;
    const { companyDb } = req;

    if (!email || !password || !branchId) {
        return res.status(400).json(errorResponse(new Error("Email, password, and branch ID are required")));
    }

    try {
        const authUserModel = new AuthUserModel(companyDb);
        // const user = await authUserModel.findByEmailAndPassword(email, password);

        // if (!user) {
        //     return res.status(401).json(errorResponse(new Error("Invalid credentials")));
        // }
        const user = await authUserModel.findByEmail(email);
        if (!user) {
            return res.status(401).json(errorResponse(new Error("Invalid credentials")));
        }

        const isPasswordValid = await compareEncrypted(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json(errorResponse(new Error("Invalid credentials")));
        }

        const token = sign(
            {
                userId: user.userId,
                username: user.username,
                userRole: user.roleName,
                branchId,
                companyCode: req.companyCode,
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
        );

        // Force logout if the user is already logged in via WebSocket
        if (activeUsers.has(user.userId)) {
            const oldSocket = activeUsers.get(user.userId);
            oldSocket.emit("forceLogout", { message: "You were logged out because your account was used on another device." });
            oldSocket.close();
        }

        return res.status(200).json(successResponse({ token }, "Login successful"));
    } catch (err) {
        console.error(`Login error: ${err.message}`);
        return res.status(500).json(errorResponse(new Error("Server error during login")));
    }
};