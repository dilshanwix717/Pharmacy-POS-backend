import express from "express";
import {
    createSupplier,
    updateSupplier,
    getAllSuppliers,
    getSupplierById,
    getSupplierList
} from "./supplierController.js";
import { validateSupplierCreation, validateSupplierUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Suppliers
 *   description: API for managing suppliers
 */

/**
 * @swagger
 * /api/supplier/create-new:
 *   post:
 *     summary: Create a new supplier
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               supplierName:
 *                 type: string
 *                 example: "ABC Supplies"
 *     responses:
 *       201:
 *         description: Supplier created successfully
 *       400:
 *         description: Validation error
 */
router.post("/create-new", verifyToken, validateSupplierCreation, createSupplier);

/**
 * @swagger
 * /api/supplier/update/{supplierId}:
 *   put:
 *     summary: Update supplier details
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: supplierId
 *         required: true
 *         schema:
 *           type: string
 *         example: "SupplierID-1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               supplierName:
 *                 type: string
 *                 example: "XYZ Supplies"
 *     responses:
 *       200:
 *         description: Supplier updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Supplier not found
 */
router.put("/update/:supplierId", verifyToken, validateSupplierUpdate, updateSupplier);

/**
 * @swagger
 * /api/supplier:
 *   get:
 *     summary: Get all suppliers with pagination
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *         example: 10
 *     responses:
 *       200:
 *         description: Suppliers fetched successfully
 */
router.get("/", verifyToken, validatePagination, getAllSuppliers);

/**
 * @swagger
 * /api/supplier/{supplierId}:
 *   get:
 *     summary: Get a supplier by ID
 *     tags: [Suppliers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: supplierId
 *         required: true
 *         schema:
 *           type: string
 *         example: "SupplierID-1"
 *     responses:
 *       200:
 *         description: Supplier fetched successfully
 *       404:
 *         description: Supplier not found
 */
router.get("/:supplierId", verifyToken, getSupplierById);

// /**
//  * @swagger
//  * /api/supplier/list:
//  *   get:
//  *     summary: Get all suppliers without pagination
//  *     tags: [Suppliers]
//  *     security:
//  *       - bearerAuth: []
//  *     responses:
//  *       200:
//  *         description: Suppliers fetched successfully
//  */
// router.get("/list", verifyToken, getSupplierList);

export default router;