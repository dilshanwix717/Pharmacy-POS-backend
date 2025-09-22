import { body, param } from "express-validator";

export const validateCreateDailyBalance = [
    body("startAmount").isNumeric().withMessage("Start amount must be a number"),
    body("date").isDate().withMessage("Date must be in YYYY-MM-DD format"),
    body("remarks").optional().isString().withMessage("Remarks must be a string"),
];

export const validateUpdateDailyBalance = [
    body("closeAmount").isNumeric().withMessage("Close amount must be a number"),
    body("date").isDate().withMessage("Date must be in YYYY-MM-DD format"),
    body("remarks").optional().isString().withMessage("Remarks must be a string"),
];

export const validateGetDailyBalanceByDate = [
    param("date").isDate().withMessage("Date must be in YYYY-MM-DD format"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];