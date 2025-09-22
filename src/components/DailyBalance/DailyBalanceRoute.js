import express from "express";
import {
    createDailyBalance,
    updateDailyBalance,
    getAllDailyBalances,
    getDailyBalanceByDate,
} from "./DailyBalanceController.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";
//import { sanitizeInput } from "../../middlewares/sanitizeInput";
import {
    validateCreateDailyBalance,
    validateUpdateDailyBalance,
    validateGetDailyBalanceByDate,
} from "./inputValidate.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: DailyBalance
 *   description: API for managing daily balance records
 */

/**
 * @swagger
 * /api/daily-balance/create:
 *   post:
 *     summary: Create a new daily balance record
 *     tags: [DailyBalance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - startAmount
 *               - date
 *             properties:
 *               startAmount:
 *                 type: number
 *                 example: 1000.00
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               remarks:
 *                 type: string
 *                 example: "Starting balance for the day"
 *     responses:
 *       201:
 *         description: Daily balance record created successfully
 *       400:
 *         description: Validation errors or invalid input
 *       500:
 *         description: Server error
 */
router.post(
    "/create",
    verifyToken,
    //sanitizeInput,
    validateCreateDailyBalance,
    createDailyBalance
);

/**
 * @swagger
 * /api/daily-balance/update:
 *   put:
 *     summary: Update an existing daily balance record
 *     tags: [DailyBalance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - closeAmount
 *               - date
 *             properties:
 *               closeAmount:
 *                 type: number
 *                 example: 950.00
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               remarks:
 *                 type: string
 *                 example: "Closing balance for the day"
 *     responses:
 *       200:
 *         description: Daily balance record updated successfully
 *       400:
 *         description: Validation errors or invalid input
 *       500:
 *         description: Server error
 */
router.put(
    "/update",
    verifyToken,
    //sanitizeInput,
    validateUpdateDailyBalance,
    updateDailyBalance
);

/**
 * @swagger
 * /api/daily-balance/all:
 *   get:
 *     summary: Get all daily balance records
 *     tags: [DailyBalance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daily balance records retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/all", verifyToken, getAllDailyBalances);

/**
 * @swagger
 * /api/daily-balance/{date}:
 *   get:
 *     summary: Get a daily balance record by date
 *     tags: [DailyBalance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         required: true
 *         description: The date in YYYY-MM-DD format
 *     responses:
 *       200:
 *         description: Daily balance record retrieved successfully
 *       404:
 *         description: Record not found
 *       500:
 *         description: Server error
 */
router.get(
    "/:date",
    verifyToken,
    //sanitizeInput,
    validateGetDailyBalanceByDate,
    getDailyBalanceByDate
);

export default router;