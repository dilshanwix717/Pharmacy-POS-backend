import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateSupplierCreation = [
    body("supplierName").isLength({ min: 3 }).withMessage("Supplier name must be at least 3 characters long"),
];

export const validateSupplierUpdate = [
    param("supplierId").isString().withMessage("Invalid Supplier ID"),
    body("supplierName").optional().isLength({ min: 3 }).withMessage("Supplier name must be at least 3 characters long"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];