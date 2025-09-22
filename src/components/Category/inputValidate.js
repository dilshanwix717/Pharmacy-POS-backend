import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateCategoryCreation = [
    //sanitizeInput(["branchName", "branchAddress", "branchContact1", "branchContact2", "branchManagerId"]),
    body("categoryName").isLength({ min: 3 }).withMessage("Category name must be at least 3 characters long"),
    body("parentCategoryIds").optional().isArray().withMessage("parentCategoryIds IDs must be an array"),
];

export const validateCategoryUpdate = [
    param("categoryId").isString().withMessage("Invalid Category ID 'CategoryID-1,...'"),
    body("categoryName").optional().isLength({ min: 3 }).withMessage("Category name must be at least 3 characters long"),
    body("parentCategoryIds").optional().isArray().withMessage("parentCategoryIds IDs must be an array"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];