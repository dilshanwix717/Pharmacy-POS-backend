// import express from "express";
// //import { validateOrderCreation, validateOrderUpdate, validatePagination } from "./inputValidate.js";
// import { createOrder, updateOrder } from "./orderController.js";
// import { verifyToken } from "../../middlewares/authMiddleware.js";

// const router = express.Router();

// router.post("/create", verifyToken, createOrder);
// router.put("/update/:orderId", verifyToken, updateOrder);


// export default router;
import express from "express";
//import OrderModel from "../models/orderModel.js"; // Adjust the import path as needed
import { createOrder, updateOrder, getOrders, getOrdersByBranch, getOrder } from "./orderController.js";
import { verifyToken } from "../../middlewares/authMiddleware.js"; // Adjust the import path as needed
//import { sanitizeInput } from "../middlewares/sanitizeInput.js"; // Adjust the import path as needed

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: API for managing orders
 */

/**
 * @swagger
 * /api/order/branch/{branchId}:
 *   get:
 *     summary: Get all orders by branchId
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: branchId
 *         schema:
 *           type: string
 *           required: true
 *           description: The unique ID of the branch to retrieve orders
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *       500:
 *         description: Server error
 * 
 */
router.get("/branch/:branchId", verifyToken, getOrdersByBranch);




/**
 * @swagger
 * /api/order/create:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - branchId
 *               - prescriptionId
 *               - customerId
 *               - orderDate
 *               - totalProductCost
 *               - totalDiscount
 *               - totalSale
 *               - createdBy
 *               - details
 *             properties:
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               prescriptionId:
 *                 type: string
 *                 example: "PresID-1"
 *               customerId:
 *                 type: string
 *                 example: "CustomerID-1"
 *               orderDate:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               totalProductCost:
 *                 type: number
 *                 example: 1000.50
 *               totalDiscount:
 *                 type: number
 *                 example: 100.00
 *               payMethodId:
 *                 type: string
 *                 example: "PayMethodID-1"
 *               totalSale:
 *                 type: number
 *                 example: 900.50
 *               createdBy:
 *                 type: string
 *                 example: "UserID-1"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - inventoryId
 *                     - productQty
 *                     - unitId
 *                     - productCost
 *                     - totalDiscounts
 *                     - sellingPrice
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     inventoryId:
 *                       type: string
 *                       example: "InventoryID-1"
 *                     productQty:
 *                       type: integer
 *                       example: 10
 *                     unitId:
 *                       type: string
 *                       example: "UnitID-1"
 *                     productCost:
 *                       type: number
 *                       example: 50.00
 *                     totalDiscounts:
 *                       type: number
 *                       example: 5.00
 *                     sellingPrice:
 *                       type: number
 *                       example: 45.00
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/create", verifyToken, createOrder);

/**
 * @swagger
 * /api/order/update/{orderId}:
 *   put:
 *     summary: Update an existing order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the order to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - branchId
 *               - prescriptionId
 *               - customerId
 *               - orderDate
 *               - totalProductCost
 *               - totalDiscount
 *               - payMethodId
 *               - totalSale
 *               - updatedBy
 *               - items
 *             properties:
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               prescriptionId:
 *                 type: string
 *                 example: "PresID-1"
 *               customerId:
 *                 type: string
 *                 example: "CustomerID-1"
 *               orderDate:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               totalProductCost:
 *                 type: number
 *                 example: 1000.50
 *               totalDiscount:
 *                 type: number
 *                 example: 100.00
 *               payMethodId:
 *                 type: string
 *                 example: "PayMethodID-1"
 *               totalSale:
 *                 type: number
 *                 example: 900.50
 *               updatedBy:
 *                 type: string
 *                 example: "UserID-1"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - inventoryId
 *                     - productQty
 *                     - unitId
 *                     - productCost
 *                     - totalDiscounts
 *                     - sellingPrice
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "ProductID-1"
 *                     inventoryId:
 *                       type: string
 *                       example: "InventoryID-1"
 *                     productQty:
 *                       type: integer
 *                       example: 10
 *                     unitId:
 *                       type: string
 *                       example: "UnitID-1"
 *                     productCost:
 *                       type: number
 *                       example: 50.00
 *                     totalDiscounts:
 *                       type: number
 *                       example: 5.00
 *                     sellingPrice:
 *                       type: number
 *                       example: 45.00
 *     responses:
 *       200:
 *         description: Order updated successfully
 *       400:
 *         description: Validation errors
 *       404:
 *         description: Order not found
 *       500:
 *         description: Server error
 */
router.put("/update/:orderId", verifyToken, updateOrder);

/**
 * @swagger
 * /api/order/all:
 *   get:
 *     summary: Get all orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/all", verifyToken, getOrders);

/**
 * @swagger
 * /api/order/{orderId}:
 *   get:
 *     summary: Get an order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the order to retrieve
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *       404:
 *         description: Order not found
 *       500:
 *         description: Server error
 */
router.get("/:orderId", verifyToken, getOrder);

export default router;