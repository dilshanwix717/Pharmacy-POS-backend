class SupplierModel {
    constructor(db) {
        this.db = db;
    }
    // get supplier list without pagination
    async getAllSuppliers() {
        const query = `SELECT * FROM supplier`;
        const { rows } = await this.db.query(query);
        return rows;
    }
    // get last supplierId
    async getLastSupplierId() {
        try {
            const [rows] = await this.db.query(
                `SELECT supplierId FROM supplier ORDER BY CAST(SUBSTRING(supplierId, 12) AS UNSIGNED) DESC LIMIT 1`);
            return rows.length > 0 ? rows[0].supplierId : null;
        } catch (err) {
            console.error(`Error fetching last supplierId: ${err.message}`);
            throw new Error("Error fetching last supplierId");
        }
    }
    // create supplier
    async createSupplier(details) {
        try {
            const { supplierId, supplierName, createdBy } = details;
            const query = `INSERT INTO supplier (supplierId, supplierName, createdBy) VALUES (?, ?, ?)`;
            const [result] = await this.db.query(query, [supplierId, supplierName, createdBy]);
            return result.insertId;
        } catch (err) {
            console.error(`Error creating supplier from database: ${err.message}`);
            throw new Error("Error creating supplier from database");
        }
    }
    // update supplier
    async updateSupplier(details) {
        try {
            const { supplierId, supplierName, updatedBy } = details;
            const query = `UPDATE supplier SET supplierName = ?, updatedBy = ? WHERE supplierId = ?`;
            const [result] = await this.db.query(query, [supplierName, updatedBy, supplierId]);
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating supplier from database: ${err.message}`);
            throw new Error("Error updating supplier from database");
        }
    }
    // get supplier by supplierId
    async getSupplierById(supplierId) {
        try {
            if (!supplierId) {
                throw new Error("Invalid supplierId");
            }
            const [rows] = await this.db.query(
                `SELECT * FROM supplier WHERE supplierId = ?`,
                [supplierId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching supplier by supplierId: ${err.message}`);
            throw new Error("Error fetching supplier by supplierId");
        }
    }
    // get all suppliers with pagination
    async getAllSuppliersWithPagination(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
            // get paginated records
            const [rows] = await this.db.query(
                `SELECT * FROM supplier LIMIT ?, ?`,
                [offset, pageSize]
            );
            // get total count of records
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) as totalRecords FROM supplier`
            );
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error getting suppliers from database: ${err.message}`);
            throw new Error("Error getting suppliers from database");
        }
    }
}

export default SupplierModel;