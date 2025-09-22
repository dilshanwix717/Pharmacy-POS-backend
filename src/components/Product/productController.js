import { getCompanyDatabase } from "../../config/database.js";
import ProductModel from "./productModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new product
 */
export const createProduct = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productModel = new ProductModel(companyDb);

        // chech if the product already exist for the same PLU code
        const { pluCode } = req.body;
        const existingProduct = await productModel.checkProductExists(pluCode);
        if (existingProduct) {
            return res.status(400).json(errorResponse("Product already exists with the same PLU code"));
        }
        // Get the last productId
        const lastProductId = await productModel.getLastProductId();
        let newProductId = 'ProductID-1';
        if (lastProductId) {
            const lastId = parseInt(lastProductId.replace('ProductID-', ''), 10);
            newProductId = `ProductID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const details = { ...req.body, productId: newProductId, createdBy };

        // Create the product
        const insertId = await productModel.createProduct(details);

        return res.status(201).json(successResponse({ insertId }, "Product created successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update product details
 */
export const updateProduct = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productModel = new ProductModel(companyDb);
        const productId = req.params.productId;

        // Check if product exists
        const existingProduct = await productModel.getProductById(productId);
        if (!existingProduct) {
            return res.status(404).json(errorResponse("Product not found"));
        }

        const updatedBy = req.user.userId;
        
        // Update product details
        const affectedRows = await productModel.updateProduct(productId, { ...req.body, updatedBy });

        return res.status(200).json(successResponse({ affectedRows }, "Product updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a single product by ID
 */
export const getProductById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productModel = new ProductModel(companyDb);
        const productId = req.params.productId;

        const product = await productModel.getProductById(productId);
        if (!product) {
            return res.status(404).json(errorResponse("Product not found"));
        }

        return res.status(200).json(successResponse(product, "Product retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all products with pagination
 */
export const getAllProducts = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const productModel = new ProductModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        const { rows, totalRecords } = await productModel.getAllProducts(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);
        return res.status(200).json(successResponse(
            { products: rows }, 
            "Products retrieved successfully",
            { totalRecords, totalPages, currentPage: page, pageSize }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};