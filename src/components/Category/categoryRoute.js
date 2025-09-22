import express from "express";
import {
    createCategory,
    getCategoryById,
    getAllCategories,
    updateCategory,
    removeCategory,
    //getCategoryTreeByIdFn
} from "./categoryController.js";
import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateCategoryCreation, validateCategoryUpdate } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Category
 *   description: API for managing categories
 */

/**
 * @swagger
 * /api/category:
 *   get:
 *     summary: Get all categories in a hierarchical structure
 *     tags: [Category]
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
 *         description: Categories retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, getAllCategories);

/**
 * @swagger
 * /api/category/create-new:
 *   post:
 *     summary: Create a new category
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - categoryName
 *             properties:
 *               categoryName:
 *                 type: string
 *                 example: "Vitamins"
 *               parentCategoryIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 nullable: true
 *                 example: ["CategoryID-1", "CategoryID-2"]
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken,
    validateCategoryCreation,
    createCategory
);

/**
 * @swagger
 * /api/category/{categoryId}:
 *   get:
 *     summary: Get category details by ID
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique category ID
 *     responses:
 *       200:
 *         description: Category retrieved successfully
 *       404:
 *         description: Category not found
 *       500:
 *         description: Server error
 */
router.get("/:categoryId", verifyToken, getCategoryById);

/**
 * @swagger
 * /api/category/{categoryId}:
 *   put:
 *     summary: Update category details
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               categoryName:
 *                 type: string
 *               parentCategoryIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       404:
 *         description: Category not found
 *       500:
 *         description: Server error
 */
router.put("/:categoryId", verifyToken, validateCategoryUpdate, updateCategory);

/**
 * @swagger
 * /api/category/remove:
 *   post:
 *     summary: Remove category
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: CategoryID-6
 *       - in: query
 *         name: parentCategoryId
 *         schema:
 *           type: string
 *         description: CategoryID-4 or 'null'
 *     responses:
 *       200:
 *         description: Category removed successfully
 *       500:
 *         description: Server error
 */

router.post("/remove", verifyToken, removeCategory);

export default router;
