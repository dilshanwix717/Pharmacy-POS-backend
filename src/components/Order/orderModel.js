class OrderModel {
    constructor(db) {
        this.db = db;
    }

    // Get last inserted orderId
    async getLastOrderId(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT orderId FROM orders WHERE branchId = ? ORDER BY CAST(SUBSTRING(orderId, 9) AS UNSIGNED) DESC LIMIT 1`,
                [branchId]
            );
            return rows[0]?.orderId || null;
        } catch (err) {
            console.error(`Error fetching getLastOrderId: ${err.message}`);
            throw new Error("Error fetching getLastOrderId");
        }
    }

    // Get last inserted order detailId
    async getLastOrderDetailId(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT detailId FROM order_detail WHERE branchId = ? ORDER BY CAST(SUBSTRING(detailId, 10) AS UNSIGNED) DESC LIMIT 1`,
                [branchId]
            );
            return rows[0]?.detailId || null;
        } catch (err) {
            console.error(`Error fetching getLastOrderDetailId: ${err.message}`);
            throw new Error("Error fetching getLastOrderDetailId");
        }
    }

    // Get inventory by branchId, inventoryId, and productId
    async getInventory(branchId, inventoryId, productId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM inventory WHERE branchId = ? AND inventoryId = ? AND productId = ? AND inventoryStatus = 'active'`,
                [branchId, inventoryId, productId]
            );
            return rows[0] || null;
        } catch (err) {
            console.error(`Error fetching getInventory: ${err.message}`);
            throw new Error("Error fetching getInventory");
        }
    }
    /**
     * ??????????????????????????????????????????????????????????????????????????????????
     */
    async createOrder(orderData) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            const lastOrderId = await this.getLastOrderId(orderData.branchId);
            const lastDetailId = await this.getLastOrderDetailId(orderData.branchId);
    
            let newOrderId = "OrderID-1";
            let newDetailId = "DetailID-1";
    
            if (lastOrderId) {
                const orderIdNumber = parseInt(lastOrderId.split('-')[1]);
                newOrderId = `OrderID-${orderIdNumber + 1}`;
            }
            if (lastDetailId) {
                const detailIdNumber = parseInt(lastDetailId.split('-')[1]);
                newDetailId = `DetailID-${detailIdNumber + 1}`;
            }
    
            // Insert order header
            await connection.query(
                `INSERT INTO orders (orderId, branchId, prescriptionId, customerId, orderDate, totalProductCost, totalDiscount, payMethodId, totalSale, createdBy)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    newOrderId,
                    orderData.branchId,
                    orderData.prescriptionId || null,
                    orderData.customerId,
                    orderData.orderDate,
                    orderData.totalProductCost,
                    orderData.totalDiscount,
                    orderData.payMethodId || null,
                    orderData.totalSale,
                    orderData.createdBy,
                ]
            );

            // Insert order details
            for (const item of orderData.details) {
                await connection.query(
                    `INSERT INTO order_detail (detailId, orderId, branchId, productId, inventoryId, productQty, unitId, productCost, totalDiscounts, sellingPrice, createdBy)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        newDetailId,
                        newOrderId,
                        orderData.branchId,
                        item.productId,
                        item.inventoryId,
                        item.productQty,
                        item.unitId,
                        item.productCost,
                        item.totalDiscounts,
                        item.sellingPrice,
                        orderData.createdBy,
                    ]
                );
                // increment into next iteration
                const detailIdNumber = parseInt(newDetailId.split('-')[1]) + 1;
                newDetailId = `DetailID-${detailIdNumber}`;
            }
    
            // Reduce inventory
            for (const item of orderData.details) {
                const inventory = await this.getInventory(orderData.branchId, item.inventoryId, item.productId);
                if (!inventory) {
                    throw new Error("Inventory not found");
                }
    
                const { productQty, productFreeQty } = inventory;
                const totalStock = productQty + productFreeQty;
    
                if (totalStock < item.productQty) {
                    throw new Error("Insufficient stock");
                }
    
                let remainingQty = item.productQty;
    
                // Reduce from productFreeQty first
                if (productFreeQty > 0) {
                    const freeQtyToReduce = Math.min(remainingQty, productFreeQty);
                    await connection.query(
                        `UPDATE inventory SET productFreeQty = productFreeQty - ? WHERE branchId = ? AND inventoryId = ? AND productId = ?`,
                        [freeQtyToReduce, orderData.branchId, item.inventoryId, item.productId]
                    );
                    remainingQty -= freeQtyToReduce;
                }
    
                // Reduce remaining quantity from productQty
                if (remainingQty > 0) {
                    await connection.query(
                        `UPDATE inventory SET productQty = productQty - ? WHERE branchId = ? AND inventoryId = ? AND productId = ?`,
                        [remainingQty, orderData.branchId, item.inventoryId, item.productId]
                    );
                }
            }
    
            await connection.commit();
            return { success: true, orderId: newOrderId };
        } catch (err) {
            await connection.rollback();
            console.error(`Error creating order: ${err.message}`);
            throw new Error(`Error creating order: ${err.message}`);
        } finally {
            await connection.release();
        }
    }
    /**
     * Update order
     */
    async updateOrder(orderId, orderData) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            // Fetch existing order details
            const [existingDetails] = await connection.query(
                `SELECT * FROM order_detail WHERE orderId = ?`,
                [orderId]
            );
    
            // Restore inventory for existing items
            for (const item of existingDetails) {
                await connection.query(
                    `UPDATE inventory 
                     SET productQty = productQty + ?, productFreeQty = productFreeQty + ?
                     WHERE branchId = ? AND inventoryId = ? AND productId = ?`,
                    [item.productQty, 0, orderData.branchId, item.inventoryId, item.productId]
                );
            }
    
            // Set orderStatus and detailsStatus to "Completed" if payMethodId is provided
            let orderStatus = orderData.orderStatus || "Pending"; // Default to "Pending" if not provided
            let detailStatus = "Pending"; // Default status for order details
    
            if (orderData.payMethodId) {
                orderStatus = "Completed";
                detailStatus = "Completed";
            }
    
            // Update order header
            await connection.query(
                `UPDATE orders 
                 SET prescriptionId = ?, customerId = ?, orderDate = ?, totalProductCost = ?, totalDiscount = ?, payMethodId = ?, totalSale = ?, orderStatus = ?, updatedBy = ?
                 WHERE orderId = ? AND branchId = ?`,
                [
                    orderData.prescriptionId || null,
                    orderData.customerId,
                    orderData.orderDate,
                    orderData.totalProductCost,
                    orderData.totalDiscount,
                    orderData.payMethodId,
                    orderData.totalSale,
                    orderStatus, // Updated orderStatus
                    orderData.updatedBy,
                    orderId, // Use orderId from the parameter
                    orderData.branchId,
                ]
            );
    
            // Delete old order details
            await connection.query(`DELETE FROM order_detail WHERE orderId = ?`, [orderId]);
    
            let newDetailId = "DetailID-1";
            const lastDetailId = await this.getLastOrderDetailId(orderData.branchId);
            if (lastDetailId) {
                const detailIdNumber = parseInt(lastDetailId.split('-')[1]);
                newDetailId = `DetailID-${detailIdNumber + 1}`;
            }
    
            // Insert new order details with detailsStatus
            for (const item of orderData.details) {
                const lastDetailId = await this.getLastOrderDetailId(orderData.branchId);
                if (lastDetailId) {
                    const detailIdNumber = parseInt(lastDetailId.split('-')[1]);
                    newDetailId = `DetailID-${detailIdNumber + 1}`;
                }
    
                await connection.query(
                    `INSERT INTO order_detail (detailId, orderId, branchId, productId, inventoryId, productQty, unitId, productCost, totalDiscounts, sellingPrice, updatedBy, detailStatus)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        newDetailId,
                        orderId, // Use orderId from the parameter
                        orderData.branchId,
                        item.productId,
                        item.inventoryId,
                        item.productQty,
                        item.unitId,
                        item.productCost,
                        item.totalDiscounts,
                        item.sellingPrice,
                        orderData.updatedBy,
                        detailStatus, // Updated detailsStatus
                    ]
                );
    
                // Increment into next iteration
                const detailIdNumber = parseInt(newDetailId.split('-')[1]) + 1;
                newDetailId = `DetailID-${detailIdNumber}`;
            }
    
            // Deduct inventory based on new order details
            for (const item of orderData.details) {
                const inventory = await this.getInventory(orderData.branchId, item.inventoryId, item.productId);
                if (!inventory) {
                    throw new Error("Inventory not found");
                }
    
                const { productQty, productFreeQty } = inventory;
                const totalStock = productQty + productFreeQty;
    
                if (totalStock < item.productQty) {
                    throw new Error("Insufficient stock");
                }
    
                let remainingQty = item.productQty;
    
                // Reduce from productFreeQty first
                if (productFreeQty > 0) {
                    const freeQtyToReduce = Math.min(remainingQty, productFreeQty);
                    await connection.query(
                        `UPDATE inventory SET productFreeQty = productFreeQty - ? WHERE branchId = ? AND inventoryId = ? AND productId = ?`,
                        [freeQtyToReduce, orderData.branchId, item.inventoryId, item.productId]
                    );
                    remainingQty -= freeQtyToReduce;
                }
    
                // Reduce remaining quantity from productQty
                if (remainingQty > 0) {
                    await connection.query(
                        `UPDATE inventory SET productQty = productQty - ? WHERE branchId = ? AND inventoryId = ? AND productId = ?`,
                        [remainingQty, orderData.branchId, item.inventoryId, item.productId]
                    );
                }
            }
    
            await connection.commit();
            return { success: true, orderId };
        } catch (err) {
            await connection.rollback();
            console.error(`Error updating order: ${err.message}`);
            throw new Error(`Error updating order: ${err.message}`);
        } finally {
            await connection.release();
        }
    }
    // get all orders
    async getOrders() {
        let conn = await this.db.getConnection();
        try {
            // Fetch all orders with their details
            const [rows] = await conn.query(`
                SELECT 
                    o.*, 
                    od.detailId, 
                    od.productId, 
                    od.inventoryId, 
                    od.productQty, 
                    od.unitId, 
                    od.productCost, 
                    od.totalDiscounts, 
                    od.sellingPrice,
                    od.detailStatus
                FROM orders o
                LEFT JOIN order_detail od ON o.orderId = od.orderId AND o.branchId = od.branchId
                ORDER BY o.createdAt DESC
            `);
    
            // Group order details by orderId
            const ordersMap = new Map();
            for (const row of rows) {
                const { orderId, branchId, ...orderData } = row;
    
                if (!ordersMap.has(orderId)) {
                    ordersMap.set(orderId, {
                        ...orderData,
                        orderId,
                        branchId,
                        orderDetails: [],
                    });
                }
    
                if (row.detailId) {
                    ordersMap.get(orderId).orderDetails.push({
                        detailId: row.detailId,
                        productId: row.productId,
                        inventoryId: row.inventoryId,
                        productQty: row.productQty,
                        unitId: row.unitId,
                        productCost: row.productCost,
                        totalDiscounts: row.totalDiscounts,
                        sellingPrice: row.sellingPrice,
                        detailStatus: row.detailStatus,
                    });
                }
            }
    
            // Convert the map to an array of orders
            return Array.from(ordersMap.values());
        } catch (err) {
            console.error(`Error fetching getOrders: ${err.message}`);
            throw new Error("Error fetching getOrders");
        } finally {
            if(conn) conn.release();
        }
    }
    async getOrdersByBranch(branchId) {
        try {
            // Fetch orders for a specific branch with their details
            const [rows] = await this.db.query(`
                SELECT 
                    o.*, 
                    od.detailId, 
                    od.productId, 
                    od.inventoryId, 
                    od.productQty, 
                    od.unitId, 
                    od.productCost, 
                    od.totalDiscounts, 
                    od.sellingPrice,
                    od.detailStatus
                FROM orders o
                LEFT JOIN order_detail od ON o.orderId = od.orderId AND o.branchId = od.branchId
                WHERE o.branchId = ?
                ORDER BY o.createdAt DESC
            `, [branchId]);
    
            // Group order details by orderId
            const ordersMap = new Map();
            for (const row of rows) {
                const { orderId, branchId, ...orderData } = row;
    
                if (!ordersMap.has(orderId)) {
                    ordersMap.set(orderId, {
                        ...orderData,
                        orderId,
                        branchId,
                        orderDetails: [],
                    });
                }
    
                if (row.detailId) {
                    ordersMap.get(orderId).orderDetails.push({
                        detailId: row.detailId,
                        productId: row.productId,
                        inventoryId: row.inventoryId,
                        productQty: row.productQty,
                        unitId: row.unitId,
                        productCost: row.productCost,
                        totalDiscounts: row.totalDiscounts,
                        sellingPrice: row.sellingPrice,
                        detailStatus: row.detailStatus,
                    });
                }
            }
    
            // Convert the map to an array of orders
            return Array.from(ordersMap.values());
        } catch (err) {
            console.error(`Error fetching getOrdersByBranch: ${err.message}`);
            throw new Error("Error fetching getOrdersByBranch");
        }
    }
    async getOrder(orderId) {
        try {
            // Fetch a specific order with its details
            const [rows] = await this.db.query(`
                SELECT 
                    o.*, 
                    od.detailId, 
                    od.productId, 
                    od.inventoryId, 
                    od.productQty, 
                    od.unitId, 
                    od.productCost, 
                    od.totalDiscounts, 
                    od.sellingPrice,
                    od.detailStatus
                FROM orders o
                LEFT JOIN order_detail od ON o.orderId = od.orderId AND o.branchId = od.branchId
                WHERE o.orderId = ?
            `, [orderId]);
    
            if (rows.length === 0) {
                throw new Error("Order not found");
            }
    
            // Group order details
            const order = {
                orderId: rows[0].orderId,
                branchId: rows[0].branchId,
                prescriptionId: rows[0].prescriptionId,
                customerId: rows[0].customerId,
                orderDate: rows[0].orderDate,
                totalProductCost: rows[0].totalProductCost,
                totalDiscount: rows[0].totalDiscount,
                payMethodId: rows[0].payMethodId,
                totalSale: rows[0].totalSale,
                createdBy: rows[0].createdBy,
                createdAt: rows[0].createdAt,
                orderDetails: [],
            };
    
            for (const row of rows) {
                if (row.detailId) {
                    order.orderDetails.push({
                        detailId: row.detailId,
                        productId: row.productId,
                        inventoryId: row.inventoryId,
                        productQty: row.productQty,
                        unitId: row.unitId,
                        productCost: row.productCost,
                        totalDiscounts: row.totalDiscounts,
                        sellingPrice: row.sellingPrice,
                        detailStatus: row.detailStatus,
                    });
                }
            }
    
            return order;
        } catch (err) {
            console.error(`Error fetching getOrder: ${err.message}`);
            throw new Error("Error fetching getOrder");
        }
    }
    
}

export default OrderModel;