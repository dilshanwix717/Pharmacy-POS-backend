// import express from "express";
// import { createNewCustomer, updateCustomer } from "./customerController.js";
// import { verifyToken } from "../../middlewares/authMiddleware.js";

// const router = express.Router();



// export default router;
import express from "express";
import {
    createNewCustomer,
    updateCustomer,
    getCustomerById,
    getAllCustomers
} from "./customerController.js";
//import { sanitizeInput } from "../../middlewares/sanitizeInput.js";
import { validateCustomerCreation, validateCustomerUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Customer
 *   description: API for managing customers
 */

/**
 * @swagger
 * /api/customer/create-new:
 *   post:
 *     summary: Create a new customer
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerName
 *               - customerContact
 *               - customerEmail
 *               - customerAddress
 *             properties:
 *               customerName:
 *                 type: string
 *                 minLength: 3
 *                 example: "John Doe"
 *               customerContact:
 *                 type: string
 *                 example: "+94771234567"
 *               customerEmail:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               customerAddress:
 *                 type: string
 *                 minLength: 3
 *                 example: "No. 123, Colombo, Sri Lanka"
 *     responses:
 *       201:
 *         description: Customer created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post(
    "/create-new",
    verifyToken,
    validateCustomerCreation,
    createNewCustomer
);

/**
 * @swagger
 * /api/customer/{customerId}:
 *   get:
 *     summary: Get customer details by customer ID
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer ID
 *     responses:
 *       200:
 *         description: Customer retrieved successfully
 *       404:
 *         description: Customer not found
 *       500:
 *         description: Server error
 */
router.get("/:customerId", verifyToken, getCustomerById);

/**
 * @swagger
 * /api/customer:
 *   get:
 *     summary: Get all customers with pagination
 *     tags: [Customer]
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
 *         description: List of customers retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllCustomers);

/**
 * @swagger
 * /api/customer/{customerId}:
 *   put:
 *     summary: Update customer details
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique customer ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customerName:
 *                 type: string
 *               customerContact:
 *                 type: string
 *               customerEmail:
 *                 type: string
 *               customerAddress:
 *                 type: string
 *     responses:
 *       200:
 *         description: Customer updated successfully
 *       404:
 *         description: Customer not found
 *       500:
 *         description: Server error
 */
router.put("/:customerId", verifyToken, validateCustomerUpdate, updateCustomer);

export default router;