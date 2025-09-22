import { getCompanyDatabase } from '../../config/database.js';
import logger from '../../config/logger.js';
import GRNModel from './grnModel.js';
import _default from '../../utils/responseFormatter.js';
import { validationResult } from 'express-validator';

const { errorResponse, successResponse } = _default;

/**
 * Create a new GRN
 */
export const createGRN = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);
        const createdBy = req.user.userId;
        
        const { transactionDate, distributorId, branchId, payMethodId, totalCost, totalDiscounts, items = [] } = req.body;

        // Corrected property names
        const grnData = {
            transactionDate, 
            distributorId, 
            branchId,
            payMethodId,
            totalCost,
            totalDiscounts,
            createdBy,
            details: items, 
        };

        const grnId = await grnModel.createGRN(grnData);

        return res.status(201).json(successResponse({ grnId }, 'GRN created successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error creating GRN'));
    }
};


/**
 * Update an existing GRN
 */
export const updateGRN = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);
        const updatedBy = req.user.userId;
        const { transactionCode } = req.params;
        const { transactionDate, distributorId, branchId, payMethodId, totalCost, totalDiscounts, items = [] } = req.body;

        const grnData = {
            transactionDate, 
            distributorId, 
            branchId,
            payMethodId,
            totalCost,
            totalDiscounts,
            updatedBy,
            details: items,
        };

        await grnModel.updateGRN(transactionCode, grnData);

        return res.status(200).json(successResponse({ transactionCode }, 'GRN updated successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error updating GRN'));
    }
};

/**
 * Return GRN Items
 */
export const returnGRN = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);
        const returnedBy = req.user.userId;
        const { transactionCode, branchId, items = [] } = req.body;

        await grnModel.returnGRN(transactionCode, branchId, items, returnedBy);

        return res.status(200).json(successResponse({ transactionCode }, 'GRN items returned successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error returning GRN items'));
    }
};
/**
 * Update GRN Status and inventory Status
 */
export const updateGRNStatus = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), 'Validation errors'));
    }
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);
        const updatedBy = req.user.userId;
        const { transactionCode, branchId } = req.params;
        const { status } = req.body;

        await grnModel.updateGRNStatus(transactionCode, branchId, status, updatedBy);

        return res.status(200).json(successResponse({ transactionCode }, 'GRN status updated successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error updating GRN status'));
    }
};

/**
 * Get all GRNs
 */
export const getAllGRN = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Fetch headers with details
        const { headers, totalRecords } = await grnModel.getAllGRN(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(
            successResponse(
                { GRNDetails: headers },
                'GRNs retrieved successfully',
                { totalRecords, totalPages, currentPage: page, pageSize }
            )
        );
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error retrieving GRNs'));
    }
};

/**
 * Get a single GRN
 */
export const getGRN = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const grnModel = new GRNModel(companyDb);
        const { transactionCode, branchId } = req.params;

        const data = await grnModel.getGRN(transactionCode, branchId);
        if (!data) {
            return res.status(404).json(errorResponse([{ msg: 'GRN not found' }], 'Error retrieving GRN'));
        }

        return res.status(200).json(successResponse(data, 'GRN retrieved successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error retrieving GRN'));
    }
};
