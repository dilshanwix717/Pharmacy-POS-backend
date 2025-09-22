import express from "express";
import {
    createDistributor,
    getDistributorById,
    getAllDistributors,
    updateDistributor,
} from "./distributorController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateDistributorCreation, validateDistributorUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Distributor
 *   description: API for managing distributors
 */

/**
 * @swagger
 * /api/distributor/create-new:
 *   post:
 *     summary: Create a new distributor
 *     tags: [Distributor]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - distributorName
 *               - distributorContact1
 *               - distributorEmail
 *               - distributorAddress
 *               - branchIds
 *               - supplierIds
 *             properties:
 *               distributorName:
 *                 type: string
 *                 minLength: 3
 *                 example: "ABC Distributors"
 *               distributorContact1:
 *                 type: string
 *                 example: "+94771234567"
 *               distributorContact2:
 *                 type: string
 *                 example: "+94776543210"
 *               distributorEmail:
 *                 type: string
 *                 format: email
 *                 example: "abc@distributors.com"
 *               distributorAddress:
 *                 type: string
 *                 minLength: 3
 *                 example: "No. 456, Main Street, City"
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-2"]
 *               supplierIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["SupplierID-1", "SupplierID-2"]
 *     responses:
 *       201:
 *         description: Distributor created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken, // Ensures only authenticated users can create distributors
    validateDistributorCreation,
    createDistributor
);

/**
 * @swagger
 * /api/distributor/{distributorId}:
 *   get:
 *     summary: Get distributor details by distributor ID
 *     tags: [Distributor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: distributorId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique distributor ID
 *     responses:
 *       200:
 *         description: Distributor retrieved successfully
 *       404:
 *         description: Distributor not found
 *       500:
 *         description: Server error
 */
router.get("/:distributorId", verifyToken, getDistributorById);

/**
 * @swagger
 * /api/distributor:
 *   get:
 *     summary: Get all distributors with pagination
 *     tags: [Distributor]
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
 *         description: List of distributors retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllDistributors);

/**
 * @swagger
 * /api/distributor/{distributorId}:
 *   put:
 *     summary: Update distributor details
 *     tags: [Distributor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: distributorId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique distributor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               distributorName:
 *                 type: string
 *               distributorContact1:
 *                 type: string
 *               distributorContact2:
 *                 type: string
 *               distributorEmail:
 *                 type: string
 *               distributorAddress:
 *                 type: string
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-2"]
 *               supplierIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["SupplierID-1", "SupplierID-2"]
 *     responses:
 *       200:
 *         description: Distributor updated successfully
 *       404:
 *         description: Distributor not found
 *       500:
 *         description: Server error
 */
router.put("/:distributorId", verifyToken, validateDistributorUpdate, updateDistributor);

export default router;