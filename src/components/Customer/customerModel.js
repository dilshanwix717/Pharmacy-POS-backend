class CustomerModel {
    // constructor(db) {
    //     this.db = db;
    // }
    constructor(companyDb) {
        this.db = companyDb; // Use the request's specific company database
    }
    // get last customerId
    async getLastCustomerId() {
        try {
            const [rows] = await this.db.query(
                `SELECT customerId FROM customer ORDER BY CAST(SUBSTRING(customerId, 11) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows[0]?.customerId;
        } catch (err) {
            console.error(`Error getting last customerId from database: ${err.message}`);
            throw new Error("Error getting last customerId from database");
        }
    }
    // create customer
    async createCustomer(details) {
        try {
            const { customerId, customerName, customerContact, customerEmail, customerAddress, createdBy } = details;
            const [result] = await this.db.query(
                `INSERT INTO customer (customerId, customerName, customerContact, customerEmail, customerAddress, createdBy) VALUES (?, ?, ?, ?, ?, ?)`,
                [customerId, customerName, customerContact, customerEmail, customerAddress, createdBy]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating customer from database: ${err.message}`);
            throw new Error("Error creating customer from database");
        }
    }
    // update customer details
    async updateCustomer(customerId, details) {
        try {
            const { customerName, customerContact, customerEmail, customerAddress, updatedBy } = details;
            const [result] = await this.db.query(
                `UPDATE customer SET customerName = ?, customerContact = ?, customerEmail = ?, customerAddress = ?, updatedBy = ? WHERE customerId = ?`,
                [customerName, customerContact, customerEmail, customerAddress, updatedBy, customerId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating customer from database: ${err.message}`);
            throw new Error("Error updating customer from database");
        }
    }
    // get customer by id
    async getCustomerById(customerId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM customer WHERE customerId = ?`,
                [customerId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error getting customer from database: ${err.message}`);
            throw new Error("Error getting customer from database");
        }
    }
    // get all customers and return them in pages and number of customers per page
    async getAllCustomers(page, pageSize) {
        try {
            const offset = (page - 1) * pageSize;
            const [rows] = await this.db.query(
                `SELECT * FROM customer LIMIT ?, ?`,
                [offset, pageSize]
            );
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) as totalRecords FROM customer`
            );
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error getting customers from database: ${err.message}`);
            throw new Error("Error getting customers from database");
        }
    }
}

export default CustomerModel;