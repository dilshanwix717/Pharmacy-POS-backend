class GRNModel {
    constructor(db) {
        this.db = db;
    }
    /**
     * Get last inserted Stock Insert Transaction Header ID
     */
    async getLastInsertedSithId(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT headerId FROM stock_insert_transaction_header WHERE branchId = ? ORDER BY CAST(SUBSTRING(headerId, 8) AS UNSIGNED) DESC LIMIT 1`,
            [branchId]
        );
            return rows[0]?.headerId || null;
        } catch (err) {
            console.error(`Error fetching last inserted sithId: ${err.message}`);
            throw new Error("Error fetching last inserted sithId");
        }
    }
    /**
     * Get last inserted Stock Insert Transaction Code (GRN ID)
     */
    async getLastInsertedTransactionCode(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT transactionCode FROM stock_insert_transaction_header WHERE branchId = ? ORDER BY CAST(SUBSTRING(transactionCode, 7) AS UNSIGNED) DESC LIMIT 1`,
                [branchId]
            );
            return rows[0]?.transactionCode || null;
        } catch (err) {
            console.error(`Error fetching last inserted transactionCode: ${err.message}`);
            throw new Error("Error fetching last inserted transactionCode");
        }
    }
    /**
     * Get last inserted Stock Insert Transaction Detail ID
     */
    async getLastInsertedSitdId(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT transactionId FROM stock_insert_transactions_detail WHERE branchId = ? ORDER BY CAST(SUBSTRING(transactionId, 8) AS UNSIGNED) DESC LIMIT 1`,
                [branchId]
            );
            return rows[0]?.transactionId || null;
        } catch (err) {
            console.error(`Error fetching last inserted sitdId: ${err.message}`);
            throw new Error("Error fetching last inserted sitdId");
        }
    }
    /**
     * Get last inserted Inventory ID
     */
    async getLastInsertedInventoryId(branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT inventoryId FROM inventory WHERE branchId = ? ORDER BY CAST(SUBSTRING(inventoryId, 13) AS UNSIGNED) DESC LIMIT 1`,
                [branchId]
            );
            return rows[0]?.inventoryId || null;
        } catch (err) {
            console.error(`Error fetching last inserted inventoryId: ${err.message}`);
            throw new Error("Error fetching last inserted inventoryId");
        }
    }
    /**
     * 
     * @param {*} detail 
     * @returns {Object} { weightedAverageCost, productTotalCost, sellingPrice }
     */
    async calculateProductCost(detail) {
        detail.discountPercentage = parseFloat(detail.discountPercentage) || 0.00;
        detail.discountFixedAmount = parseFloat(detail.discountFixedAmount) || 0.00;
        detail.specialDiscount = parseFloat(detail.specialDiscount) || 0.00;
        detail.otherExpenses = parseFloat(detail.otherExpenses) || 0.00;

        const weightedAverageCost = ((detail.unitCost * detail.productQty) / (detail.productQty + detail.productFreeQty)).toFixed(2);

        let productTotalCost = (detail.unitCost * detail.productQty) + detail.otherExpenses;
        if (detail.discountPercentage) {
            const discountValue = ((detail.unitCost * detail.productQty) * (detail.discountPercentage / 100)).toFixed(2);
            productTotalCost -= discountValue;
        }
        productTotalCost -= detail.discountFixedAmount;
        productTotalCost -= detail.specialDiscount;
        productTotalCost = parseFloat(productTotalCost.toFixed(2));

        const sellingPrice = productTotalCost / (detail.productQty + detail.productFreeQty);

        return { weightedAverageCost, productTotalCost };
    }

    /**
     * * Create a new GRN
     * ! API endpoint: POST /api/grn/create
     */
    // Create a new GRN and insert products to inventory
    async createGRN(grnData) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            // Fetch last inserted IDs once
            const lastInsertedSithId = await this.getLastInsertedSithId(grnData.branchId);
            const lastInsertedTransactionCode = await this.getLastInsertedTransactionCode(grnData.branchId);
            const lastInsertedSitdId = await this.getLastInsertedSitdId(grnData.branchId);
            const lastInsertedInventoryId = await this.getLastInsertedInventoryId(grnData.branchId);
    
            let newSITHID = 'SITHID-1';
            let newTransactionCode = 'GRNID-1';
            let newSITDID = 'SITDID-1';
            let newInventoryId = 'InventoryID-1';
    
            if (lastInsertedSithId) {
                const sithIdNumber = parseInt(lastInsertedSithId.split('-')[1]);
                newSITHID = `SITHID-${sithIdNumber + 1}`;
            }
            if (lastInsertedTransactionCode) {
                const transactionCodeNumber = parseInt(lastInsertedTransactionCode.split('-')[1]);
                newTransactionCode = `GRNID-${transactionCodeNumber + 1}`;
            }
            if (lastInsertedSitdId) {
                const sitdIdNumber = parseInt(lastInsertedSitdId.split('-')[1]);
                newSITDID = `SITDID-${sitdIdNumber + 1}`;
            }
            if (lastInsertedInventoryId) {
                const inventoryIdNumber = parseInt(lastInsertedInventoryId.split('-')[1]);
                newInventoryId = `InventoryID-${inventoryIdNumber + 1}`;
            }
    
            // Insert stock transaction header
            await connection.query(
                `INSERT INTO stock_insert_transaction_header (headerId, transactionCode, transactionDate, distributorId, branchId, payMethodId, totalCost, totalDiscounts, createdBy) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [newSITHID, newTransactionCode, grnData.transactionDate, grnData.distributorId, grnData.branchId, grnData.payMethodId, grnData.totalCost, grnData.totalDiscounts, grnData.createdBy]
            );
    
            // Process GRN details
            for (const detail of grnData.details) {
                const costData = await this.calculateProductCost(detail);
    
                // Get the product details
                const [product] = await connection.query(
                    `SELECT * FROM product WHERE productId = ?`,
                    [detail.productId]
                );
                if (product.length === 0) {
                    throw new Error(`Product ${detail.productId} not found`);
                }
    
                // Get discount details
                const [discounts] = await connection.query(
                    `SELECT * FROM product_discounts WHERE productId = ?`,
                    [detail.productId]
                );
    
                // Set default discount values if no discounts are found or if any discount field is null
                const defaultDiscounts = {
                    discountPercentage: 0.00,
                    discountFixedAmount: 0.00,
                    specialDiscount: 0.00,
                    otherExpenses: 0.00
                };
    
                const discount = discounts.length > 0 ? discounts[0] : defaultDiscounts;
    
                // Ensure no null values in discounts
                discount.discountPercentage = discount.discountPercentage || 0.00;
                discount.discountFixedAmount = discount.discountFixedAmount || 0.00;
                discount.specialDiscount = discount.specialDiscount || 0.00;
                discount.otherExpenses = discount.otherExpenses || 0.00;
    
                // Insert stock transaction detail
                await connection.query(
                    `INSERT INTO stock_insert_transactions_detail (headerId, transactionId, transactionCode, transactionDate, branchId, productId, unitCost, weightedAverageCost, productQty, unitId, productFreeQty, stripSize, packSize, productTotalCost, expireDate, batchNumber, discountPercentage, discountFixedAmount, specialDiscount, otherExpenses, sellingPrice, inventoryId, createdBy) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [newSITHID, newSITDID, newTransactionCode, grnData.transactionDate, grnData.branchId, detail.productId, detail.unitCost, costData.weightedAverageCost, detail.productQty, product[0].unitId, detail.productFreeQty, detail.stripSize, detail.packSize, costData.productTotalCost, detail.expireDate, detail.batchNumber, detail.discountPercentage, detail.discountFixedAmount, detail.specialDiscount, detail.otherExpenses, detail.sellingPrice, newInventoryId, grnData.createdBy]
                );
    
                // Insert into inventory
                await connection.query(
                    `INSERT INTO inventory (inventoryId, branchId, productId, unitCost, weightedAverageCost, productQty, unitId, productFreeQty, stripSize, packSize, manufactureDate, expireDate, batchNumber, discountPercentage, discountFixedAmount, specialDiscount, otherExpenses, productTotalCost, sellingPrice, createdBy) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [newInventoryId, grnData.branchId, detail.productId, detail.unitCost, costData.weightedAverageCost, detail.productQty, product[0].unitId, detail.productFreeQty, detail.stripSize, detail.packSize, detail.manufactureDate, detail.expireDate, detail.batchNumber, discount.discountPercentage, discount.discountFixedAmount, discount.specialDiscount, discount.otherExpenses, costData.productTotalCost, detail.sellingPrice, grnData.createdBy]
                );
    
                // Increment for the next loop iteration
                const sitdIdNumber = parseInt(newSITDID.split('-')[1]) + 1;
                const inventoryIdNumber = parseInt(newInventoryId.split('-')[1]) + 1;
                newSITDID = `SITDID-${sitdIdNumber}`;
                newInventoryId = `InventoryID-${inventoryIdNumber}`;
            }
    
            await connection.commit();
            return { success: true, message: "GRN created successfully", headerId: newSITHID };
        } catch (error) {
            await connection.rollback();
            console.error(`Error creating GRN: ${error.message}`);
            throw new Error(`Transaction failed: ${error.message}`);
        } finally {
            connection.release();
        }
    }
    /**
     * * Check whether the transactionStatus is 'Pending' or not if it is 'Pending' or 'Instalment' then only update the GRN
     * ! API endpoint: PUT /api/grn/update/:transactionCode
     * ? transactionCode: string Ex: GRNID-1
     * @param {*} transactionCode
     * @param {*} branchId 
     */
    async checkTransactionStatus(transactionCode, branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT transactionStatus FROM stock_insert_transaction_header WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, branchId]
            );
            if (!['Pending', 'Instalment'].includes(rows[0].transactionStatus)) {
                throw new Error("Transaction cannot be updated. Only 'Pending' or 'Instalment' transactions can be updated");
            }            
        } catch (err) {
            console.error(`Error checking transaction status: ${err.message}`);
            throw new Error(`Error checking transaction status: ${err.message}`);
        }
    }
    // check whether there is a transaction header with the given transactionCode and branchId
    async checkTransaction(transactionCode, branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM stock_insert_transaction_header WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, branchId]
            );
            if (rows.length === 0) {
                throw new Error("Transaction not found");
            }
        } catch (err) {
            console.error(`Error checking transaction: ${err.message}`);
            throw new Error("Error checking transaction: " + err.message);
        }
    }
    // Update an existing GRN
    async updateGRN(transactionCode, grnData) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            // Check if the transaction exists and is in a valid state for updating
            await this.checkTransaction(transactionCode, grnData.branchId);
            await this.checkTransactionStatus(transactionCode, grnData.branchId);
    
            // Update stock transaction header
            await connection.query(
                `UPDATE stock_insert_transaction_header 
                 SET transactionDate = ?, payMethodId = ?, totalCost = ?, totalDiscounts = ?, updatedBy = ? 
                 WHERE transactionCode = ? AND branchId = ?`,
                [
                    grnData.transactionDate,
                    grnData.payMethodId,
                    grnData.totalCost,
                    grnData.totalDiscounts,
                    grnData.updatedBy,
                    transactionCode,
                    grnData.branchId
                ]
            );
    
            // Fetch inventory IDs and createdBy before deleting stock details
            const [inventoryRows] = await connection.query(
                `SELECT inventoryId, productQty, productFreeQty, createdBy 
                 FROM stock_insert_transactions_detail 
                 WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, grnData.branchId]
            );
            const inventoryIds = inventoryRows.map(row => row.inventoryId);
            const createdByMap = new Map(inventoryRows.map(row => [row.inventoryId, row.createdBy]));
    
            // Delete existing stock details
            await connection.query(
                `DELETE FROM stock_insert_transactions_detail WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, grnData.branchId]
            );
    
            // Delete inventory only if there were previous records
            if (inventoryIds.length > 0) {
                await connection.query(
                    `DELETE FROM inventory WHERE inventoryId IN (?)`,
                    [inventoryIds]
                );
            }
    
            // Fetch last inserted IDs for SITD and Inventory
            const lastInsertedSithId = await this.getLastInsertedSithId(grnData.branchId);
            const lastInsertedSitdId = await this.getLastInsertedSitdId(grnData.branchId);
            const lastInsertedInventoryId = await this.getLastInsertedInventoryId(grnData.branchId);
    
            let newSITDID = lastInsertedSitdId
                ? `SITDID-${parseInt(lastInsertedSitdId.split('-')[1]) + 1}`
                : 'SITDID-1';
            let newInventoryId = lastInsertedInventoryId
                ? `InventoryID-${parseInt(lastInsertedInventoryId.split('-')[1]) + 1}`
                : 'InventoryID-1';
    
            // Insert new details and inventory
            for (const detail of grnData.details) {
                const costData = await this.calculateProductCost(detail);
    
                // Get the product details
                const [product] = await connection.query(
                    `SELECT * FROM product WHERE productId = ?`,
                    [detail.productId]
                );
                if (product.length === 0) {
                    throw new Error(`Product ${detail.productId} not found`);
                }
    
                // Get discount details
                const [discounts] = await connection.query(
                    `SELECT * FROM product_discounts WHERE productId = ?`,
                    [detail.productId]
                );
    
                // Set default discount values if no discounts are found or if any discount field is null
                const defaultDiscounts = {
                    discountPercentage: 0.00,
                    discountFixedAmount: 0.00,
                    specialDiscount: 0.00,
                    otherExpenses: 0.00
                };
    
                const discount = discounts.length > 0 ? discounts[0] : defaultDiscounts;
    
                // Ensure no null values in discounts
                discount.discountPercentage = discount.discountPercentage || 0.00;
                discount.discountFixedAmount = discount.discountFixedAmount || 0.00;
                discount.specialDiscount = discount.specialDiscount || 0.00;
                discount.otherExpenses = discount.otherExpenses || 0.00;
    
                // Preserve the original createdBy value if it exists
                const createdBy = createdByMap.get(newInventoryId) || grnData.updatedBy;
    
                // Insert stock transaction detail
                await connection.query(
                    `INSERT INTO stock_insert_transactions_detail 
                     (headerId, transactionId, transactionCode, transactionDate, branchId, productId, unitCost, weightedAverageCost, productQty, unitId, productFreeQty, stripSize, packSize, productTotalCost, expireDate, batchNumber, discountPercentage, discountFixedAmount, specialDiscount, otherExpenses, sellingPrice, inventoryId, createdBy, updatedBy) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        lastInsertedSithId,
                        newSITDID,
                        transactionCode,
                        grnData.transactionDate,
                        grnData.branchId,
                        detail.productId,
                        detail.unitCost,
                        costData.weightedAverageCost,
                        detail.productQty,
                        product[0].unitId,
                        detail.productFreeQty,
                        detail.stripSize,
                        detail.packSize,
                        costData.productTotalCost,
                        detail.expireDate,
                        detail.batchNumber,
                        detail.discountPercentage,
                        detail.discountFixedAmount,
                        detail.specialDiscount,
                        detail.otherExpenses,
                        detail.sellingPrice,
                        newInventoryId,
                        createdBy, // Use the original createdBy value
                        grnData.updatedBy
                    ]
                );
    
                // Insert inventory record
                await connection.query(
                    `INSERT INTO inventory 
                     (inventoryId, branchId, productId, unitCost, weightedAverageCost, productQty, unitId, productFreeQty, stripSize, packSize, manufactureDate, expireDate, batchNumber, discountPercentage, discountFixedAmount, specialDiscount, otherExpenses, productTotalCost, sellingPrice, createdBy, updatedBy) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        newInventoryId,
                        grnData.branchId,
                        detail.productId,
                        detail.unitCost,
                        costData.weightedAverageCost,
                        detail.productQty,
                        product[0].unitId,
                        detail.productFreeQty,
                        detail.stripSize,
                        detail.packSize,
                        detail.manufactureDate,
                        detail.expireDate,
                        detail.batchNumber,
                        discount.discountPercentage,
                        discount.discountFixedAmount,
                        discount.specialDiscount,
                        discount.otherExpenses,
                        costData.productTotalCost,
                        detail.sellingPrice,
                        createdBy, // Use the original createdBy value
                        grnData.updatedBy
                    ]
                );
    
                // Increment IDs for the next iteration
                newSITDID = `SITDID-${parseInt(newSITDID.split('-')[1]) + 1}`;
                newInventoryId = `InventoryID-${parseInt(newInventoryId.split('-')[1]) + 1}`;
            }
    
            await connection.commit();
            return { success: true, message: "GRN updated successfully" };
        } catch (error) {
            await connection.rollback();
            console.error(`Error updating GRN: ${error.message}`);
            throw new Error(`Transaction failed: ${error.message}`);
        } finally {
            connection.release();
        }
    }
    /**
     * * Return GRN Items back to the distributor and reduce the inventory
     * ! API endpoint: POST /api/grn/return
     * @param {*} transactionCode 
     * @param {*} branchId 
     * @param {*} returnDetails 
     * @param {*} returnedBy 
     * @returns 
     */
    async returnGRN(transactionCode, branchId, returnDetails, returnedBy) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            // Validate if the transaction exists
            const [existingTransaction] = await connection.query(
                `SELECT * FROM stock_insert_transaction_header WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, branchId]
            );
            if (existingTransaction.length === 0) {
                throw new Error("Transaction not found");
            }
    
            // Validate returnDetails
            if (!Array.isArray(returnDetails) || returnDetails.length === 0) {
                throw new Error("Invalid return details");
            }
    
            // Process return details
            for (const detail of returnDetails) {
                // Validate required fields
                if (!detail.productId || !detail.batchNumber || !detail.returnQty || detail.returnQty <= 0) {
                    throw new Error("Invalid return details for product: " + JSON.stringify(detail));
                }
    
                // Fetch current stock
                const [inventory] = await connection.query(
                    `SELECT * FROM inventory WHERE branchId = ? AND productId = ? AND batchNumber = ?`,
                    [branchId, detail.productId, detail.batchNumber]
                );
                if (inventory.length === 0) {
                    throw new Error(`Product ${detail.productId} with batch ${detail.batchNumber} not found in inventory`);
                }
                /**
                 * * Update stock quantity: only reduce the productQty and not the productFreeQty because the 
                 * * productFreeQty is the free quantity given to the pharmacy by the distributor
                 */
                const currentStock = inventory[0];
                if (currentStock.productQty < detail.returnQty) {
                    throw new Error(`Insufficient stock for product ${detail.productId} (batch ${detail.batchNumber})`);
                }
                
                // Update stock quantity
                await connection.query(
                    `UPDATE inventory SET productQty = productQty - ?, inventoryStatus = 'Returned' WHERE inventoryId = ?`,
                    [detail.returnQty, currentStock.inventoryId]
                );

                // Log return transaction
                await connection.query(
                    `INSERT INTO stock_return_transactions (transactionCode, branchId, productId, returnQty, batchNumber, returnedBy, returnDate)
                    VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                    [transactionCode, branchId, detail.productId, detail.returnQty, detail.batchNumber, returnedBy]
                );
            }
    
            await connection.commit();
            return { success: true, message: "GRN return processed successfully" };
        } catch (error) {
            await connection.rollback();
            console.error("Error processing GRN return:", {
                transactionCode,
                branchId,
                returnDetails,
                returnedBy,
                error: error.message,
            });
            throw new Error(`Transaction failed: ${error.message}`);
        } finally {
            if (connection) {
                connection.release();
            }
        }
    }

    /**
     * * Update GRN status
     * ! API endpoint: PUT /api/grn/update/status/:branchId/:transactionCode
     * @param {*} transactionCode 
     * @param {*} branchId 
     * @param {*} status 
     * @param {*} updatedBy 
     * @returns 
     */
    // Update GRN status along with inventory status
    async updateGRNStatus(transactionCode, branchId, status, updatedBy) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
    
            // Check if transaction exists
            await this.checkTransaction(transactionCode, branchId);
    
            // Update stock transaction header
            await connection.query(
                `UPDATE stock_insert_transaction_header SET transactionStatus = ?, updatedBy = ? WHERE transactionCode = ? AND branchId = ?`,
                [status, updatedBy, transactionCode, branchId]
            );
    
            // Update stock transaction details
            await connection.query(
                `UPDATE stock_insert_transactions_detail SET transactionStatus = ?, updatedBy = ? WHERE transactionCode = ? AND branchId = ?`,
                [status, updatedBy, transactionCode, branchId]
            );
    
            // Get inventory IDs
            const [inventoryRows] = await connection.query(
                `SELECT inventoryId FROM stock_insert_transactions_detail WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, branchId]
            );

            if (inventoryRows.length > 0) {
                const inventoryIds = inventoryRows.map(row => row.inventoryId); // Convert to an array of IDs
                if (status.toLowerCase() === "completed" || status.toLowerCase() === "instalment") {
                    const inventoryStatus = "active";
                    // Update inventory status for all retrieved inventory IDs
                    await connection.query(
                    `UPDATE inventory SET inventoryStatus = ?, updatedBy = ? WHERE inventoryId IN (${inventoryIds.map(() => "?").join(",")})`,
                    [inventoryStatus, updatedBy, ...inventoryIds]
                );
                    
                } else {
                    const inventoryStatus = "inactive";
                    // Update inventory status for all retrieved inventory IDs
                    await connection.query(
                        `UPDATE inventory SET inventoryStatus = ?, updatedBy = ? WHERE inventoryId IN (${inventoryIds.map(() => "?").join(",")})`,
                        [inventoryStatus, updatedBy, ...inventoryIds]
                    );
                }
            }
            await connection.commit();
            return { success: true, message: "GRN status updated successfully" };
        } catch (error) {
            await connection.rollback();
            console.error(`Error updating GRN status: ${error.message}`);
            throw new Error(`Transaction failed: ${error.message}`);
        } finally {
            connection.release();
        }
    }
    
    /**
     * * Get all GRNs with details
     * ! API endpoint: GET /api/grn/all
     * @param {*} page 
     * @param {*} pageSize 
     * @returns 
     */
    // Get all GRNs
    async getAllGRN(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;

            // Fetch all GRN headers with pagination
            const [headers] = await this.db.query(`
                SELECT
                    header.*,
                    branch.branchName AS branchName,
                    distributor.distributorName AS distributorName
                FROM
                    stock_insert_transaction_header AS header
                INNER JOIN
                    branch ON header.branchId = branch.branchId
                INNER JOIN
                    distributor ON header.distributorId = distributor.distributorId
                ORDER BY header.transactionStatus = 'Pending' DESC, CAST(SUBSTRING(header.headerId, 8) AS UNSIGNED) DESC
                LIMIT ?, ?
            `, [offset, pageSize]);

            // Step 4: Get total count of headers for pagination
            const [[{ totalRecords }]] = await this.db.query(`
                SELECT COUNT(*) as totalRecords 
                FROM stock_insert_transaction_header
            `);
    
            return { headers, totalRecords };
        } catch (err) {
            console.error(`Error fetching GRNs: ${err.message}`);
            //console.error(err.stack); // Log the full error stack for debugging
            throw new Error(`Error fetching GRNs: ${err.message}`);
        }
    }
    // async getAllGRN(page = 1, pageSize = 10) {
    //     try {
    //         const offset = (page - 1) * pageSize;
    
    //         // Step 1: Fetch all GRN headers with pagination
    //         const [headers] = await this.db.query(`
    //             SELECT 
    //                 header.*,
    //                 branch.branchName AS branchName,
    //                 distributor.distributorName AS distributorName
    //             FROM 
    //                 stock_insert_transaction_header AS header
    //             INNER JOIN 
    //                 branch ON header.branchId = branch.branchId
    //             INNER JOIN 
    //                 distributor ON header.distributorId = distributor.distributorId
    //             ORDER BY header.transactionDate DESC
    //             LIMIT ?, ?
    //         `, [offset, pageSize]);

    
    //         // // Step 2: Fetch details for each header using both headerId and branchId
    //         const headerBranchPairs = headers.map(header => [header.headerId, header.branchId]);
    //         const [details] = await this.db.query(`
    //             SELECT 
    //                 detail.*,
    //                 product.productName AS productName,
    //                 units.unitName AS unitName
    //             FROM 
    //                 stock_insert_transactions_detail AS detail
    //             INNER JOIN 
    //                 product ON detail.productId = product.productId
    //             INNER JOIN 
    //                 units ON detail.unitId = units.unitId
    //             WHERE 
    //                 (detail.headerId, detail.branchId) IN (?)
    //         `, [headerBranchPairs]);
    
    //         // Step 3: Combine headers and details
    //         const headersWithDetails = headers.map(header => {
    //             const relatedDetails = details.filter(
    //                 detail => detail.headerId === header.headerId && detail.branchId === header.branchId
    //             );
    
    //             // Format productName as "productName productQty(unitName)"
    //             const formattedDetails = relatedDetails.map(detail => ({
    //                 ...detail,
    //                 name: `${detail.productName} ${detail.productQty}(${detail.unitName})`,
    //             }));
    
    //             return {
    //                 ...header,
    //                 details: formattedDetails,
    //             };
    //         });
    
    //         // Step 4: Get total count of headers for pagination
    //         const [[{ totalRecords }]] = await this.db.query(`
    //             SELECT COUNT(*) as totalRecords 
    //             FROM stock_insert_transaction_header
    //         `);
    
    //         return { headersWithDetails, totalRecords };
    //     } catch (err) {
    //         console.error(`Error fetching GRNs: ${err.message}`);
    //         console.error(err.stack); // Log the full error stack for debugging
    //         throw new Error("Error fetching GRNs");
    //     }
    // }

    /**
     * * Get a single GRN
     * ! API endpoint: GET /api/grn/:branchId/:transactionCode
     * @param {*} transactionCode 
     * @param {*} branchId 
     * @returns 
     */
    // Get a single GRN
    // async getGRN(transactionCode, branchId) {
    //     let conn = await this.db.getConnection();
    //     try {
    //         const [header] = await conn.query(
    //             `SELECT * FROM stock_insert_transaction_header WHERE transactionCode = ? AND branchId = ?`,
    //             [transactionCode, branchId]
    //         );
    //         if (!header.length) {
    //             throw new Error("GRN not found");
    //         }
    //         // `SELECT * FROM stock_insert_transactions_detail WHERE transactionCode = ? AND branchId = ?`,
    //         const [details] = await conn.query(
    //             `SELECT 
    //                 sidt.*, 
    //                 CONCAT(p.productName, ' - ', (p.productQty - u.unitName)) AS product_info
    //             FROM 
    //                 stock_insert_transactions_detail sidt
    //             JOIN 
    //                 product p ON sidt.productId = p.productId
    //             JOIN 
    //                 units u ON p.unitId = u.unitId
    //             WHERE 
    //                 sidt.transactionCode = ? 
    //                 AND sidt.branchId = ?`
    //             [header[0].transactionCode, header[0].branchId]
    //         );
            
    //         return { ...header[0], details };
    //     } catch (err) {
    //         console.error(`Error fetching GRN details: ${err.message}`);
    //         throw new Error("Error fetching GRN details");
    //     } finally {
    //         conn.release();
    //     }
    // }
    async getGRN(transactionCode, branchId) {
        let conn = await this.db.getConnection();
        try {
            // Fetch header
            const [header] = await conn.query(
                `SELECT * FROM stock_insert_transaction_header WHERE transactionCode = ? AND branchId = ?`,
                [transactionCode, branchId]
            );
            if (!header.length) {
                throw new Error("GRN not found");
            }
    
            // Fetch details
            const [details] = await conn.query(
                `SELECT 
                    sidt.*, 
                    CONCAT(p.productName, ' - ', p.productQty, ' ', u.unitName) AS product_info
                FROM 
                    stock_insert_transactions_detail sidt
                JOIN 
                    product p ON sidt.productId = p.productId
                JOIN 
                    units u ON p.unitId = u.unitId
                WHERE 
                    sidt.transactionCode = ? 
                    AND sidt.branchId = ?`,
                [header[0].transactionCode, header[0].branchId]
            );
    
            // Return combined data
            return { ...header[0], details };
        } catch (err) {
            console.error(`Error fetching GRN details: ${err.message}`);
            throw new Error(`Error fetching GRN details: ${err.message}`);
        } finally {
            conn.release();
        }
    }
    
}

export default GRNModel;
