import { getCompanyDatabase } from "../../config/database.js";
import UOMModel from "./uomModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new unit of measurement
 */
export const createUOM = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.user.companyCode);
        const uomModel = new UOMModel(companyDb);

        // Get the last unitId
        const lastUOMId = await uomModel.getLastUOMId();
        let newUOMId = 'UnitID-1';
        if (lastUOMId) {
            const lastId = parseInt(lastUOMId.replace('UnitID-', ''), 10);
            newUOMId = `UnitID-${lastId + 1}`;
        }
        const createdBy = req.user.userId;
        const details = { ...req.body, unitId: newUOMId, createdBy };

        // Create the unit of measurement
        const insertId = await uomModel.createUOM(details);

        return res.status(201).json(successResponse({ insertId }, "Unit of measurement created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update a unit of measurement
 */
export const updateUOM = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.user.companyCode);
        const uomModel = new UOMModel(companyDb);

        const { unitId } = req.params;
        const updatedBy = req.user.userId;
        const details = { ...req.body, updatedBy };

        // Update the unit of measurement
        const affectedRows = await uomModel.updateUOM(unitId, details);

        if (affectedRows > 0) {
            return res.status(200).json(successResponse(null, "Unit of measurement updated successfully"));
        }
        return res.status(404).json(errorResponse(null, "Unit of measurement not found"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a unit of measurement by unitId
 */
export const getUOMById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.user.companyCode);
        const uomModel = new UOMModel(companyDb);

        const { unitId } = req.params;

        // Get the unit of measurement
        const uom = await uomModel.getUOMById(unitId);

        if (uom) {
            return res.status(200).json(successResponse(uom, "Unit of measurement retrieved successfully"));
        }
        return res.status(404).json(errorResponse(null, "Unit of measurement not found"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all unit of measurements with pagination
 */
export const getAllUOMs = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.user.companyCode);
        const uomModel = new UOMModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Get all unit of measurements
        const { totalRecords, rows } = await uomModel.getAllUOMs(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(successResponse(
            { totalRecords, rows }, 
            "List of unit of measurements retrieved successfully",
            { totalRecords, totalPages, currentPage: page, pageSize }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};