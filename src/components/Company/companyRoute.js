import express from "express";
import {
    createCompany,
    getCompanyByCode,
    getAllCompanies,
    updateCompany
} from "./companyController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateCompanyCreation, validateCompanyUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Company
 *   description: API for managing company profile
 */

/**
 * @swagger
 * /api/company/create-new:
 *   post:
 *     summary: Create a new company
 *     tags: [Company]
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
 *               - companyCode
 *               - companyPhone1
 *               - companyEmail
 *             properties:
 *               companyName:
 *                 type: string
 *                 minLength: 3
 *                 example: "CeylonX Technologies"
 *               companyCode:
 *                 type: string
 *                 pattern: "^[a-zA-Z0-9]+$"
 *                 example: "ceylonx123"
 *               companyPhone1:
 *                 type: string
 *                 example: "+94771234567"
 *               companyPhone2:
 *                 type: string
 *                 example: "+94776543210"
 *               companyEmail:
 *                 type: string
 *                 format: email
 *                 example: "info@ceylonx.com"
 *               companyWeb:
 *                 type: string
 *                 format: url
 *                 example: "https://www.ceylonx.com"
 *               companyAddress:
 *                 type: string
 *                 minLength: 3
 *                 example: "No. 45, Colombo, Sri Lanka"
 *               companyOwner:
 *                 type: string
 *                 minLength: 3
 *                 example: "John Doe"
 *     responses:
 *       201:
 *         description: Company created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    //verifyToken, // Ensures only authenticated users can create companies
    //sanitizeInput(["companyName", "companyCode", "companyPhone1", "companyPhone2", "companyEmail", "companyAddress", "companyOwner"]),
    validateCompanyCreation,
    createCompany
);

/**
 * @swagger
 * /api/company/{companyCode}:
 *   get:
 *     summary: Get company details by company code
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique company code
 *     responses:
 *       200:
 *         description: Company retrieved successfully
 *       404:
 *         description: Company not found
 *       500:
 *         description: Server error
 */
router.get("/:companyCode", verifyToken, getCompanyByCode);

/**
 * @swagger
 * /api/company:
 *   get:
 *     summary: Get all companies with pagination
 *     tags: [Company]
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
 *         description: List of companies retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllCompanies);

/**
 * @swagger
 * /api/company/{companyCode}:
 *   put:
 *     summary: Update company details
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: companyCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique company code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               companyName:
 *                 type: string
 *               companyPhone1:
 *                 type: string
 *               companyPhone2:
 *                 type: string
 *               companyEmail:
 *                 type: string
 *               companyWeb:
 *                 type: string
 *               companyAddress:
 *                 type: string
 *               companyOwner:
 *                 type: string
 *     responses:
 *       200:
 *         description: Company updated successfully
 *       404:
 *         description: Company not found
 *       500:
 *         description: Server error
 */
router.put("/:companyCode", verifyToken, validateCompanyUpdate, updateCompany);

export default router;
