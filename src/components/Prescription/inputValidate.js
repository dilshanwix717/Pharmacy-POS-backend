// import { body, param } from "express-validator";
// import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

// export const validatePrescriptionCreation = [
//     //sanitizeInput(["branchName", "branchAddress", "branchContact1", "branchContact2", "branchManagerId"]),
//     body("branchName").isLength({ min: 3 }).withMessage("Branch name must be at least 3 characters long"),
//     body("branchEmail").isEmail().withMessage("Invalid email address"),
//     body("branchAddress").isLength({ min: 3 }).withMessage("Branch address must be at least 3 characters long"),
//     body("branchContact1").isMobilePhone().withMessage("Invalid primary phone number"),
//     body("branchContact2").optional().isMobilePhone().withMessage("Invalid secondary phone number"),
//     body("branchManagerId").isString().withMessage("Invalid branch manager ID"),
// ];

// export const validatePrescriptionUpdate = [
//     param("branchId").isString().withMessage("Invalid branch ID"),
//     body("branchName").optional().isLength({ min: 3 }).withMessage("Branch name must be at least 3 characters long"),
//     body("branchEmail").optional().isEmail().withMessage("Invalid email address"),
//     body("branchAddress").optional().isLength({ min: 3 }).withMessage("Branch address must be at least 3 characters long"),
//     body("branchContact1").optional().isMobilePhone().withMessage("Invalid primary phone number"),
//     body("branchContact2").optional().isMobilePhone().withMessage("Invalid secondary phone number"),
//     body("branchManagerId").optional().isString().withMessage("Invalid branch manager ID"),
// ];

// export const validatePagination = [
//     body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
//     body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
// ];