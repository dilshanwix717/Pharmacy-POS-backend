// import express from "express";
// import { validateUOMCreation, validateUOMUpdate, validatePagination } from "./inputValidate";
// import { verifyToken } from "../../middlewares/authMiddleware";

// const router = express.Router();


// export default router;
import express from "express";
import {
    createUOM,
    updateUOM,
    getUOMById,
    getAllUOMs
} from "./uomController.js";
import { validateUOMCreation, validateUOMUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: UOM
 *   description: API for managing units of measurement
 */

/**
 * @swagger
 * /api/uom/create:
 *   post:
 *     summary: Create a new unit of measurement
 *     tags: [UOM]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - measurementType
 *               - unitName
 *               - description
 *             properties:
 *               measurementType:
 *                 type: string
 *                 example: "Weight"
 *               unitName:
 *                 type: string
 *                 example: "kg"
 *               description:
 *                 type: string
 *                 example: "Measurement for weight: kilogram"
 *     responses:
 *       201:
 *         description: Unit of measurement created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/create", verifyToken, validateUOMCreation, createUOM);

/**
 * @swagger
 * /api/uom/{unitId}:
 *   get:
 *     summary: Get unit of measurement by ID
 *     tags: [UOM]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: unitId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique unit ID
 *     responses:
 *       200:
 *         description: Unit of measurement retrieved successfully
 *       404:
 *         description: Unit of measurement not found
 *       500:
 *         description: Server error
 */
router.get("/:unitId", verifyToken, getUOMById);

/**
 * @swagger
 * /api/uom:
 *   get:
 *     summary: Get all units of measurement with pagination
 *     tags: [UOM]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number (default is 1)
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *         description: Number of records per page (default is 10)
 *     responses:
 *       200:
 *         description: List of units retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllUOMs);

/**
 * @swagger
 * /api/uom/{unitId}:
 *   put:
 *     summary: Update unit of measurement details
 *     tags: [UOM]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: unitId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique unit ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               measurementType:
 *                 type: string
 *               unitName:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Unit of measurement updated successfully
 *       404:
 *         description: Unit of measurement not found
 *       500:
 *         description: Server error
 */
router.put("/:unitId", verifyToken, validateUOMUpdate, updateUOM);

export default router;