import express from "express";
import {
    createUser,
    updateUser,
    getUserById,
    getAllUsers,
    updatePassword
} from "./sysUserController.js";
import { validateUserCreation, validateUserUpdate, validatePagination } from "./inputValidate.js";
import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: System Users
 *   description: API for managing system users
 */

/**
 * @swagger
 * /api/sys-users/create:
 *   post:
 *     summary: Create a new user
 *     tags: [System Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [roleId, roleName, username, email, password, age, gender, birthDate]
 *             properties:
 *               roleId:
 *                 type: string
 *               roleName:
 *                 type: string
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               age:
 *                 type: integer
 *               gender:
 *                 type: string
 *                 enum: [male, female]
 *               birthDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation errors
 */
router.post("/create", verifyToken, validateUserCreation, createUser);

/**
 * @swagger
 * /api/sys-users/{userId}:
 *   put:
 *     summary: Update user details
 *     tags: [System Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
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
 *                 format: email
 *               age:
 *                 type: integer
 *               gender:
 *                 type: string
 *                 enum: [male, female]
 *               birthDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation errors
 */
router.put("/:userId", verifyToken, validateUserUpdate, updateUser);

/**
 * @swagger
 * /api/sys-users/{userId}:
 *   get:
 *     summary: Get user by ID
 *     tags: [System Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *       400:
 *         description: User not found
 */
router.get("/:userId", verifyToken, getUserById);

/**
 * @swagger
 * /api/sys-users:
 *   get:
 *     summary: Get all users with pagination
 *     tags: [System Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 */
router.get("/", verifyToken, validatePagination, getAllUsers);

/**
 * @swagger
 * /api/sys-users/update-password:
 *   post:
 *     summary: Update user password
 *     tags: [System Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation errors or user not found
 */
router.post("/update-password", verifyToken, updatePassword);

export default router;