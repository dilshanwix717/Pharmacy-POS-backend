import express from "express";
import {
    createUser,
    getUserById,
    getAllUsers,
    updateUser,
    updatePassword
} from "./userController.js";
import { validateUserCreation, validateUserUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: User
 *   description: API for managing users
 */

/**
 * @swagger
 * /api/user/create:
 *   post:
 *     summary: Create a new user
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roleId
 *               - roleName
 *               - username
 *               - password
 *               - email
 *               - age
 *               - gender
 *               - birthDate
 *             properties:
 *               roleId:
 *                 type: string
 *                 example: "admin"
 *               roleName:
 *                 type: string
 *                 example: "Administrator"
 *               username:
 *                 type: string
 *                 example: "john_doe"
 *               password:
 *                 type: string
 *                 example: "password123"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john@example.com"
 *               age:
 *                 type: integer
 *                 example: 30
 *               gender:
 *                 type: string
 *                 enum: ["male", "female"]
 *                 example: "male"
 *               birthDate:
 *                 type: string
 *                 format: date
 *                 example: "1993-01-01"
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/create", validateUserCreation, createUser);

/**
 * @swagger
 * /api/user/{userId}:
 *   get:
 *     summary: Get user details by user ID
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique user ID
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/:userId", verifyToken, getUserById);

/**
 * @swagger
 * /api/user:
 *   get:
 *     summary: Get all users with pagination
 *     tags: [User]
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
 *         description: List of users retrieved successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.get("/", verifyToken, validatePagination, getAllUsers);

/**
 * @swagger
 * /api/user/{userId}:
 *   put:
 *     summary: Update user details
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleId:
 *                 type: string
 *               roleName:
 *                 type: string
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               age:
 *                 type: integer
 *               gender:
 *                 type: string
 *               birthDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put("/:userId", verifyToken, validateUserUpdate, updateUser);

/**
 * @swagger
 * /api/user/update-password:
 *   post:
 *     summary: Update user password
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john@example.com"
 *               password:
 *                 type: string
 *                 example: "newpassword123"
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation errors
 *       500:
 *         description: Server error
 */
router.post("/update-password", verifyToken, updatePassword);

export default router;