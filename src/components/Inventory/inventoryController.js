import { getCompanyDatabase } from '../../config/database.js';
import logger from '../../config/logger.js';
import Inventory from './inventoryModel.js';
import _default from '../../utils/responseFormatter.js';
import { validationResult } from 'express-validator';

const { errorResponse, successResponse } = _default;

/**
 * Get all inventory details
 */
export const getInventoryDetailsAllBranch = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const inventory = new Inventory(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await inventory.getInventoryDetailsAllBranch(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);
        return res.status(200).json(successResponse(
            {inventoryDetails: rows}, 
            'Inventory details retrieved successfully',
            { totalRecords, totalPages, currentPage: page, pageSize }
        ));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error fetching inventory details'));
    }
};

/**
 * Get inventory details by branch
 */
export const getInventoryDetailsByBranch = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const inventory = new Inventory(companyDb);
        const branchId = req.params.branchId;
        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await inventory.getInventoryDetailsByBranch(branchId, page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);
        return res.status(200).json(successResponse(
            {BranchInventoryDetails: rows}, 
            'Inventory details retrieved successfully',
            { totalRecords, totalPages, currentPage: page, pageSize }
        ));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error fetching inventory details'));
    }
};

/**
 * Get inventory details by Id
 */
export const getInventoryDetailsById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const inventory = new Inventory(companyDb);
        const Id = req.params.Id;
        const inventoryDetails = await inventory.getInventoryDetailsById(Id);
        return res.status(200).json(successResponse(inventoryDetails, 'Inventory details retrieved successfully'));
    } catch (err) {
        logger.error(err.message);
        return res.status(400).json(errorResponse([{ msg: err.message }], 'Error fetching inventory details'));
    }
};