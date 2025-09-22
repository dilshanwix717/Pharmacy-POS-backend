import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

export const validateGRNCreation = [
    body("transactionDate").isDate().withMessage("Invalid transaction date"),
    body("distributorId").isString().withMessage("Invalid distributor ID"),
    body("branchId").isString().withMessage("Invalid branch ID"),
    body("payMethodId").isString().withMessage("Invalid pay method ID"),
    body("totalCost").isNumeric().withMessage("Invalid total cost"),
    body("totalDiscounts").isNumeric().withMessage("Invalid total discounts"),
    body("items").isArray().withMessage("Items must be an array"),
    body("items.*.productId").isString().withMessage("Invalid product ID"),
    body("items.*.productQty").isNumeric().withMessage("Invalid product quantity"),
    body("items.*.unitCost").isNumeric().withMessage("Invalid unit cost"),
    // body("items.*.unitId").isString().withMessage("Invalid unit ID"),
    body("items.*.productFreeQty").optional().isNumeric().withMessage("Invalid product free quantity"),
    body("items.*.expireDate").isDate().withMessage("Invalid expire date"),
    body("items.*.batchNumber").isString().withMessage("Invalid batch number"),
    body("items.*.discountPercentage").optional().isNumeric().withMessage("Invalid discount percentage"),
    body("items.*.discountFixedAmount").optional().isDecimal().withMessage("Invalid discount amount"),
    body("items.*.specialDiscount").optional().isDecimal().withMessage("Invalid special discount amount"),
    body("items.*.otherExpenses").optional().isDecimal().withMessage("Invalid other expenses amount"),
];

export const validateGRNUpdate = [
    param("transactionCode").isString().withMessage("Invalid GRNID ID 'GRNID-1,...'"),
    body("transactionDate").optional().isDate().withMessage("Invalid transaction date"),
    body("branchId").isString().withMessage("Invalid branch ID"),
    body("payMethodId").optional().isString().withMessage("Invalid pay method ID"),
    body("totalCost").optional().isNumeric().withMessage("Invalid total cost"),
    body("totalDiscounts").optional().isNumeric().withMessage("Invalid total discounts"),
    body("items").isArray().withMessage("Items must be an array"),
    body("items.*.productId").isString().withMessage("Invalid product ID"),
    body("items.*.productQty").isNumeric().withMessage("Invalid product quantity"),
    body("items.*.unitCost").isNumeric().withMessage("Invalid unit cost"),
    // body("items.*.unitId").isString().withMessage("Invalid unit ID"),
    body("items.*.productFreeQty").optional().optional().isNumeric().withMessage("Invalid product free quantity"),
    body("items.*.expireDate").isDate().withMessage("Invalid expire date"),
    body("items.*.batchNumber").isString().withMessage("Invalid batch number"),
    body("items.*.discountPercentage").optional().isNumeric().withMessage("Invalid discount percentage"),
    body("items.*.discountFixedAmount").optional().isDecimal().withMessage("Invalid discount amount"),
    body("items.*.specialDiscount").optional().isDecimal().withMessage("Invalid special discount amount"),
    body("items.*.otherExpenses").optional().isDecimal().withMessage("Invalid other expenses amount"),
];

export const validateGRNStatus = [
    body("status").isString().withMessage("Invalid status"),
];
export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("Page size must be between 1 and 100"),
];