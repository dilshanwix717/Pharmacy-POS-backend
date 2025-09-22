import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validatePayMethodCreation = [
    body("paymentMethod").isLength({ min: 3 }).withMessage("Payment method must be at least 3 characters long"),
    body("branchIds").isArray().withMessage("Branch IDs must be an array"),
    body("additionalPayPercentage").optional().isFloat().withMessage("Invalid additional pay percentage"),
    body("additionalPayFixedAmount").optional().isFloat().withMessage("Invalid additional pay fixed amount"),
    body("discountPercentage").optional().isFloat().withMessage("Invalid discount percentage"),
    body("discountFixedAmount").optional().isFloat().withMessage("Invalid discount fixed amount"),
];

export const validatePayMethodUpdate = [
    param("payMethodId").isString().withMessage("Invalid PayMethod ID"),
    body("paymentMethod").optional().isLength({ min: 3 }).withMessage("Payment method must be at least 3 characters long"),
    body("branchIds").optional().isArray().withMessage("Branch IDs must be an array"),
    body("additionalPayPercentage").optional().isFloat().withMessage("Invalid additional pay percentage"),
    body("additionalPayFixedAmount").optional().isFloat().withMessage("Invalid additional pay fixed amount"),
    body("discountPercentage").optional().isFloat().withMessage("Invalid discount percentage"),
    body("discountFixedAmount").optional().isFloat().withMessage("Invalid discount fixed amount"),
];

export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];