// import { getCompanyDatabase } from "../../config/database.js";
// import CustomerModel from "./customerModel.js";
// import _default from "../../utils/responseFormatter.js";
// import { validationResult } from "express-validator";

// const { errorResponse, successResponse } = _default;

// /**
//  * Create a new customer
//  */
// export const createNewCustomer = async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//         return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
//     }

//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const customerModel = new CustomerModel(companyDb);

//         // Get the last customerId
//         const lastCustomerId = await customerModel.getLastCustomerId();
//         let newCustomerId = 'CustomerID-1';
//         if (lastCustomerId) {
//             const lastId = parseInt(lastCustomerId.replace('CustomerID-', ''), 10);
//             newCustomerId = `CustomerID-${lastId + 1}`;
//         }

//         const createdBy = req.user.userId;
//         const details = { ...req.body, customerId: newCustomerId, createdBy };

//         // Create the customer
//         const insertId = await customerModel.createCustomer(details);

//         return res.status(201).json(successResponse({ insertId }, "Customer created successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
// };

// /**
//  * Update customer details
//  */
// export const updateCustomer = async (req, res) => {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//         return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
//     }

//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const customerModel = new CustomerModel(companyDb);

//         const customerId = req.params.customerId;
//         const updatedBy = req.user.userId;
//         const details = { ...req.body, updatedBy };

//         // Update the customer
//         const affectedRows = await customerModel.updateCustomer(customerId, details);

//         return res.status(200).json(successResponse({ affectedRows }, "Customer updated successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
// };

// /**
//  * Get customer by id
//  */
// export const getCustomerById = async (req, res) => {
//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const customerModel = new CustomerModel(companyDb);
//         const customerId = req.params.customerId;

//         // Get the customer
//         const customer = await customerModel.getCustomerById(customerId);

//         return res.status(200).json(successResponse(customer, "Customer retrieved successfully"));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }
// };

// /**
//  * Get all customers
//  */

// export const getAllCustomers = async (req, res) => {
//     let companyDb;
//     try {
//         companyDb = await getCompanyDatabase(req.companyCode);
//         const customerModel = new CustomerModel(companyDb);
//         const page = parseInt(req.query.page, 10) || 1;
//         const pageSize = parseInt(req.query.pageSize, 10) || 10;

//         // Get all customers
//         const { rows, totalRecords } = await customerModel.getAllCustomers(page, pageSize);
//         const totalPages = Math.ceil(totalRecords / pageSize);

//         return res.status(200).json(successResponse(
//             { customers: rows }, 
//             "Customers retrieved successfully",
//             { totalRecords, totalPages, currentPage: page, pageSize }
//         ));
//     } catch (err) {
//         return res.status(400).json(errorResponse(new Error(err.message)));
//     }

// };
import CustomerModel from "./customerModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new customer
 */
export const createNewCustomer = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    try {
        const customerModel = new CustomerModel(req.companyDb);

        // Get the last customerId
        const lastCustomerId = await customerModel.getLastCustomerId();
        let newCustomerId = "CustomerID-1";
        if (lastCustomerId) {
            const lastId = parseInt(lastCustomerId.replace("CustomerID-", ""), 10);
            newCustomerId = `CustomerID-${lastId + 1}`;
        }

        const createdBy = req.user.userId;
        const details = { ...req.body, customerId: newCustomerId, createdBy };

        // Create the customer
        const insertId = await customerModel.createCustomer(details);

        return res.status(201).json(successResponse({ insertId }, "Customer created successfully"));
    } catch (err) {
        console.error(`Error creating customer: ${err.message}`);
        return res.status(400).json(errorResponse(err.message));
    }
};

/**
 * Update customer details
 */
export const updateCustomer = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
    }

    try {
        const customerModel = new CustomerModel(req.companyDb);

        const customerId = req.params.customerId;
        const updatedBy = req.user.userId;
        const details = { ...req.body, updatedBy };

        // Update the customer
        const affectedRows = await customerModel.updateCustomer(customerId, details);

        return res.status(200).json(successResponse({ affectedRows }, "Customer updated successfully"));
    } catch (err) {
        console.error(`Error updating customer: ${err.message}`);
        return res.status(400).json(errorResponse(err.message));
    }
};

/**
 * Get customer by ID
 */
export const getCustomerById = async (req, res) => {
    try {
        const customerModel = new CustomerModel(req.companyDb);
        const customerId = req.params.customerId;

        // Get the customer
        const customer = await customerModel.getCustomerById(customerId);

        return res.status(200).json(successResponse(customer, "Customer retrieved successfully"));
    } catch (err) {
        console.error(`Error retrieving customer: ${err.message}`);
        return res.status(400).json(errorResponse(err.message));
    }
};

/**
 * Get all customers
 */
export const getAllCustomers = async (req, res) => {
    try {
        const customerModel = new CustomerModel(req.companyDb);
        const page = parseInt(req.query.page, 10) || 1;
        const pageSize = parseInt(req.query.pageSize, 10) || 10;

        // Get all customers
        const { rows, totalRecords } = await customerModel.getAllCustomers(page, pageSize);
        const totalPages = Math.ceil(totalRecords / pageSize);

        return res.status(200).json(successResponse(
            { customers: rows },
            "Customers retrieved successfully",
            { totalRecords, totalPages, currentPage: page, pageSize }
        ));
    } catch (err) {
        console.error(`Error retrieving customers: ${err.message}`);
        return res.status(400).json(errorResponse(err.message));
    }
};
