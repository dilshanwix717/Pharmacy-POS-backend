import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateCompanyCreation = [
    sanitizeInput(["companyName", "companyCode", "companyPhone1", "companyPhone2", "companyEmail", "companyAddress", "companyOwner"]),
    //body("companyId").isUUID().withMessage("Invalid company ID"),
    body("companyName").isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("companyCode").isAlphanumeric().withMessage("Company code must be alphanumeric"),
    body("companyEmail").isEmail().withMessage("Invalid email format"),
    body("companyPhone1").isMobilePhone().withMessage("Invalid primary phone number"),
    body("companyPhone2").optional().isMobilePhone().withMessage("Invalid secondary phone number"),
    body("companyWeb").optional().isURL().withMessage("Invalid website URL"),
    body("companyAddress").isLength({ min: 3 }).withMessage("Company address must be at least 3 characters long"),
    body("companyOwner").isLength({ min: 3 }).withMessage("Company owner name must be at least 3 characters long"),
];

export const validateCompanyUpdate = [
    param("companyCode").isAlphanumeric().withMessage("Invalid company code"),
    body("companyName").optional().isLength({ min: 3 }).withMessage("Company name must be at least 3 characters long"),
    body("companyEmail").optional().isEmail().withMessage("Invalid email format"),
    body("companyPhone1").optional().isMobilePhone().withMessage("Invalid phone number"),
    body("companyPhone2").optional().isMobilePhone().withMessage("Invalid phone number"),
    body("companyWeb").optional().isURL().withMessage("Invalid website URL"),
    body("companyAddress").optional().isLength({ min: 3 }).withMessage("Company address must be at least 3 characters long"),
    body("companyOwner").optional().isLength({ min: 3 }).withMessage("Company owner name must be at least 3 characters long"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];
