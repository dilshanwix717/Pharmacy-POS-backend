import express from "express";
import { getInventoryDetailsAllBranch, getInventoryDetailsByBranch, getInventoryDetailsById } from "./inventoryController.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: API for managing inventory details
 */

/**
 * @swagger
 * /api/inventory/all:
 *   get:
 *     summary: Get inventory details for all branches.
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inventory details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Inventory details retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       branchId:
 *                         type: string
 *                         example: "BranchID-1"
 *                       productId:
 *                         type: string
 *                         example: "ProductID-1"
 *                       productQty:
 *                         type: integer
 *                         example: 100
 *                       batchNumber:
 *                         type: string
 *                         example: "BATCH12345"
 *                       expireDate:
 *                         type: string
 *                         format: date
 *                         example: "2025-12-31"
 *       400:
 *         description: Error fetching inventory details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Error fetching inventory details"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       msg:
 *                         type: string
 *                         example: "Database connection failed"
 *       500:
 *         description: Server error.
 */
router.get("/all", verifyToken, getInventoryDetailsAllBranch);

/**
 * @swagger
 * /api/inventory/branch/{branchId}:
 *   get:
 *     summary: Get inventory details for a specific branch.
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branchId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the branch to retrieve inventory details for.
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
 *         description: Inventory details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Inventory details retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       branchId:
 *                         type: string
 *                         example: "BranchID-1"
 *                       productId:
 *                         type: string
 *                         example: "ProductID-1"
 *                       productQty:
 *                         type: integer
 *                         example: 100
 *                       batchNumber:
 *                         type: string
 *                         example: "BATCH12345"
 *                       expireDate:
 *                         type: string
 *                         format: date
 *                         example: "2025-12-31"
 *       400:
 *         description: Error fetching inventory details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Error fetching inventory details"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       msg:
 *                         type: string
 *                         example: "Branch not found"
 *       500:
 *         description: Server error.
 */
router.get("/branch/:branchId/", verifyToken, getInventoryDetailsByBranch);

/**
 * @swagger
 * /api/inventory/{Id}:
 *   get:
 *     summary: Get inventory details by inventory ID.
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: Id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the inventory item to retrieve details for.
 *     responses:
 *       200:
 *         description: Inventory details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Inventory details retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     inventoryId:
 *                       type: string
 *                       example: "InventoryID-1"
 *                     branchId:
 *                       type: string
 *                       example: "BranchID-1"
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     productQty:
 *                       type: integer
 *                       example: 100
 *                     batchNumber:
 *                       type: string
 *                       example: "BATCH12345"
 *                     expireDate:
 *                       type: string
 *                       format: date
 *                       example: "2025-12-31"
 *       400:
 *         description: Error fetching inventory details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Error fetching inventory details"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       msg:
 *                         type: string
 *                         example: "Inventory item not found"
 *       500:
 *         description: Server error.
 */
router.get("/:Id", verifyToken, getInventoryDetailsById);

export default router;