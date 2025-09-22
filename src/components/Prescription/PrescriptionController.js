import fs from "fs";
//import { uploadFileToDrive } from "../../services/googleDriveService.js";
import { createFolder, uploadFileToDrive } from "../../services/googleDriveConfig.js";
import { getCompanyDatabase } from "../../config/database.js";
import PrescriptionModel from "./PrescriptionModel.js";
import BranchModel from "../Branch/branchModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";
import multer from "multer";

const { errorResponse, successResponse } = _default;
const upload = multer({ dest: "uploads/" }).single("image");

export const createPrescription = async (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json(errorResponse("File upload failed"));
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
        }

        let companyDb;
        try {
            companyDb = await getCompanyDatabase(req.companyCode);
            const prescriptionModel = new PrescriptionModel(companyDb);
            const branchModel = new BranchModel(companyDb);

            const { branchId, customerId, doctorName, prescriptionDate, patientName, patientAge, details } = req.body;
            const imageFile = req.file;

            if (!imageFile) {
                return res.status(400).json(errorResponse("Image file is required"));
            }

            // Get the branch's Google Drive folder ID
            const branch = await branchModel.getBranchById(branchId);
            if (!branch) {
                return res.status(404).json(errorResponse("Branch not found"));
            }

            // Check or create the folder
            let folderId = branch.driveFolderId;
            if (!folderId || folderId === 'undefined') {
                folderId = await createFolder(branchId);
                if (!folderId) {
                    return res.status(400).json(errorResponse(`Failed to create drive folder for branch: ${branchId}`));
                }
                // Update the branch with the new folder ID
                folderId = await prescriptionModel.updateBranchDriveFolderId(branchId, folderId);
            }

            // Upload the image to Google Drive
            const driveImgLink = await uploadFileToDrive(imageFile, folderId);

            // Generate prescription ID
            const lastPrescriptionId = await prescriptionModel.getLastPrescriptionId();
            let newPrescriptionId = 'PresID-1';
            if (lastPrescriptionId) {
                const lastId = parseInt(lastPrescriptionId.replace('PresID-', ''), 10);
                newPrescriptionId = `PresID-${lastId + 1}`;
            }

            // Create the prescription
            const data = {
                prescriptionId: newPrescriptionId,
                branchId,
                customerId,
                doctorName,
                prescriptionDate,
                patientName,
                patientAge,
                driveImgLink,
                details,
                createdBy: req.user.userId,
            };

            const result = await prescriptionModel.createPrescription(data);

            // Delete the temporary file
            //fs.unlinkSync(imageFile.path);

            return res.status(201).json(successResponse(result, "Prescription created successfully"));
        } catch (err) {
            return res.status(400).json(errorResponse(new Error(err.message)));
        }
    });
};

/**
 * Update an existing prescription record.
 */
export const updatePrescription = async (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(400).json(errorResponse("File upload failed"));
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
        }

        let companyDb;
        try {
            companyDb = await getCompanyDatabase(req.companyCode);
            const prescriptionModel = new PrescriptionModel(companyDb);
            const branchModel = new BranchModel(companyDb);

            const { prescriptionId } = req.params;
            const { branchId, customerId, doctorName, prescriptionDate, patientName, patientAge, details } = req.body;
            const imageFile = req.file;

            // Get the existing prescription
            const existingPrescription = await prescriptionModel.getPrescriptionById(prescriptionId);
            if (!existingPrescription) {
                return res.status(404).json(errorResponse("Prescription not found"));
            }

            let driveImgLink = existingPrescription.driveImgLink;

            // If a new image is uploaded, update the Google Drive file
            if (imageFile) {
                // Get the branch's Google Drive folder ID
                const branch = await branchModel.getBranchById(branchId);
                if (!branch) {
                    return res.status(404).json(errorResponse("Branch not found"));
                }

                // Check or create the folder
                let folderId = branch.driveFolderId;
                if (!folderId || folderId === 'undefined') {
                    folderId = await createFolder(branchId);
                    if (!folderId) {
                        return res.status(400).json(errorResponse(`Failed to create drive folder for branch: ${branchId}`));
                    }
                    // Update the branch with the new folder ID
                    folderId = await prescriptionModel.updateBranchDriveFolderId(branchId, folderId);
                }

                // Upload the new image to Google Drive
                driveImgLink = await uploadFileToDrive(imageFile, folderId);

                // Delete the temporary file
                fs.unlinkSync(imageFile.path);
            }

            // Update the prescription
            const data = {
                prescriptionId,
                branchId,
                customerId,
                doctorName,
                prescriptionDate,
                patientName,
                patientAge,
                driveImgLink,
                details,
                updatedBy: req.user.userId,
            };

            const result = await prescriptionModel.updatePrescription(data);

            return res.status(200).json(successResponse(result, "Prescription updated successfully"));
        } catch (err) {
            return res.status(400).json(errorResponse(new Error(err.message)));
        }
    });
};

/**
 * Get all prescription records.
 */
export const getAllPrescriptions = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const prescriptionModel = new PrescriptionModel(companyDb);

        // Get all prescription records
        const prescriptions = await prescriptionModel.getAllPrescriptions();

        return res.status(200).json(successResponse(prescriptions, "Prescriptions retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get a prescription record by ID.
 */
export const getPrescriptionById = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const prescriptionModel = new PrescriptionModel(companyDb);

        const prescriptionId = req.params.prescriptionId;

        // Get the prescription record
        const prescription = await prescriptionModel.getPrescriptionById(prescriptionId);

        if (!prescription) {
            return res.status(404).json(errorResponse(new Error("Prescription not found")));
        }

        return res.status(200).json(successResponse(prescription, "Prescription retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};