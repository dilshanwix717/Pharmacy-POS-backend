import express from "express";
import {
    createBranch,
    getBranchById,
    getAllBranches,
    updateBranch,
    getAllBranchesWithoutPagination
} from "./branchController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateBranchCreation, validateBranchUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branch
 *   description: API for managing branches
 */

/**
 * @swagger
 * /api/branch/branch-list:
 *   get:
 *     summary: Get all branches without pagination
 *     tags: [Branch]
 *     parameters:
 *       - in: query
 *         name: companyCode
 *         schema:
 *           type: string
 *         required: true
 *         description: Unique code to identify the company's database
 *     responses:
 *       200:
 *         description: List of branches retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/branch-list", getAllBranchesWithoutPagination);

/**
 * @swagger
 * /api/branch/create-new:
 *   post:
 *     summary: Create a new branch
 *     tags: [Branch]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - branchName
 *               - branchContact1
 *               - branchEmail
 *               - branchAddress
 *             properties:
 *               branchName:
 *                 type: string
 *                 minLength: 3
 *                 example: "Colombo Main Branch"
 *               licenseNo:
 *                 type: string
 *                 example: "Bjh1223"
 *               branchContact2:
 *                 type: string
 *                 example: "+94776543210"
 *               branchEmail:
 *                 type: string
 *                 format: email
 *                 example: "colombo@company.com"
 *               branchAddress:
 *                 type: string
 *                 minLength: 3
 *                 example: "No. 123, Colombo, Sri Lanka"
 *               branchManagerId:
 *                 type: string
 *                 example: "user123"
 *     responses:
 *       201:
 *         description: Branch created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken, // Ensures only authenticated users can create branches
    validateBranchCreation,
    createBranch
);

/**
 * @swagger
 * /api/branch/{branchId}:
 *   get:
 *     summary: Get branch details by branch ID
 *     tags: [Branch]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique branch ID
 *     responses:
 *       200:
 *         description: Branch retrieved successfully
 *       404:
 *         description: Branch not found
 *       500:
 *         description: Server error
 */
router.get("/:branchId", verifyToken, getBranchById);



/**
 * @swagger
 * /api/branch:
 *   get:
 *     summary: Get all branches with pagination
 *     tags: [Branch]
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
 *         description: List of branches retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllBranches);



/**
 * @swagger
 * /api/branch/{branchId}:
 *   put:
 *     summary: Update branch details
 *     tags: [Branch]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique branch ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branchName:
 *                 type: string
 *               licenseNo:
 *                 type: string
 *               branchContact2:
 *                 type: string
 *               branchEmail:
 *                 type: string
 *               branchAddress:
 *                 type: string
 *               branchManagerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Branch updated successfully
 *       404:
 *         description: Branch not found
 *       500:
 *         description: Server error
 */
router.put("/:branchId", verifyToken, validateBranchUpdate, updateBranch);

export default router;