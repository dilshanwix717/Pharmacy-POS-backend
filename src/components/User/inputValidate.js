import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateUserCreation = [
    //sanitizeInput(["firstName", "lastName", "email", "password"]),
    //body("companyCode").isString().withMessage("Invalid company code"),
    body("roleId").isLength({ min: 3 }).withMessage("First name must be at least 3 characters long"),
    body("roleName").isLength({ min: 3 }).withMessage("Last name must be at least 3 characters long"),
    body("username").isLength({ min: 3 }).withMessage("Username must be at least 3 characters long"), 
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    body("email").isEmail().withMessage("Invalid email address"),
    body("age").isInt({ min: 1 }).withMessage("Age must be a positive integer"),
    body("gender").isIn(["male", "female"]).withMessage("Gender must be 'male' or 'female'"),
    body("birthDate").isDate().withMessage("Invalid date format"),
];

export const validateUserUpdate = [
    //sanitizeInput(["firstName", "lastName", "email", "password"]),
    param("userId").isString().withMessage("Invalid user ID"),
    body("roleId").optional().isString().withMessage("roleId must be a string"),
    body("roleName").optional().isString().withMessage("Role name must be a string"),
    body("username").optional().isLength({ min: 3 }).withMessage("Username must be at least 3 characters long"), 
    body("email").optional().isEmail().withMessage("Invalid email address"),
    body("age").optional().isInt({ min: 1 }).withMessage("Age must be a positive integer"),
    body("gender").isIn(["male", "female", "other"]).withMessage("Gender must be 'male', 'female' or 'other'"),
    body("birthDate").optional().isDate().withMessage("Invalid date format"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];