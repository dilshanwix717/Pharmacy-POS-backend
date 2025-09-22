class ProductModel {
    constructor(companyDb) {
        this.db = companyDb; // Use the request's specific company database
    }

    // Helper function to execute queries and release the connection
    async executeQuery(query, params = []) {
        let connection;
        try {
            // Get a connection from the pool
            connection = await this.db.getConnection();
            //console.log(`Executing SQL: ${query} | Params:`, params);
            const [rows] = await connection.query(query, params);
            return rows;
        } catch (err) {
            console.error(`Error executing query: ${err.message}`);
            throw new Error(`Error executing query: ${err.message}`);
        } finally {
            // Release the connection back to the pool
            if (connection) connection.release();
        }
    }

    /**
     * Get the last productId for sequential numbering
     */
    async getLastProductId() {
        const query = "SELECT productId FROM product ORDER BY CAST(SUBSTRING(productId, 11) AS UNSIGNED) DESC LIMIT 1";
        const rows = await this.executeQuery(query); // Use `this.executeQuery`
        return rows.length ? rows[0].productId : null;
    }
    // async getLastProductId() {
    //     const [rows] = await executeQuery("SELECT productId FROM product ORDER BY CAST(SUBSTRING(productId, 11) AS UNSIGNED) DESC LIMIT 1");
    //     return rows.length ? rows[0].productId : null;
    // }
    
    /**
     * check if product exists for the same pluCode
     */
    async checkProductExists(pluCode) {
        const query = "SELECT * FROM product WHERE pluCode = ?";
        const rows = await this.executeQuery(query, [pluCode]); // Use `this.executeQuery`
        return rows.length > 0; // Return true if product exists, false otherwise
    }
    // async checkProductExists(pluCode) {
    //     const [rows] = await executeQuery("SELECT * FROM product WHERE pluCode = ?", [pluCode]);
    //     return rows.length ? true : false;
    // }
    /**
     * Create a new product with transaction rollback support
     */
    async createProduct(details) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();

            // Insert into product table
            const [productResult] = await connection.query(
                "INSERT INTO product (productId, pluCode, genericName, productName, categoryId, productQty, unitId, minStock, discounts, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [details.productId, details.pluCode, details.genericName, details.productName, details.categoryId, details.productQty, details.unitId, details.minStock, details.discounts, details.createdBy]
            );

            // Insert into product_branch table
            for (const branchId of details.branchIds || []) {
                await connection.query(
                    "INSERT INTO product_branch (productId, branchId) VALUES (?, ?)",
                    [details.productId, branchId]
                );
            }

            // Insert into product_distributor table
            for (const distributorId of details.distributorIds || []) {
                await connection.query(
                    "INSERT INTO product_distributor (productId, distributorId) VALUES (?, ?)",
                    [details.productId, distributorId]
                );
            }

            await connection.commit();
            return productResult.insertId;
        } catch (err) {
            await connection.rollback();
            throw new Error(`Product creation failed: ${err.message}`);
        } finally {
            connection.release();
        }
    }

    /**
     * Update product details and rollback on error
     */
    async updateProduct(productId, details) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();

            // Check if product pluCode exists for another product
            const [productCheck] = await connection.query(
                "SELECT * FROM product WHERE pluCode = ? AND productId != ?",
                [details.pluCode, productId]
            );

            if (productCheck.length > 0) {
                throw new Error("Product already exists with the same PLU code");
            }

            // Update product table
            const [productUpdate] = await connection.query(
                "UPDATE product SET pluCode = ?, genericName = ?, productName = ?, categoryId = ?, productQty = ?, unitId = ?, minStock = ?, discounts = ?, updatedBy = ? WHERE productId = ?",
                [details.pluCode, details.genericName, details.productName, details.categoryId, details.productQty, details.unitId, details.minStock, details.discounts, details.updatedBy, productId]
            );

            if (productUpdate.affectedRows === 0) {
                throw new Error("Product not found");
            }

            // Delete old branch mappings
            await connection.query("DELETE FROM product_branch WHERE productId = ?", [productId]);

            // Insert new branch mappings
            for (const branchId of details.branchIds || []) {
                await connection.query(
                    "INSERT INTO product_branch (productId, branchId) VALUES (?, ?)",
                    [productId, branchId]
                );
            }

            // Delete old distributor mappings
            await connection.query("DELETE FROM product_distributor WHERE productId = ?", [productId]);

            // Insert new distributor mappings
            for (const distributorId of details.distributorIds || []) {
                await connection.query(
                    "INSERT INTO product_distributor (productId, distributorId) VALUES (?, ?)",
                    [productId, distributorId]
                );
            }

            await connection.commit();
            return productUpdate.affectedRows;
        } catch (err) {
            await connection.rollback();
            throw new Error(`Product update failed: ${err.message}`);
        } finally {
            connection.release();
        }
    }

    /**
     * Get product by ID with product_branch, branch and product_distributor, distrbutor details
     */
    async getProductById(productId) {
        let conn = await this.db.getConnection();
        try {
            const [rows] = await conn.query(
            `SELECT p.*, 
            GROUP_CONCAT(DISTINCT pb.branchId) as branchIds, 
            GROUP_CONCAT(DISTINCT pd.distributorId) as distributorIds, 
            CONCAT(p.productName, ' - ', p.productQty, ' ', u.unitName) AS fullName
            FROM product p 
            LEFT JOIN product_branch pb ON p.productId = pb.productId 
            LEFT JOIN product_distributor pd ON p.productId = pd.productId
            LEFT JOIN units u ON p.unitId = u.unitId 
            WHERE p.productId = ? 
            GROUP BY p.productId`,
            [productId]
        );
        return rows.length ? rows[0] : null;
        } catch {
            console.error(`Error fetching product: ${err.message}`);
            throw new Error(`Error fetching product: ${err.message}`);
        } finally {
            if (conn) conn.release();
        }
    }

    /**
     * Get all products with pagination
     */
    async getAllProducts(page = 1, pageSize = 10) {
        let conn = await this.db.getConnection();
        try {
            const offset = (page - 1) * pageSize;
            const [rows] = await conn.query(
                `SELECT p.*, 
                    GROUP_CONCAT(DISTINCT pb.branchId) as branchIds, 
                    GROUP_CONCAT(DISTINCT pd.distributorId) as distributorIds,
                    CONCAT(p.productName, ' (', p.productQty, ' ', u.unitName, ')') as name
                    FROM product p 
                    LEFT JOIN product_branch pb ON p.productId = pb.productId 
                    LEFT JOIN product_distributor pd ON p.productId = pd.productId
                    LEFT JOIN units u ON p.unitId = u.unitId 
                    GROUP BY p.productId LIMIT ?, ?`,
                [offset, pageSize]
            );
            const [[{ totalRecords }]] = await conn.query(
                `SELECT COUNT(*) as totalRecords FROM product`
            );
    
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error fetching products: ${err.message}`);
            throw new Error("Error fetching products");
        } finally {
            if (conn) conn.release();
        }
    }
    
}

export default ProductModel;
