// import SysCompanyModel from "./sysCompanyModel.js";
// import _default from "../../utils/responseFormatter.js";
// import { validationResult } from "express-validator";

// const { errorResponse, successResponse } = _default;

// /**
//  * Create a new system company
//  */
// export const createSysCompany = async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//         return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
//     }
//     const { companyDb } = req;
//     try {
//         //companyDb = await getCompanyDatabase(req.companyCode);
//         const companyModel = new SysCompanyModel(companyDb);
        
//         // Try to create a company
//         const insertId = await companyModel.createSysCompany(req.body);
        
//         return res.status(201).json(successResponse({ insertId }, "Company created successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message))); // Return 400 instead of 500
//     } finally {
//         if (companyDb) await companyDb.end();
//     }
// }
import { masterDb } from "../../config/database.js";
import SysCompanyModel from "./sysCompanyModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new system company
 */
const generateCompanyCode = () => {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let companyCode = "";
    for (let i = 0; i < 5; i++) {
        companyCode += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return companyCode;
};

export const createSysCompany = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }

    try {
        const sysCompanyModel = new SysCompanyModel(masterDb);
        
        // Get the last companyId
        const lastCompanyId = await sysCompanyModel.getLastCompanyId();
        let newCompanyId = "COMP-1";

        if (lastCompanyId) {
            // Extract numeric part, increment, and format
            const lastIdNumber = parseInt(lastCompanyId.replace("COMP-", ""), 10);
            newCompanyId = `COMP-${lastIdNumber + 1}`;
        }
        // Generate a random company code
        const companyCode = generateCompanyCode();
        const createdBy = req.user.userId;
        const details = { ...req.body, companyId: newCompanyId, companyCode, createdBy };
        // Existing companyCode check
        const existingCompany = await sysCompanyModel.getSysCompanyByCode(companyCode);
        if (existingCompany) {
            throw new Error("A company with this companyCode already exists.");
        }
        // Create the system company
        const insertId = await sysCompanyModel.createSysCompany(details);
        
        return res.status(201).json(successResponse({ insertId }, "System company created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update a system company
 */
export const updateSysCompany = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }

    try {
        const sysCompanyModel = new SysCompanyModel(masterDb);
        
        const companyId = req.params.companyId;
        const details = req.body;
        const result = await sysCompanyModel.updateSysCompany(companyId, details);

        return res.status(200).json(successResponse({ result }, "System company updated successfully"));
    }
    catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
}

/**
 * Get a system company by companyId
 */
export const getSysCompanyById = async (req, res) => {
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }

    try {
        const sysCompanyModel = new SysCompanyModel(masterDb);
        
        const companyId = req.params.companyId;
        const company = await sysCompanyModel.getSysCompanyById(companyId);

        return res.status(200).json(successResponse({ company }, "System company fetched successfully"));
    }
    catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
}

/**
 * Get all system companies with pagination
 */
export const getAllSysCompanies = async (req, res) => {
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }

    try {
        const sysCompanyModel = new SysCompanyModel(masterDb);
        
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;

        const { rows: companies, totalRecords } = await sysCompanyModel.getAllSysCompanies(page, pageSize);

        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(
            successResponse(
                { companies },
                "System companies fetched successfully",
                { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
            )
        );
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

// export const getAllSysCompanies = async (req, res) => {
//     if (!masterDb) {
//         return res.status(500).json(errorResponse(new Error("Master database not initialized")));
//     }

//     try {
//         const sysCompanyModel = new SysCompanyModel(masterDb);
        
//         const page = req.query.page || 1;
//         const pageSize = req.query.pageSize || 10;
//         const companies = await sysCompanyModel.getAllSysCompanies(page, pageSize);

//         return res.status(200).json(successResponse({ companies }, "System companies fetched successfully"));
//     }
//     catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
//     finally {
//         if (masterDb) await masterDb.end();
//     }
// }

/**
 * Get a system company by companyCode
 */
export const getSysCompanyByCode = async (req, res) => {
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }

    try {
        const sysCompanyModel = new SysCompanyModel(masterDb);
        
        const companyCode = req.params.companyCode;
        const company = await sysCompanyModel.getSysCompanyByCode(companyCode);

        return res.status(200).json(successResponse({ company }, "System company fetched successfully"));
    }
    catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
}