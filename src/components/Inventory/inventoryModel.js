class Inventory {
    constructor(db) {
        this.db = db;
    }

    // get the inventory details
    async getInventoryDetailsAllBranch(page = 1, pageSize = 10) {
        let conn = await this.db.getConnection();
        try {
            const offset = (page - 1) * pageSize;
            const [rows] = await conn.query(
                // `SELECT * FROM inventory WHERE inventoryStatus = 'active' LIMIT ?, ?`,
                `SELECT 
                    i.*, 
                    p.*, 
                    u.unitName,
                    CONCAT(p.productName, ' - ', p.productQty, ' ', u.unitName) AS name
                FROM inventory i
                LEFT JOIN product p ON i.productId = p.productId
                LEFT JOIN units u ON p.unitId = u.unitId
                WHERE i.inventoryStatus = 'active' AND p.productQty > 0
                LIMIT ?, ?;`,
                [offset, pageSize]
            );
            const [[{ totalRecords }]] = await conn.query(
                `SELECT COUNT(*) as totalRecords FROM inventory WHERE inventoryStatus = 'active' AND productQty > 0`
            );

            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error fetching inventory details: ${err.message}`);
            throw new Error("Error fetching inventory details");
        } finally {
            conn.release();
        }
    }

    // async getInventoryDetailsByBranch(branchId, page = 1, pageSize = 10) {
    //     let conn = await this.db.getConnection();
    //     try {
    //         const offset = (page - 1) * pageSize;
    //         const [rows] = await conn.query(
    //             `SELECT * FROM inventory WHERE branchId = ? AND inventoryStatus = 'active' AND productQty > 0 LIMIT ?, ?`,
    //             [branchId, offset, pageSize]
    //         );
    //         const [[{ totalRecords }]] = await conn.query(
    //             `SELECT COUNT(*) as totalRecords FROM inventory WHERE branchId = ? AND inventoryStatus = 'active' AND productQty > 0`,
    //             [branchId]
    //         );

    //         return { rows, totalRecords };
    //     } catch (err) {
    //         console.error(`Error fetching inventory details: ${err.message}`);
    //         throw new Error("Error fetching inventory details");
    //     } finally {
    //         conn.release();
    //     }
    // }
    async getInventoryDetailsByBranch(branchId, page = 1, pageSize = 10) {
        let conn = await this.db.getConnection();
        try {
            // Validate input parameters
            if (!branchId) {
                throw new Error("Branch ID is required");
            }
            if (page < 1 || pageSize < 1) {
                throw new Error("Page and pageSize must be positive integers");
            }
    
            const offset = (page - 1) * pageSize;
    
            // Fetch paginated inventory details
            const [rows] = await conn.query(
                `SELECT * 
                 FROM inventory 
                 WHERE branchId = ? 
                   AND inventoryStatus = 'active' 
                   AND productQty > 0 
                 LIMIT ?, ?`,
                [branchId, offset, pageSize]
            );
    
            // Fetch total count of matching records
            const [[{ totalRecords }]] = await conn.query(
                `SELECT COUNT(*) as totalRecords 
                 FROM inventory 
                 WHERE branchId = ? 
                   AND inventoryStatus = 'active' 
                   AND productQty > 0`,
                [branchId]
            );
    
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error fetching inventory details: ${err.message}`);
            throw new Error("Error fetching inventory details");
        } finally {
            conn.release();
        }
    }

    async getInventoryDetailsById(Id) {
        let conn = await this.db.getConnection();
        try {
            const [rows] = await conn.query(
                `SELECT * FROM inventory WHERE Id = ? AND inventoryStatus = 'active'`,
                [Id]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching inventory details: ${err.message}`);
            throw new Error("Error fetching inventory details");
        } finally {
            conn.release();
        }
    }
}

export default Inventory;