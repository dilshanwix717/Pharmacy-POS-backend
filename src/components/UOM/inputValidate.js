import { body, param } from "express-validator";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";

// Valid measurement types
const validMeasurements = ["Length", "Area", "Volume", "Weight", "Quantity", "Time"];

// Valid unit names based on measurement type
const validUnits = {
    Length: ["mm", "cm", "m", "km", "in", "ft", "yd"],
    Area: ["mm²", "cm²", "m²", "km²", "in²", "ft²", "yd²", "ha", "acre"], // Proper squared symbols
    Volume: ["mL", "L", "kL", "mm³", "cm³", "m³", "km³", "in³", "ft³", "yd³"], // Cubic symbols
    Weight: ["mg", "g", "kg", "t", "oz", "lb"],
    Quantity: ["pcs", "doz", "pack", "box", "pack", "set", "pair", "bundle", "carton", "container", "case", "strip", "card"],
    Time: ["s", "min", "h", "day", "week", "month", "year"],  // Standard time symbols
};


// Validation for creating a UOM
export const validateUOMCreation = [
    sanitizeInput(["measurementType", "unitName", "description"]),
    body("measurementType")
        .isString()
        .custom((value) => validMeasurements.includes(value))
        .withMessage(`Invalid measurement type. Must be one of: ${validMeasurements.join(", ")}`),
    body("unitName")
        .isString()
        .custom((value, { req }) => {
            if (!validUnits[req.body.measurementType]) return false; // Ensure measurementType is valid
            return validUnits[req.body.measurementType].includes(value);
        })
        .withMessage("Invalid unit name for the selected measurement type"),
    body("description")
        .isLength({ min: 3 })
        .withMessage("Description must be at least 3 characters long"),
];

// Validation for updating a UOM
export const validateUOMUpdate = [
    param("unitId")
        .isString()
        .withMessage("Invalid unitId"),
    sanitizeInput(["measurementType", "unitName", "description"]),
    body("measurementType")
        .isString()
        .custom((value) => validMeasurements.includes(value))
        .withMessage(`Invalid measurement type. Must be one of: ${validMeasurements.join(", ")}`),
    body("unitName")
        .isString()
        .custom((value, { req }) => {
            if (!validUnits[req.body.measurementType]) return false; // Ensure measurementType is valid
            return validUnits[req.body.measurementType].includes(value);
        })
        .withMessage("Invalid unit name for the selected measurement type"),
    body("description")
        .isLength({ min: 3 })
        .withMessage("Description must be at least 3 characters long"),
];

// Validation for pagination
export const validatePagination = [
    body("page").optional().isInt({ min: 1 }).withMessage("Invalid page number. Must be a positive integer"),
    body("pageSize").optional().isInt({ min: 1 }).withMessage("Invalid page size. Must be a positive integer"),
];