// import { getCompanyDatabase } from "../../config/database";
// import DailyBalanceModel from "./DailyBalanceModel";
// import _default from "../../utils/responseFormatter";
// import { validationResult } from "express-validator";

// const { errorResponse, successResponse } = _default;

// /**
//  * Create a new daily balance record.
//  */
// export const createDailyBalance = async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//         return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
//     }

//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const dailyBalanceModel = new DailyBalanceModel(companyDb);

//         const createdBy = req.user.userId;
//         const branchId = req.user.branchId;
//         const startAmount = req.body.startAmount;
//         const date = req.body.date;
//         const remarks = req.body.remarks || null;

//         const details = { branchId, startAmount, date, remarks, createdBy };

//         // Create the daily balance record
//         const insertId = await dailyBalanceModel.createDailyBalance(details);

//         return res.status(201).json(successResponse({ insertId }, "Daily balance record created successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
// };
import { getCompanyDatabase } from "../../config/database.js";
import DailyBalanceModel from "./DailyBalanceModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new daily balance record.
 */
export const createDailyBalance = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const dailyBalanceModel = new DailyBalanceModel(companyDb);

        const createdBy = req.user.userId;
        const branchId = req.user.branchId;
        const startAmount = req.body.startAmount;
        const date = req.body.date;
        const remarks = req.body.remarks || null;

        const details = { branchId, startAmount, date, remarks, createdBy };

        // Create the daily balance record
        const insertId = await dailyBalanceModel.createDailyBalance(details);

        return res.status(201).json(successResponse({ insertId }, "Daily balance record created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update an existing daily balance record.
 */
export const updateDailyBalance = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const dailyBalanceModel = new DailyBalanceModel(companyDb);

        const updatedBy = req.user.userId;
        const branchId = req.user.branchId;
        const closeAmount = req.body.closeAmount;
        const date = req.body.date;
        const remarks = req.body.remarks || null;

        const details = { branchId, closeAmount, date, remarks, updatedBy };

        // Update the daily balance record
        await dailyBalanceModel.updateDailyBalance(details);

        return res.status(200).json(successResponse(null, "Daily balance record updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all daily balance records.
 */
export const getAllDailyBalances = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const dailyBalanceModel = new DailyBalanceModel(companyDb);

        // Get all daily balance records
        const records = await dailyBalanceModel.getAll();

        return res.status(200).json(successResponse(records, "Daily balance records retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a daily balance record by date and branch.
 */
export const getDailyBalanceByDate = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const dailyBalanceModel = new DailyBalanceModel(companyDb);

        const branchId = req.user.branchId;
        const date = req.params.date;

        // Get the daily balance record
        const record = await dailyBalanceModel.getDailyBalanceByDate(branchId, date);

        return res.status(200).json(successResponse(record, "Daily balance record retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};