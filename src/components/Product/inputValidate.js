import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateProductCreation = [
    body("pluCode").isLength({ min: 3 }).withMessage("PLU code must be at least 3 characters long"),
    body("genericName").isLength({ min: 3 }).withMessage("Generic name must be at least 3 characters long"),
    body("productName").isLength({ min: 3 }).withMessage("Product name must be at least 3 characters long"),
    body("categoryId").isString().withMessage("Invalid category ID"),
    body("productQty").isInt({ min: 0 }).withMessage("Product quantity must be a positive integer"),
    body("unitId").isString().withMessage("Invalid unit ID"),
    body("minStock").isInt({ min: 100 }).withMessage("Minimum stock must be a positive integer"),
    body("discounts").isBoolean().withMessage("Discounts must be a boolean value"),
    body("branchIds").isArray().withMessage("Branch IDs must be an array"),
    body("distributorIds").isArray().withMessage("Distributor IDs must be an array"),
];

export const validateProductUpdate = [
    param("productId").isString().withMessage("Invalid Product ID"),
    body("pluCode").optional().isLength({ min: 3 }).withMessage("PLU code must be at least 3 characters long"),
    body("genericName").optional().isLength({ min: 3 }).withMessage("Generic name must be at least 3 characters long"),
    body("productName").optional().isLength({ min: 3 }).withMessage("Product name must be at least 3 characters long"),
    body("categoryId").optional().isString().withMessage("Invalid category ID"),
    body("productQty").optional().isInt({ min: 0 }).withMessage("Product quantity must be a positive integer"),
    body("unitId").optional().isString().withMessage("Invalid unit ID"),
    body("minStock").optional().isInt({ min: 100 }).withMessage("Minimum stock must be a positive integer"),
    body("discounts").optional().isBoolean().withMessage("Discounts must be a boolean value"),
    body("branchIds").optional().isArray().withMessage("Branch IDs must be an array"),
    body("distributorIds").optional().isArray().withMessage("Distributor IDs must be an array"),

];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];