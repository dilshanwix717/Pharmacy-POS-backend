import express from "express";
import {
    createPrescription,
    updatePrescription,
    getAllPrescriptions,
    getPrescriptionById,
} from "./PrescriptionController.js";
// simple capital

import { verifyToken } from "../../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Prescriptions
 *   description: API for managing prescriptions
 */

/**
 * @swagger
 * /api/prescription/create:
 *   post:
 *     summary: Create a new prescription
 *     tags: [Prescriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - branchId
 *               - customerId
 *               - doctorName
 *               - prescriptionDate
 *               - patientName
 *               - patientAge
 *               - details
 *               - image
 *             properties:
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               customerId:
 *                 type: string
 *                 example: "CustomerID-1"
 *               doctorName:
 *                 type: string
 *                 example: "Dr. John Doe"
 *               prescriptionDate:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               patientName:
 *                 type: string
 *                 example: "Jane Doe"
 *               patientAge:
 *                 type: integer
 *                 example: 30
 *               details:
 *                 type: string
 *                 example: "Prescription details"
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Prescription created successfully
 *       400:
 *         description: Validation errors or file upload failed
 *       500:
 *         description: Server error
 */
router.post("/create", verifyToken, createPrescription);

/**
 * @swagger
 * /api/prescription/update/{prescriptionId}:
 *   put:
 *     summary: Update an existing prescription
 *     tags: [Prescriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: prescriptionId
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the prescription to update
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               branchId:
 *                 type: string
 *                 example: "BranchID-1"
 *               customerId:
 *                 type: string
 *                 example: "CustomerID-1"
 *               doctorName:
 *                 type: string
 *                 example: "Dr. John Doe"
 *               prescriptionDate:
 *                 type: string
 *                 format: date
 *                 example: "2023-10-01"
 *               patientName:
 *                 type: string
 *                 example: "Jane Doe"
 *               patientAge:
 *                 type: integer
 *                 example: 30
 *               details:
 *                 type: string
 *                 example: "Updated prescription details"
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Prescription updated successfully
 *       400:
 *         description: Validation errors or file upload failed
 *       404:
 *         description: Prescription not found
 *       500:
 *         description: Server error
 */
router.put("/update/:prescriptionId", verifyToken, updatePrescription);

/**
 * @swagger
 * /api/prescription/all:
 *   get:
 *     summary: Get all prescriptions
 *     tags: [Prescriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Prescriptions retrieved successfully
 *       500:
 *         description: Server error
 */
router.get("/all", verifyToken, getAllPrescriptions);

/**
 * @swagger
 * /api/prescription/{prescriptionId}:
 *   get:
 *     summary: Get a prescription by ID
 *     tags: [Prescriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: prescriptionId
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the prescription to retrieve
 *     responses:
 *       200:
 *         description: Prescription retrieved successfully
 *       404:
 *         description: Prescription not found
 *       500:
 *         description: Server error
 */
router.get("/:prescriptionId", verifyToken, getPrescriptionById);

export default router;