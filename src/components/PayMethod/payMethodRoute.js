// import express from "express";
// import { createPayMethod, getAllPayMethods, getPayMethod, updatePayMethod } from "./payMethodController.js";
// //import { validatePayMethod } from "./payMethodValidator";
// import { verifyToken } from "../../middlewares/authMiddleware.js";

// const router = express.Router();

// router.post("/create-new", verifyToken, createPayMethod);
// router.get("/all", verifyToken, getAllPayMethods);
// router.get("/:payMethodId", verifyToken, getPayMethod);
// router.put("/update/:payMethodId", verifyToken, updatePayMethod);

// export default router;
import express from "express";
import {
    createPayMethod,
    getAllPayMethods,
    getPayMethod,
    updatePayMethod,
} from "./payMethodController.js";
//import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validatePayMethodCreation, validatePayMethodUpdate } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: PayMethod
 *   description: API for managing payment methods
 */

/**
 * @swagger
 * /api/payMethod/create-new:
 *   post:
 *     summary: Create a new payment method
 *     tags: [PayMethod]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentMethod
 *               - branchIds
 *             properties:
 *               paymentMethod:
 *                 type: string
 *                 minLength: 3
 *                 example: "Cash"
 *               additionalPayPercentage:
 *                 type: number
 *                 format: float
 *                 example: 2.25
 *               additionalPayFixedAmount:
 *                 type: number
 *                 format: float
 *                 example: 100.00
 *               discountPercentage:
 *                 type: number
 *                 format: float
 *                 example: 5.00
 *               discountFixedAmount:
 *                 type: number
 *                 format: float
 *                 example: 10.00
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-2"]
 *     responses:
 *       201:
 *         description: Payment method created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken, // Ensures only authenticated users can create payment methods
    //sanitizeInput, // Sanitizes input to prevent XSS attacks
    validatePayMethodCreation, // Validates the request body
    createPayMethod
);

/**
 * @swagger
 * /api/payMethod/get-all:
 *   get:
 *     summary: Get all payment methods
 *     tags: [PayMethod]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment methods fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   payMethodId:
 *                     type: string
 *                     example: "PayMethodID-1"
 *                   paymentMethod:
 *                     type: string
 *                     example: "Cash"
 *                   additionalPayPercentage:
 *                     type: number
 *                     format: float
 *                     example: 2.25
 *                   additionalPayFixedAmount:
 *                     type: number
 *                     format: float
 *                     example: 100.00
 *                   discountPercentage:
 *                     type: number
 *                     format: float
 *                     example: 5.00
 *                   discountFixedAmount:
 *                     type: number
 *                     format: float
 *                     example: 10.00
 *                   branchIds:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: ["BranchID-1", "BranchID-2"]
 *       400:
 *         description: Error fetching payment methods
 *       500:
 *         description: Server error
 */
router.get(
    "/get-all",
    verifyToken, // Ensures only authenticated users can fetch payment methods
    getAllPayMethods
);

/**
 * @swagger
 * /api/payMethod/get/{payMethodId}:
 *   get:
 *     summary: Get a payment method by ID
 *     tags: [PayMethod]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: payMethodId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the payment method
 *     responses:
 *       200:
 *         description: Payment method fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 payMethodId:
 *                   type: string
 *                   example: "PayMethodID-1"
 *                 paymentMethod:
 *                   type: string
 *                   example: "Cash"
 *                 additionalPayPercentage:
 *                   type: number
 *                   format: float
 *                   example: 2.25
 *                 additionalPayFixedAmount:
 *                   type: number
 *                   format: float
 *                   example: 100.00
 *                 discountPercentage:
 *                   type: number
 *                   format: float
 *                   example: 5.00
 *                 discountFixedAmount:
 *                   type: number
 *                   format: float
 *                   example: 10.00
 *                 branchIds:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["BranchID-1", "BranchID-2"]
 *       400:
 *         description: Error fetching payment method
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 */
router.get(
    "/get/:payMethodId",
    verifyToken, // Ensures only authenticated users can fetch a payment method
    getPayMethod
);

/**
 * @swagger
 * /api/payMethod/update/{payMethodId}:
 *   put:
 *     summary: Update a payment method
 *     tags: [PayMethod]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: payMethodId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the payment method
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentMethod:
 *                 type: string
 *                 minLength: 3
 *                 example: "Credit Card"
 *               additionalPayPercentage:
 *                 type: number
 *                 format: float
 *                 example: 3.00
 *               additionalPayFixedAmount:
 *                 type: number
 *                 format: float
 *                 example: 150.00
 *               discountPercentage:
 *                 type: number
 *                 format: float
 *                 example: 7.00
 *               discountFixedAmount:
 *                 type: number
 *                 format: float
 *                 example: 20.00
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["BranchID-1", "BranchID-3"]
 *     responses:
 *       200:
 *         description: Payment method updated successfully
 *       400:
 *         description: Validation errors
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 */
router.put(
    "/update/:payMethodId",
    verifyToken, // Ensures only authenticated users can update payment methods
    //sanitizeInput, // Sanitizes input to prevent XSS attacks
    validatePayMethodUpdate, // Validates the request body
    updatePayMethod
);

export default router;