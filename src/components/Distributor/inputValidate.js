import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateDistributorCreation = [
    body("distributorName").isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("distributorEmail").isEmail().withMessage("Invalid email format"),
    body("distributorContact1").isMobilePhone().withMessage("Invalid primary phone number"),
    body("distributorContact2").optional().isMobilePhone().withMessage("Invalid secondary phone number"),
    body("distributorAddress").isLength({ min: 3 }).withMessage("Company address must be at least 3 characters long"),
    body("branchIds").isArray().withMessage("Branch IDs must be an array"),
    body("supplierIds").isArray().withMessage("Supplier IDs must be an array"),
];

export const validateDistributorUpdate = [
    param("distributorId").isString().withMessage("Invalid Distributor ID"),
    body("distributorName").optional().isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("distributorEmail").optional().isEmail().withMessage("Invalid email format"),
    body("distributorContact1").optional().isMobilePhone().withMessage("Invalid primary phone number"),
    body("distributorContact2").optional().isMobilePhone().withMessage("Invalid secondary phone number"),
    body("distributorAddress").optional().isLength({ min: 3 }).withMessage("Company address must be at least 3 characters long"),
    body("branchIds").optional().isArray().withMessage("Branch IDs must be an array"),
    body("supplierIds").optional().isArray().withMessage("Supplier IDs must be an array"),

];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];