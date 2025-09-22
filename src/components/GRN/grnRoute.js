import express from "express";
import { createGRN, updateGRN, returnGRN, getAllGRN, getGRN, updateGRNStatus } from "./grnController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateGRNCreation, validateGRNUpdate, validateGRNStatus } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: GRN
 *   description: API for managing Goods Received Notes (GRN)
 */

/**
 * @swagger
 * /api/grn/create:
 *   post:
 *     summary: Create a new GRN and insert products to inventory.
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionDate
 *               - distributorId
 *               - branchId
 *               - payMethodId
 *               - totalCost
 *               - totalDiscounts
 *               - items
 *             properties:
 *               transactionDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-31"
 *               distributorId:
 *                 type: string
 *                 example: "DistributorID-1"
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               payMethodId:
 *                 type: string
 *                 example: "PayMethodID-1"
 *               totalCost:
 *                 type: number
 *                 example: 1500.75
 *               totalDiscounts:
 *                 type: number
 *                 example: 100.50
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - unitCost
 *                     - productQty
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     unitCost:
 *                       type: number
 *                       example: 50.25
 *                     productQty:
 *                       type: integer
 *                       example: 30
 *                     productFreeQty:
 *                       type: integer
 *                       example: 5
 *                     stripSize:
 *                       type: number
 *                       example: 1
 *                     packSize:
 *                       type: number
 *                       example: 10
 *                     expireDate:
 *                       type: string
 *                       format: date
 *                       example: "2026-06-30"
 *                     batchNumber:
 *                       type: string
 *                       example: "BATCH12345"
 *                     discountPercentage:
 *                       type: number
 *                       example: 10
 *                     discountFixedAmount:
 *                       type: number
 *                       example: 5.00
 *                     specialDiscount:
 *                       type: number
 *                       example: 20.00
 *                     otherExpenses:
 *                       type: number
 *                       example: 15.00
 *                     sellingPrice:
 *                       type: number
 *                       example: 60.00
 *     responses:
 *       201:
 *         description: GRN created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create",
    verifyToken,
    validateGRNCreation,
    createGRN
);

/**
 * @swagger
 * /api/grn/update/{transactionCode}:
 *   put:
 *     summary: Update a GRN and its associated products in the inventory.
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: transactionCode
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique transaction code of the GRN to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionDate
 *               - distributorId
 *               - branchId
 *               - payMethodId
 *               - totalCost
 *               - totalDiscounts
 *               - items
 *             properties:
 *               transactionDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-31"
 *               distributorId:
 *                 type: string
 *                 example: "DistributorID-1"
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               payMethodId:
 *                 type: string
 *                 example: "PayMethodID-1"
 *               totalCost:
 *                 type: number
 *                 example: 1500.75
 *               totalDiscounts:
 *                 type: number
 *                 example: 100.50
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - unitCost
 *                     - productQty
 *                     - unitId
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     unitCost:
 *                       type: number
 *                       example: 50.25
 *                     productQty:
 *                       type: integer
 *                       example: 30
 *                     productFreeQty:
 *                       type: integer
 *                       example: 5
 *                     stripSize:
 *                       type: number
 *                       example: 1
 *                     packSize:
 *                       type: number
 *                       example: 10
 *                     expireDate:
 *                       type: string
 *                       format: date
 *                       example: "2026-06-30"
 *                     batchNumber:
 *                       type: string
 *                       example: "BATCH12345"
 *                     discountPercentage:
 *                       type: number
 *                       example: 10
 *                     discountFixedAmount:
 *                       type: number
 *                       example: 5.00
 *                     specialDiscount:
 *                       type: number
 *                       example: 20.00
 *                     otherExpenses:
 *                       type: number
 *                       example: 15.00
 *                     sellingPrice:
 *                       type: number
 *                       example: 60.00
 *     responses:
 *       200:
 *         description: GRN updated successfully.
 *       400:
 *         description: Validation errors or invalid input.
 *       404:
 *         description: GRN not found.
 *       500:
 *         description: Server error.
 */
router.put("/update/:transactionCode", verifyToken, validateGRNUpdate, updateGRN);

/**
 * @swagger
 * /api/grn/return:
 *   post:
 *     summary: Return GRN items
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionCode
 *               - branchId
 *               - items
 *             properties:
 *               transactionCode:
 *                 type: string
 *                 example: "GRNID-1"
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - batchNumber
 *                     - returnQty
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     batchNumber:
 *                       type: string
 *                       example: "BATCH12345"
 *                     returnQty:
 *                       type: integer
 *                       example: 5
 *     responses:
 *       200:
 *         description: GRN items returned successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/return", verifyToken, returnGRN);

/**
 * @swagger
 * /api/grn/update/status/{transactionCode}/{branchId}:
 *   put:
 *     summary: Update GRN status and inventory status
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: transactionCode
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique transaction code of the GRN to update.
 *       - in: path
 *         name: branchId
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique branch ID of the GRN to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - transactionCode
 *               - branchId
 *               - status
 *             properties:
 *               transactionCode:
 *                 type: string
 *                 example: "GRNID-1"
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               status:
 *                 type: string
 *                 example: "completed"
 *     responses:
 *       200:
 *         description: GRN status updated successfully
 *       400:
 *         description: Validation errors or invalid input
 *       500:
 *         description: Server error
 */

router.put("/update/status/:transactionCode/:branchId", verifyToken, validateGRNStatus, updateGRNStatus);

/**
 * @swagger
 * /api/grn/all:
 *   get:
 *     summary: Get all GRNs
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         required: false
 *         description: Page number for pagination
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *         required: false
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: GRNs retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/all", verifyToken, getAllGRN);

/**
 * @swagger
 * /api/grn/{branchId}/{transactionCode}:
 *   get:
 *     summary: Get a single GRN by ID
 *     tags: [GRN]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Branch ID to retrieve
 *       - in: path
 *         name: transactionCode
 *         required: true
 *         schema:
 *           type: string
 *         description: GRN ID to retrieve
 *     responses:
 *       200:
 *         description: GRN retrieved successfully
 *       404:
 *         description: GRN not found
 *       500:
 *         description: Server error
 */
router.get("/:branchId/:transactionCode", verifyToken, getGRN);

export default router;
