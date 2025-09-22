import { getCompanyDatabase } from "../../config/database.js";
import logger from "../../config/logger.js";
import OrderModel from "./orderModel.js";
import _default from "../../utils/responseFormatter.js";
import { validationResult } from "express-validator";

const { errorResponse, successResponse } = _default;

/**
 * Create a new Order
 */
export const createOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
  }

  let companyDb;
  try {
    companyDb = await getCompanyDatabase(req.companyCode);
    const orderModel = new OrderModel(companyDb);
    const createdBy = req.user.userId;

    const { orderDate, prescriptionId, customerId, branchId, payMethodId, totalProductCost, totalDiscount, totalSale, items = [] } = req.body;

    // Corrected property names
    const orderData = {
      orderDate,
      prescriptionId,
      customerId,
      branchId,
      payMethodId,
      totalProductCost,
      totalDiscount,
      totalSale,
      createdBy,
      details: items,
    };

    const orderId = await orderModel.createOrder(orderData);

    return res.status(201).json(successResponse({ orderId }, "Order created successfully"));
  } catch (err) {
    logger.error(err.message);
    return res.status(400).json(errorResponse([{ msg: err.message }], "Error creating Order"));
  }
};

/**
 * Update an existing Order
 */
export const updateOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errorResponse(errors.array(), "Validation errors"));
  }

  let companyDb;
  try {
    companyDb = await getCompanyDatabase(req.companyCode);
    const orderModel = new OrderModel(companyDb);
    const updatedBy = req.user.userId;
    const { orderId } = req.params;
    const { orderDate, prescriptionId, customerId, branchId, payMethodId, totalProductCost, totalDiscount, totalSale, items = [] } = req.body;

    // Corrected property names
    const orderData = {
      orderId,
      orderDate,
      prescriptionId,
      customerId,
      branchId,
      payMethodId,
      totalProductCost,
      totalDiscount,
      totalSale,
      updatedBy,
      details: items,
    };
    //console.log(orderData);
    await orderModel.updateOrder(orderId, orderData);

    return res.status(200).json(successResponse({}, "Order updated successfully"));
  } catch (err) {
    logger.error(err.message);
    return res.status(400).json(errorResponse([{ msg: err.message }], "Error updating Order"));
  }

};

/**
 * Get all Orders
 */
export const getOrders = async (req, res) => {
  let companyDb;
  try {
    companyDb = await getCompanyDatabase(req.companyCode);
    const orderModel = new OrderModel(companyDb);
    const orders = await orderModel.getOrders();

    return res.status(200).json(successResponse(orders, "Orders retrieved successfully"));
  } catch (err) {
    logger.error(err.message);
    return res.status(400).json(errorResponse([{ msg: err.message }], "Error retrieving Orders"));
  }
};

/**
 * Get a single Order
 */
export const getOrder = async (req, res) => {
  let companyDb;
  try {
    companyDb = await getCompanyDatabase(req.companyCode);
    const orderModel = new OrderModel(companyDb);
    const { orderId } = req.params;
    const order = await orderModel.getOrder(orderId);

    return res.status(200).json(successResponse(order, "Order retrieved successfully"));
  } catch (err) {
    logger.error(err.message);
    return res.status(400).json(errorResponse([{ msg: err.message }], "Error retrieving Order"));
  }
};

/**
 * Get all orders by branchId
 */
// export const getOrdersByBranch = async (req, res) => {
//   let companyDb;
//   try {
//     companyDb = await getCompanyDatabase(req.companyCode);
//     const orderModel = new OrderModel(companyDb);
//     const { branchId } = req.params;
//     const rows = await orderModel.getOrdersByBranch(branchId);

//     return res.status(200).json(successResponse(orders: rows, "Orders retrieved successfully"));
//   } catch (err) {
//     logger.error(err.message);
//     return res.status(400).json(errorResponse([{ msg: err.message }], "Error retrieving Orders"));
//   }
// };
export const getOrdersByBranch = async (req, res) => {
    let companyDb;
    try {
      companyDb = await getCompanyDatabase(req.companyCode);
      const orderModel = new OrderModel(companyDb);
      const { branchId } = req.params;
  
    const rows = await orderModel.getOrdersByBranch(branchId);
      return res.status(200).json(successResponse({ orders: rows }, "Orders retrieved successfully"));
    } catch (err) {
      logger.error(err.message);
      return res.status(400).json(errorResponse([{ msg: err.message }], "Error retrieving Orders"));
    }
  };
  