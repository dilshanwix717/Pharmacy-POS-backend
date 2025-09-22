import { getCompanyDatabase } from "../../config/database.js";
import CompanyModel from "./companyModel.js";
import _default from "../../utils/responseFormatter.js";
import { validateCompanyCreation, validateCompanyUpdate, validatePagination } from "./inputValidate.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new company
 */
export const createCompany = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.body.companyCode);
        const companyModel = new CompanyModel(companyDb);
        
        // Try to create a company
        const insertId = await companyModel.createCompany(req.body);
        
        return res.status(201).json(successResponse({ insertId }, "Company created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message))); // Return 400 instead of 500
    }
};

/**
 * Get company by company code
 */
export const getCompanyByCode = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const companyModel = new CompanyModel(companyDb);
        const company = await companyModel.getCompanyByCode(req.params.companyCode);
        if (!company) {
            return res.status(404).json(errorResponse(new Error("Company not found")));
        }
        return res.status(200).json(successResponse(company, "Company retrieved successfully"));
    } catch (err) {
        return res.status(500).json(errorResponse(new Error("Error retrieving company")));
    }
};

/**
 * Get all companies with pagination
 */
export const getAllCompanies = async (req, res) => {
    let companyDb;
    try {
        //const { page = 1, pageSize = 10 } = req.query;
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        companyDb = await getCompanyDatabase(req.companyCode);
        //console.log("Connected to company DB:", req.companyCode);
        const companyModel = new CompanyModel(companyDb);
        const { rows: companies, total } = await companyModel.getAllCompanies(page, pageSize);
        //console.log("Companies data:", companies);
        //console.log("Total count:", total);
        
        const totalPages = Math.ceil(total / pageSize);
        
        return res.status(200).json(successResponse(
            { companies }, 
            "Companies retrieved successfully", 
            { pagination: { total, totalPages, currentPage: page, pageSize } }
        ));
    } catch (err) {
        return res.status(500).json(errorResponse(new Error("Error retrieving companies")));
    }
};

/**
 * Update company details
 */
export const updateCompany = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const companyModel = new CompanyModel(companyDb);
        const affectedRows = await companyModel.updateCompany(req.params.companyCode, req.body);
        if (!affectedRows) {
            return res.status(404).json(errorResponse(new Error("Company not found or no changes made")));
        }
        return res.status(200).json(successResponse(null, "Company updated successfully"));
    } catch (err) {
        return res.status(500).json(errorResponse(new Error("Error updating company")));
    }
};