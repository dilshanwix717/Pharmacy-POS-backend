import { body, param } from "express-validator";

export const validateDiscountCreation = [
    body("productId").notEmpty().withMessage("Product ID is required"),
    body("discountPercentage").optional().isNumeric().withMessage("Discount percentage must be a number"),
    body("startDate").optional().isDate().withMessage("Start date must be a valid date"),
    body("endDate").optional().isDate().withMessage("End date must be a valid date"),
];

export const validateDiscountUpdate = [
    param("discountId").notEmpty().withMessage("Discount ID is required"),
    body("productId").optional().notEmpty().withMessage("Product ID cannot be empty"),
    body("discountPercentage").optional().isNumeric().withMessage("Discount percentage must be a number"),
    body("startDate").optional().isDate().withMessage("Start date must be a valid date"),
    body("endDate").optional().isDate().withMessage("End date must be a valid date"),
];