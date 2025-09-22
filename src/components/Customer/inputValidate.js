import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateCustomerCreation = [
    //sanitizeInput(["customerName", "customerContact", "customerEmail", "customerAddress"]),
    body("customerName").isLength({ min: 3 }).withMessage("Customer name must be at least 3 characters long"),
    body("customerContact").isMobilePhone().withMessage("Invalid phone number"),
    body("customerEmail").isEmail().withMessage("Invalid email address"),
    body("customerAddress").isLength({ min: 3 }).withMessage("Customer address must be at least 3 characters long"),
];

export const validateCustomerUpdate = [
    param("customerId").isString().withMessage("Invalid customer ID"),
    body("customerName").optional().isLength({ min: 3 }).withMessage("Customer name must be at least 3 characters long"),
    body("customerContact").optional().isMobilePhone().withMessage("Invalid phone number"),
    body("customerEmail").optional().isEmail().withMessage("Invalid email address"),
    body("customerAddress").optional().isLength({ min: 3 }).withMessage("Customer address must be at least 3 characters long"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];