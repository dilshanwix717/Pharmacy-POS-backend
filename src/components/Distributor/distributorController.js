import { getCompanyDatabase } from "../../config/database.js";
import DistributorModel from "./distributorModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new distributor
 */
export const createDistributor = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const distributorModel = new DistributorModel(companyDb);
        
        // Get the last distributorId
        const lastDistributorId = await distributorModel.getLastDistributorId();
        let newDistributorId = 'DistributorID-1';
        if (lastDistributorId) {
            const lastId = parseInt(lastDistributorId.replace('DistributorID-', ''), 10);
            newDistributorId = `DistributorID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const details = { ...req.body, distributorId: newDistributorId, createdBy };
        
        // Create the distributor
        const insertId = await distributorModel.createDistributor(details);

        return res.status(201).json(successResponse({ insertId }, "Distributor created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update distributor details
 */
export const updateDistributor = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const distributorModel = new DistributorModel(companyDb);
        const distributorId = req.params.distributorId;

        // Check if distributor exists
        const existingDistributor = await distributorModel.getDistributorById(distributorId);
        if (!existingDistributor) {
            return res.status(404).json(errorResponse("Distributor not found"));
        }

        const updatedBy = req.user.userId;
        
        // Update the distributor details
        const affectedRows = await distributorModel.updateDistributor(distributorId, { ...req.body, updatedBy });

        return res.status(200).json(successResponse({ affectedRows }, "Distributor updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a single distributor by ID
 */
// export const getDistributorById = async (req, res) => {
//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const distributorModel = new DistributorModel(companyDb);
//         const distributorId = req.params.distributorId;

//         const distributor = await distributorModel.getDistributorById(distributorId);
//         if (!distributor) {
//             return res.status(404).json(errorResponse("Distributor not found"));
//         }

//         return res.status(200).json(successResponse(distributor, "Distributor retrieved successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
// };
export const getDistributorById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const distributorModel = new DistributorModel(companyDb);
        const distributorId = req.params.distributorId;

        // Fetch distributor details
        const distributor = await distributorModel.getDistributorById(distributorId);
        if (!distributor) {
            return res.status(404).json(errorResponse("Distributor not found"));
        }

        // Fetch branches and suppliers for the distributor
        const branches = await distributorModel.getBranchesForDistributor(distributorId);
        const suppliers = await distributorModel.getSuppliersForDistributor(distributorId);

        // Combine all details into a single response
        const distributorDetails = {
            ...distributor,
            branches,
            suppliers,
        };

        return res.status(200).json(successResponse(distributorDetails, "Distributor retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all distributors with pagination
 */
export const getAllDistributors = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const distributorModel = new DistributorModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Fetch distributor details
        const { distributorDetails, totalRecords } = await distributorModel.getAllDistributorDetails(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(successResponse(
            { distributors: distributorDetails },
            "Distributors retrieved successfully",
            { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all distributors without pagination
 */
export const getAllDistributorsWithoutPagination = async (req, res) => {
    try {
        const companyCode = req.query.companyCode;
        if (!companyCode) {
            return res.status(400).json(errorResponse("Missing companyCode parameter"));
        }

        const companyDb = await getCompanyDatabase(companyCode);
        const distributorModel = new DistributorModel(companyDb);

        const distributors = await distributorModel.getAllDistributorsWithoutPagination();
        return res.status(200).json(successResponse(distributors, "Distributor list retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};
