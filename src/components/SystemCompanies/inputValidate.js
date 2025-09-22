import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateSysCompanyCreation = [
    body("companyName").isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("db_name").isLength({ min: 3 }).withMessage("Database name must be at least 3 characters long"),
    body("db_host").isLength({ min: 3 }).withMessage("Database host must be at least 3 characters long"),
    body("db_user").isLength({ min: 3 }).withMessage("Database user must be at least 3 characters long"),
    body("db_password").isLength({ min: 3 }).withMessage("Database password must be at least 3 characters long"),
    //body("companyCode").isAlphanumeric().withMessage("Company code must be alphanumeric"),
];

export const validateSysCompanyUpdate = [
    param("companyId").isString().withMessage("Invalid company ID"),
    body("companyName").optional().isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("db_name").optional().isLength({ min: 3 }).withMessage("Database name must be at least 3 characters long"),
    body("db_host").optional().isLength({ min: 3 }).withMessage("Database host must be at least 3 characters long"),
    body("db_user").optional().isLength({ min: 3 }).withMessage("Database user must be at least 3 characters long"),
    body("db_password").optional().isLength({ min: 3 }).withMessage("Database password must be at least 3 characters long"),
    //body("companyCode").optional().isAlphanumeric().withMessage("Company code must be alphanumeric"),
];

export const validateSysCompanyPagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];