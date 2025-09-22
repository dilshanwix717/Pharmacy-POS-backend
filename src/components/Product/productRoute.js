// import express from "express";
// import {
//     createProduct,
//     updateProduct,
//     getProductById,
//     getAllProducts,
// } from "./productController.js";
// import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
// import { validateProductCreation, validateProductUpdate, validatePagination } from "./inputValidate.js";
// import { verifyToken } from "../../middlewares/authMiddleware.js";

// const router = express.Router();

// // Create a new product
// router.get("/", verifyToken, getAllProducts);
// router.get("/:productId", verifyToken, getProductById);
// router.post("/", verifyToken, createProduct);
// router.put("/update/:productId", verifyToken, updateProduct);

// export default router;
import express from "express";
import {
    createProduct,
    getProductById,
    getAllProducts,
    updateProduct,
} from "./productController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateProductCreation, validateProductUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Product
 *   description: API for managing products
 */

/**
 * @swagger
 * /api/product:
 *   get:
 *     summary: Get all products with pagination
 *     tags: [Product]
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
 *         description: List of products retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllProducts);

/**
 * @swagger
 * /api/product/create-new:
 *   post:
 *     summary: Create a new product
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pluCode
 *               - genericName
 *               - productName
 *               - categoryId
 *               - productQty
 *               - unitId
 *               - minStock
 *               - discounts
 *               - branchIds
 *               - distributorIds
 *             properties:
 *               pluCode:
 *                 type: string
 *                 example: "PLU-12345"
 *               genericName:
 *                 type: string
 *                 example: "Paracetamol"
 *               productName:
 *                 type: string
 *                 example: "Unilab Paracetamol"
 *               categoryId:
 *                 type: string
 *                 example: "CategoryID-1"
 *               productQty:
 *                 type: integer
 *                 example: 10
 *               unitId:
 *                 type: string
 *                 example: "UnitID-1"
 *               minStock:
 *                 type: integer
 *                 example: 100
 *               discounts:
 *                 type: boolean
 *                 example: true
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-2"]
 *               distributorIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["DistributorID-1", "DistributorID-2"]
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/create-new", verifyToken, validateProductCreation, createProduct);

/**
 * @swagger
 * /api/product/{productId}:
 *   get:
 *     summary: Get product details by product ID
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique product ID
 *     responses:
 *       200:
 *         description: Product retrieved successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
router.get("/:productId", verifyToken, getProductById);

/**
 * @swagger
 * /api/product/{productId}:
 *   put:
 *     summary: Update product details
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pluCode
 *               - genericName
 *               - productName
 *               - categoryId
 *               - productQty
 *               - unitId
 *               - minStock
 *               - discounts
 *               - branchIds
 *               - distributorIds
 *             properties:
 *               pluCode:
 *                 type: string
 *                 example: "PLU-12345"
 *               genericName:
 *                 type: string
 *                 example: "Paracetamol"
 *               productName:
 *                 type: string
 *                 example: "Unilab Paracetamol"
 *               categoryId:
 *                 type: string
 *                 example: "CategoryID-1"
 *               productQty:
 *                 type: integer
 *                 example: 10
 *               unitId:
 *                 type: string
 *                 example: "UnitID-1"
 *               minStock:
 *                 type: integer
 *                 example: 100
 *               discounts:
 *                 type: boolean
 *                 example: true
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-2"]
 *               distributorIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["DistributorID-1", "DistributorID-2"]
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       400:
 *         description: Validation errors
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
router.put("/:productId", verifyToken, validateProductUpdate, updateProduct);

export default router;