import { masterDb } from "../../config/database.js";
import SysUserModel from "./sysUserModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";
import { encrypt, compareEncrypted } from "../../utils/encryption.js";

const { errorResponse, successResponse } = _default;

/**
 * Create a new user
 */
export const createUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }
    try {
        const sysUserModel = new SysUserModel(masterDb);
        
        // Get the last userId
        const lastUserId = await sysUserModel.getLastUserId();
        let newUserId = 'UserID-1';
        if (lastUserId) {
            const lastId = parseInt(lastUserId.replace('CeylonxID-', ''), 10);
            newUserId = `UserID-${lastId + 1}`;
        }
        const password = await encrypt(req.body.password);
        //const createdBy = req.user.userId;
        const details = { ...req.body, userId: newUserId, password };

        // Create the user
        const insertId = await sysUserModel.createUser(details);

        return res.status(201).json(successResponse({ insertId }, "User created successfully"));
    } catch (err) {
        // console.error(`Error creating user: ${err.message}`);
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update user details
 */
export const updateUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }
    try {
        const sysUserModel = new SysUserModel(masterDb);

        const userId = req.params.userId;
        const updatedBy = req.user.userId;
        const details = { ...req.body, updatedBy }; // directly using the request body because the validation has already been done

        // Update the user
        const affectedRows = await sysUserModel.updateUser(userId, details);

        return res.status(200).json(successResponse({ affectedRows }, "User updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get user by id
 */
export const getUserById = async (req, res) => {
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }
    try {
        const sysUserModel = new SysUserModel(masterDb);

        const userId = req.params.userId;
        // parameter should be like CeylonxID-1, CeylonxID-2, etc
        if (!userId.startsWith('CeylonxID-')) {
            return res.status(400).json(errorResponse(new Error("Invalid user ID")));
        }

        // Get the user
        const user = await sysUserModel.getUserById(userId);

        return res.status(200).json(successResponse({ user }, "User retrieved successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all users
 */
export const getAllUsers = async (req, res) => {
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }
    try {
        const sysUserModel = new SysUserModel(masterDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Get all users
        const { rows, totalRecords } = await sysUserModel.getAllUsers(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(successResponse(
            { users: rows, totalRecords },
            `users retrieved successfully`,
            { pagination: { totalRecords, totalPages, currentPage: page, pageSize } }
        ));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Update user password
 */
export const updatePassword = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }
    if (!masterDb) {
        return res.status(500).json(errorResponse(new Error("Master database not initialized")));
    }
    try {
        const sysUserModel = new SysUserModel(masterDb);

        const email = req.body.email;
        const password = req.body.password;
        const updatedBy = req.user.userId;
        console.log("updated userID:", updatedBy);
        // check if user exists
        const user = await sysUserModel.getUserByEmail(email);
        if (!user) {
            return res.status(400).json(errorResponse(new Error("User not found")));
        }
        // encrypt the password
        const encryptedPassword = await encrypt(password);
        // Update the user password
        const affectedRows = await sysUserModel.updatePassword(email, encryptedPassword, updatedBy);

        return res.status(200).json(successResponse({ affectedRows }, "Password updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};