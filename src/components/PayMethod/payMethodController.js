import { getCompanyDatabase } from "../../config/database.js";
import PayMethodModel from "./payMethodModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new payMethod
 */
export const createPayMethod = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const payMethodModel = new PayMethodModel(companyDb);

        // Get the last payMethodId
        const lastPayMethodId = await payMethodModel.getLastPayMethodId();
        let newPayMethodId = 'PayMethodID-1';
        if (lastPayMethodId) {
            const lastId = parseInt(lastPayMethodId.replace('PayMethodID-', ''), 10);
            newPayMethodId = `PayMethodID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const details = { ...req.body, payMethodId: newPayMethodId, createdBy };

        // Create the payMethod
        const insertId = await payMethodModel.createPayMethod(details);

        return res.status(201).json(successResponse({ insertId }, "PayMethod created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all payMethods
 */
export const getAllPayMethods = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const payMethodModel = new PayMethodModel(companyDb);

        const payMethods = await payMethodModel.getPayMethods();
        return res.status(200).json(successResponse(payMethods, "PayMethods fetched successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a single payMethod
 */

export const getPayMethod = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const payMethodModel = new PayMethodModel(companyDb);

        const payMethod = await payMethodModel.getPayMethodById(req.params.payMethodId);
        return res.status(200).json(successResponse(payMethod, "PayMethod fetched successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update a payMethod
 */

export const updatePayMethod = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const payMethodModel = new PayMethodModel(companyDb);
        const updatedBy = req.user.userId;
        const details = { ...req.body, payMethodId: req.params.payMethodId, updatedBy };
        const updated = await payMethodModel.updatePayMethod(details);
        return res.status(200).json(successResponse(updated, "PayMethod updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};