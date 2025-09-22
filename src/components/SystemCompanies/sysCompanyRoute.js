import express from "express";
import {
    createSysCompany,
    updateSysCompany,
    getSysCompanyById,
    getAllSysCompanies,
    getSysCompanyByCode,
} from "./sysCompanyController.js";
import {
    validateSysCompanyCreation,
    validateSysCompanyUpdate,
    validateSysCompanyPagination
} from "./inputValidate.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: System Companies
 *   description: API for managing companies
 */

/**
 * @swagger
 * /api/sys-companies:
 *   post:
 *     summary: Create a new system company
 *     tags: [System Companies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - companyName
 *               - db_name
 *               - db_host
 *               - db_user
 *               - db_password
 *             properties:
 *               companyName:
 *                 type: string
 *                 description: Name of the company
 *               db_name:
 *                 type: string
 *                 description: Database name for the company
 *               db_host:
 *                 type: string
 *                 description: Database host URL
 *               db_user:
 *                 type: string
 *                 description: Database username
 *               db_password:
 *                 type: string
 *                 description: Database password
 *     responses:
 *       201:
 *         description: System company created successfully
 *       400:
 *         description: Validation errors or company code conflict
 *       500:
 *         description: Internal server error
 */
router.post("/", verifyToken, validateSysCompanyCreation, createSysCompany);

/**
 * @swagger
 * /api/sys-companies/{companyId}:
 *   put:
 *     summary: Update a system company
 *     tags: [System Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: The company ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               companyName:
 *                 type: string
 *               db_name:
 *                 type: string
 *               db_host:
 *                 type: string
 *               db_user:
 *                 type: string
 *               db_password:
 *                 type: string
 *     responses:
 *       200:
 *         description: System company updated successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Internal server error
 */
router.put("/:companyId", verifyToken, validateSysCompanyUpdate, updateSysCompany);

/**
 * @swagger
 * /api/sys-companies/{companyId}:
 *   get:
 *     summary: Get a system company by ID
 *     tags: [System Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyId
 *         required: true
 *         schema:
 *           type: string
 *         description: The company ID
 *     responses:
 *       200:
 *         description: System company retrieved successfully
 *       400:
 *         description: Company not found
 *       500:
 *         description: Internal server error
 */
router.get("/:companyId", verifyToken, getSysCompanyById);

/**
 * @swagger
 * /api/sys-companies:
 *   get:
 *     summary: Get all system companies with pagination
 *     tags: [System Companies]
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
 *         description: System companies retrieved successfully
 *       400:
 *         description: Error in request
 *       500:
 *         description: Internal server error
 */
router.get("/", verifyToken, validateSysCompanyPagination, getAllSysCompanies);

/**
 * @swagger
 * /api/sys-companies/code/{companyCode}:
 *   get:
 *     summary: Get a system company by company code
 *     tags: [System Companies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyCode
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique company code
 *     responses:
 *       200:
 *         description: System company retrieved successfully
 *       400:
 *         description: Company not found
 *       500:
 *         description: Internal server error
 */
router.get("/code/:companyCode", verifyToken, getSysCompanyByCode);

export default router;
