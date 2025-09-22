class ProductDiscountModel {
    constructor(db) {
        this.db = db;
    }

    // Get last discountId
    async getLastDiscountId() {
        try {
            const [rows] = await this.db.query(
                `SELECT discountId FROM product_discounts ORDER BY CAST(SUBSTRING(discountId, 12) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows[0]?.discountId;
        } catch (err) {
            console.error(`Error getting last discountId from database: ${err.message}`);
            throw new Error("Error getting last discountId from database");
        }
    }

    // Check if the discount is available for the productId by checking discounts field in product table whether it is 1 or 0
    async checkDiscountAvailability(productId) {
        try {
            const [rows] = await this.db.query(
                `SELECT discounts FROM product WHERE productId = ?`,
                [productId]
            );
            return rows[0]?.discounts;
        } catch (err) {
            console.error(`Error getting discount availability from database: ${err.message}`);
            throw new Error("Error getting discount availability from database");
        }
    }
    // check discount availability
    async checkProductDiscountAvailability(productId) {
        try {
            const [rows] = await this.db.query(
                `SELECT discounts FROM product WHERE productId = ?`,
                [productId]
            );
            return rows[0]?.discounts;
        } catch (err) {
            console.error(`Error getting discount availability from database: ${err.message}`);
            throw new Error("Error getting discount availability from database");
        }
    }

    // Create product discount
    async createProductDiscount(details) {
        try {
            const { discountId, productId, discountFixedAmount, discountPercentage, specialDiscount, otherExpenses, startDate, endDate, discountAvailable, createdBy } = details;
            const [result] = await this.db.query(
                `INSERT INTO product_discounts (discountId, productId, discountFixedAmount, discountPercentage, specialDiscount, otherExpenses, startDate, endDate, discountsAvailable, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [discountId, productId, discountFixedAmount, discountPercentage, specialDiscount, otherExpenses, startDate, endDate, discountAvailable, createdBy]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating product discount from database: ${err.message}`);
            throw new Error("Error creating product discount from database");
        }
    }

    // Update product discount
    async updateProductDiscount(discountId, details) {
        try {
            const { productId, discountFixedAmount, discountPercentage, specialDiscount, otherExpenses, startDate, endDate, discountAvailable, updatedBy } = details;
            const [result] = await this.db.query(
                `UPDATE product_discounts SET productId = ?, discountFixedAmount =?, discountPercentage = ?, specialDiscount = ?, otherExpenses = ?, startDate = ?, endDate = ?, discountsAvailable = ?, updatedBy = ? WHERE discountId = ?`,
                [productId, discountFixedAmount, discountPercentage, specialDiscount, otherExpenses, startDate, endDate, discountAvailable, updatedBy, discountId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating product discount from database: ${err.message}`);
            throw new Error("Error updating product discount from database");
        }
    }

    // Get all product discounts
    async getAllProductDiscounts() {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM product_discounts`
            );
            return rows;
        } catch (err) {
            console.error(`Error getting all product discounts from database: ${err.message}`);
            throw new Error("Error getting all product discounts from database");
        }
    }

    // Get product discount by ID
    async getProductDiscountById(discountId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM product_discounts WHERE productId = ?`,
                [discountId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error getting product discount by ID from database: ${err.message}`);
            throw new Error("Error getting product discount by ID from database");
        }
    }
    
}

export default ProductDiscountModel;