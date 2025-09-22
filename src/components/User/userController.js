import { getCompanyDatabase } from "../../config/database.js";
import UserModel from "./userModel.js";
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
    
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.body.companyCode);
        const userModel = new UserModel(companyDb);
        
        // Get the last userId
        const lastUserId = await userModel.getLastUserId();
        let newUserId = 'UserID-1';
        if (lastUserId) {
            const lastId = parseInt(lastUserId.replace('UserID-', ''), 10);
            newUserId = `UserID-${lastId + 1}`;
        }
        const password = await encrypt(req.body.password);
        //const createdBy = req.user.userId;
        const details = { ...req.body, userId: newUserId, password };

        // Create the user
        const insertId = await userModel.createUser(details);

        return res.status(201).json(successResponse({ insertId }, "User created successfully"));
    } catch (err) {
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

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const userModel = new UserModel(companyDb);

        const userId = req.params.userId;
        const updatedBy = req.user.userId;
        const details = { ...req.body, updatedBy }; // directly using the request body because the validation has already been done

        // Update the user
        const affectedRows = await userModel.updateUser(userId, details);

        return res.status(200).json(successResponse({ affectedRows }, "User updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get user by id
 */
export const getUserById = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const userModel = new UserModel(companyDb);

        const userId = req.params.userId;

        // Get the user
        const user = await userModel.getUserById(userId);

        return res.status(200).json(successResponse(user));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};

/**
 * Get all users
 */
export const getAllUsers = async (req, res) => {
    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const userModel = new UserModel(companyDb);

        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Get all users
        const { rows, totalRecords } = await userModel.getAllUsers(page, pageSize);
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

    let companyDb;
    try {
        companyDb = await getCompanyDatabase(req.companyCode);
        const userModel = new UserModel(companyDb);

        const email = req.body.email;
        const password = req.body.password;
        const updatedBy = req.user.userId;
        // check if user exists
        const user = await userModel.getUserByEmail(email);
        if (!user) {
            return res.status(400).json(errorResponse(new Error("User not found")));
        }
        // encrypt the password
        const encryptedPassword = await encrypt(password);
        // Update the user password
        const affectedRows = await userModel.updatePassword(email, encryptedPassword, updatedBy);

        return res.status(200).json(successResponse({ affectedRows }, "Password updated successfully"));
    } catch (err) {
        return res.status(400).json(errorResponse(new Error(err.message)));
    }
};