import express from "express";
import {
    createNewProductDiscount,
    updateProductDiscount,
    getProductDiscountById,
    getAllProductDiscounts,
} from "./discountController.js";
import { validateDiscountCreation, validateDiscountUpdate } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Discount
 *   description: API for managing product discounts
 */

/**
 * @swagger
 * /api/discount/create-new:
 *   post:
 *     summary: Create a new product discount
 *     tags: [Discount]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 description: The ID of the product to which the discount applies
 *                 example: "PROD123"
 *               discountFixedAmount:
 *                 type: number
 *                 description: The discount Fixed Amount (e.g., 10.00, 20.00)
 *                 example: 10
 *               discountPercentage:
 *                 type: number
 *                 description: The discount percentage (e.g., 10 for 10%)
 *                 example: 10
 *               specialDiscount:
 *                 type: number
 *                 description: The discount percentage (e.g., 20.00, 10.00)
 *                 example: 10
 *               otherExpenses:
 *                 type: number
 *                 description: The discount percentage (e.g., 10.00, 20.00)
 *                 example: 10
 *               startDate:
 *                 type: string
 *                 format: date
 *                 description: The start date of the discount (YYYY-MM-DD)
 *                 example: "2023-10-01"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 description: The end date of the discount (YYYY-MM-DD)
 *                 example: "2023-10-31"
 *     responses:
 *       201:
 *         description: Product discount created successfully
 *       400:
 *         description: Validation errors or invalid input
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken,
    validateDiscountCreation,
    createNewProductDiscount
);

/**
 * @swagger
 * /api/discount/{productId}:
 *   get:
 *     summary: Get product discount details by product ID
 *     tags: [Discount]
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
 *         description: Product discount retrieved successfully
 *       404:
 *         description: Product discount not found
 *       500:
 *         description: Server error
 */
router.get("/:productId", verifyToken, getProductDiscountById);

/**
 * @swagger
 * /api/discount:
 *   get:
 *     summary: Get all product discounts
 *     tags: [Discount]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of product discounts retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, getAllProductDiscounts);

/**
 * @swagger
 * /api/discount/{discountId}:
 *   put:
 *     summary: Update product discount details
 *     tags: [Discount]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: discountId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique discount ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *                 description: The ID of the product to which the discount applies
 *                 example: "PROD123"
 *               discountFixedAmount:
 *                 type: number
 *                 description: The updated discount percentage (e.g., 15.00, 45.00)
 *                 example: 15
 *               discountPercentage:
 *                 type: number
 *                 description: The updated discount percentage (e.g., 15 for 15%)
 *                 example: 15
 *               specialDiscount:
 *                 type: number
 *                 description: The updated discount percentage (e.g., 15.00, 55.00)
 *                 example: 15
 *               otherExpenses:
 *                 type: number
 *                 description: The updated discount percentage (e.g., 15.00, 35.00)
 *                 example: 15
 *               startDate:
 *                 type: string
 *                 format: date
 *                 description: The updated start date of the discount (YYYY-MM-DD)
 *                 example: "2023-10-05"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 description: The updated end date of the discount (YYYY-MM-DD)
 *                 example: "2023-11-05"
 *     responses:
 *       200:
 *         description: Product discount updated successfully
 *       404:
 *         description: Product discount not found
 *       500:
 *         description: Server error
 */
router.put("/:discountId", verifyToken, validateDiscountUpdate, updateProductDiscount);

export default router;