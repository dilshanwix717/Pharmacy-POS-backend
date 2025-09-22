import { getCompanyDatabase } from "../../config/database.js";
import BranchModel from "./branchModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";
//import { createFolder } from "../../services/googleDriveService.js";
import { createFolder } from "../../services/googleDriveConfig.js";

const { errorResponse, successResponse } = _default;

/**
 * Create a new branch
 */
export const createBranch = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const branchModel = new BranchModel(companyDb);

        // Get the last branchId
        const lastBranchId = await branchModel.getLastBranchId();
        let newBranchId = 'BranchID-1';
        if (lastBranchId) {
            const lastId = parseInt(lastBranchId.replace('BranchID-', ''), 10);
            newBranchId = `BranchID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const branchManagerId = req.body.branchManagerId || null;

        // Check userId in user_branch table, create record if not found
        if (branchManagerId) {
            await branchModel.checkUserBranch(branchManagerId, newBranchId);
        }

        // Create a Google Drive folder for the branch
        const folderId = await createFolder(newBranchId);

        const details = { ...req.body, branchId: newBranchId, createdBy, driveFolderId: folderId };

        // Create the branch
        const insertId = await branchModel.createBranch(details);

        return res.status(201).json(successResponse({ insertId }, "Branch created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update branch details
 */
export const updateBranch = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const branchModel = new BranchModel(companyDb);
        const branchId = req.params.branchId;

        // Check if branch exists
        const existingBranch = await branchModel.getBranchById(branchId);
        if (!existingBranch) {
            return res.status(404).json(errorResponse("Branch not found"));
        }

        const updatedBy = req.user.userId;
        const newBranchManagerId = req.body.branchManagerId || null;
        const currentBranchManagerId = existingBranch.branchManagerId;
        const currentDriveFolderId = existingBranch.driveFolderId;

        // If the branch doesn't have a Google Drive folder, create one
        if (!currentDriveFolderId) {
            const branchFolderId = await createFolder(branchId);
            req.body.driveFolderId = branchFolderId;
        }

        // Update the branch details
        const affectedRows = await branchModel.updateBranch(branchId, { ...req.body, updatedBy });

        // If branchManagerId is changed, update user_branch table
        if (newBranchManagerId && newBranchManagerId !== currentBranchManagerId) {
            // Remove previous manager from user_branch
            if (currentBranchManagerId) {
                await branchModel.removeUserBranch(currentBranchManagerId, branchId);
            }
            // Add the new manager to user_branch
            await branchModel.checkUserBranch(newBranchManagerId, branchId);
        }

        return res.status(200).json(successResponse({ affectedRows }, "Branch updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(`Brach updation error:${err.message}`)));
    }
};

/**
 * Get a single branch by ID
 */
export const getBranchById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const branchModel = new BranchModel(companyDb);
        const branchId = req.params.branchId;

        const branch = await branchModel.getBranchById(branchId);
        if (!branch) {
            return res.status(404).json(errorResponse("Branch not found"));
        }

        return res.status(200).json(successResponse(branch, "Branch retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all branches with pagination
 */
export const getAllBranches = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const branchModel = new BranchModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await branchModel.getAllBranches(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);
        return res.status(200).json(successResponse(
            { branches: rows }, 
            "Branches retrieved successfully",
            { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
            ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all branches without pagination
 */
export const getAllBranchesWithoutPagination = async (req, res) => {
    try {
        const companyCode = req.query.companyCode; // Get companyCode from query params
        if (!companyCode) {
            return res.status(400).json(errorResponse("Missing companyCode parameter"));
        }

        const companyDb = await getCompanyDatabase(companyCode); // Fetch database instance
        const branchModel = new BranchModel(companyDb);

        const branches = await branchModel.getAllBranchesWithoutPagination();
        return res.status(200).json(successResponse(branches, "Branch list retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};
