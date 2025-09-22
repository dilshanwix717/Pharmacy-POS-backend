import { getCompanyDatabase } from "../../config/database.js";
import SupplierModel from "./supplierModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new supplier
 */
export const createSupplier = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const supplierModel = new SupplierModel(companyDb);
        
        // Get the last supplierId
        const lastSupplierId = await supplierModel.getLastSupplierId();
        let newSupplierId = 'SupplierID-1';
        if (lastSupplierId) {
            const lastId = parseInt(lastSupplierId.replace('SupplierID-', ''), 10);
            newSupplierId = `SupplierID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const details = { ...req.body, supplierId: newSupplierId, createdBy };
        
        // Create the supplier
        const insertId = await supplierModel.createSupplier(details);

        return res.status(201).json(successResponse({ insertId }, "Supplier created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update supplier details
 */
export const updateSupplier = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const supplierModel = new SupplierModel(companyDb);
        const supplierId = req.params.supplierId;

        // Check if supplier exists
        const existingSupplier = await supplierModel.getSupplierById(supplierId);
        if (!existingSupplier) {
            return res.status(404).json(errorResponse("Supplier not found"));
        }
        
        const updatedBy = req.user.userId;
        const details = { ...req.body, supplierId, updatedBy };
        const affectedRows = await supplierModel.updateSupplier(details);

        return res.status(200).json(successResponse({ affectedRows }, "Supplier updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all suppliers with pagination
 */
export const getAllSuppliers = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const supplierModel = new SupplierModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await supplierModel.getAllSuppliersWithPagination(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);
        //const suppliers = await supplierModel.getAllSuppliersWithPagination(page, pageSize);
        return res.status(200).json(successResponse(
            {suppliers: rows }, 
            "Suppliers fetched successfully",
            { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a single supplier by ID
 */
export const getSupplierById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const supplierModel = new SupplierModel(companyDb);
        const supplierId = req.params.supplierId;

        const supplier = await supplierModel.getSupplierById(supplierId);
        if (!supplier) {
            return res.status(404).json(errorResponse("Supplier not found"));
        }

        return res.status(200).json(successResponse(supplier, "Supplier fetched successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get the supplier list
 */
export const getSupplierList = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const supplierModel = new SupplierModel(companyDb);
        const suppliers = await supplierModel.getAllSuppliers();
        return res.status(200).json(successResponse(suppliers, "Suppliers fetched successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};