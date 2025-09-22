import { getCompanyDatabase } from "../../config/database.js";
import ProductDiscountModel from "./discountModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new product discount
 */
export const createNewProductDiscount = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productDiscountModel = new ProductDiscountModel(companyDb);

        // check if discount is available for the productId
        const discountAvailability = await productDiscountModel.checkProductDiscountAvailability(req.body.productId);
        if (discountAvailability === 0) {
            return res.status(400).json(errorResponse(new Error("Discounts not available for the product")));
        }
        // Get the last discountId
        const lastDiscountId = await productDiscountModel.getLastDiscountId();
        let newDiscountId = 'DiscountID-1';
        if (lastDiscountId) {
            const lastId = parseInt(lastDiscountId.replace('DiscountID-', ''), 10);
            newDiscountId = `DiscountID-${lastId + 1}`;
        }

        // Check if the discount is available for the productId
        const discountAvailable = await productDiscountModel.checkDiscountAvailability(req.body.productId);
        const createdBy = req.user.userId;
        const details = { ...req.body, discountId: newDiscountId, discountAvailable, createdBy };

        // Create the product discount
        const insertId = await productDiscountModel.createProductDiscount(details);

        return res.status(201).json(successResponse({ insertId }, "Product discount created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update a product discount
 */
export const updateProductDiscount = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productDiscountModel = new ProductDiscountModel(companyDb);

        const updatedBy = req.user.userId;
        const details = { ...req.body, updatedBy };

        // Update the product discount
        const affectedRows = await productDiscountModel.updateProductDiscount(req.params.discountId, details);

        if (affectedRows > 0) {
            return res.status(200).json(successResponse({}, "Product discount updated successfully"));
        } else {
            return res.status(404).json(errorResponse(new Error("Product discount not found")));
        }
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all product discounts
 */
export const getAllProductDiscounts = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productDiscountModel = new ProductDiscountModel(companyDb);

        const discounts = await productDiscountModel.getAllProductDiscounts();

        return res.status(200).json(successResponse({ discounts }, "Product discounts retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get product discount by ID
 */
export const getProductDiscountById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productDiscountModel = new ProductDiscountModel(companyDb);

        const discount = await productDiscountModel.getProductDiscountById(req.params.productId);

        if (discount) {
            return res.status(200).json(successResponse({ discount }, "Product discount retrieved successfully"));
        } else {
            return res.status(404).json(errorResponse(new Error("Product discount not found")));
        }
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};