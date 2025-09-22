// /**
//  * @operation CREATE company * @UsedBy System Admin
//  * @param {*} details
//  * @returns
//  */
// class CompanyModel {
//     constructor(db) {
//         this.db = db;
//     }

//     // Helper function to execute queries and release the connection
//     async executeQuery(query, params = []) {
//         let connection;
//         try {
//             // Get a connection from the pool
//             connection = await this.db.getConnection();
//             //console.log(`Executing SQL: ${query} | Params:`, params);
//             const [rows] = await connection.query(query, params);
//             return rows;
//         } catch (err) {
//             console.error(`Error executing query: ${err.message}`);
//             throw new Error(`Error executing query: ${err.message}`);
//         } finally {
//             // Release the connection back to the pool
//             if (connection) connection.release();
//         }
//     }

//     async createCompany(details) {
//         const { companyName, db_host, db_user, db_password, db_name, companyCode, createdBy } = details;
//         const [result] = await this.executeQuery(
//             `INSERT INTO companies (companyName, db_name, db_host, db_user, db_password, companyCode, createdBy) 
//             VALUES (?, ?, ?, ?, ?, ?, ?)`,
//             [companyName, db_name, db_host, db_user, db_password, companyCode, createdBy]
//         );
//         return result.insertId;
//     }

//     async getCompanyByCode(companyCode) {
//         const [rows] = await this.executeQuery(
//             `SELECT companyId, companyName, db_name, db_host, db_user, db_password, companyCode, createdBy 
//             FROM companies WHERE companyCode = ?`,
//             [companyCode]
//         );
//         if (rows.length === 0) {
//             return null;
//         }
//         return rows[0];
//     }

//     async getAllCompanies() {
//         try {
//             const [rows] = await this.executeQuery(`SELECT * FROM companies`);
//             return rows;
//         } catch (err) {
//             console.error(`Error getting all companies: ${err.message}`);
//             throw new Error(`Error getting all companies: ${err.message}`);
//         }
//     }
// }

// export default CompanyModel;
/**
 * @operation CREATE company
 * @UsedBy System Admin
 * @param {Object} details - Company details
 * @param {string} details.companyName - Name of the company
 * @param {string} details.db_host - Database host
 * @param {string} details.db_user - Database user
 * @param {string} details.db_password - Database password
 * @param {string} details.db_name - Database name
 * @param {string} details.companyCode - Unique company code
 * @param {string} details.createdBy - User who created the company
 * @returns {Promise<number>} - The ID of the newly created company
 */
class CompanyModel {
    constructor(db) {
        this.db = db;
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

    async createCompany(details) {
        const { companyName, db_host, db_user, db_password, db_name, companyCode, createdBy } = details;

        // Validate required fields
        if (!companyName || !db_host || !db_user || !db_password || !db_name || !companyCode || !createdBy) {
            throw new Error('Missing required fields in company details');
        }

        try {
            const [result] = await this.executeQuery(
                `INSERT INTO companies (companyName, db_name, db_host, db_user, db_password, companyCode, createdBy) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [companyName, db_name, db_host, db_user, db_password, companyCode, createdBy]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating company: ${err.message}`);
            throw new Error(`Error creating company: ${err.message}`);
        }
    }

    // async getCompanyByCode(companyCode) {
    //     try {
    //         const [rows] = await this.db.query(
    //             `SELECT companyId, companyName, db_name, db_host, db_user, db_password, companyCode, createdBy 
    //             FROM companies WHERE companyCode = ?`,
    //             [companyCode]
    //         );
    //         if (rows.length === 0) {
    //             return null;
    //         }
    //         return rows[0];
    //     } catch (err) {
    //         console.error(`Error getting company by code: ${err.message}`);
    //         throw new Error(`Error getting company by code: ${err.message}`);
    //     }
    // }
    async getCompanyByCode(companyCode) {
        try {
            const query = `SELECT companyId, companyName, db_name, db_host, db_user, db_password, companyCode, createdBy 
                           FROM companies WHERE companyCode = ?`;
            //console.log(`Executing SQL: ${query} | Params: [${companyCode}]`);
            const [rows] = await this.executeQuery(query, [companyCode]);
            //console.log("Query result:", rows);
            if (rows.length === 0) {
                return null; // No data found
            }
            return rows; // Return the first row (company details)
        } catch (err) {
            console.error(`Error getting company by code: ${err.message}`);
            throw err;
        }
    }

    async getAllCompanies() {
        try {
            const [rows] = await this.executeQuery(`SELECT * FROM companies`);
            return rows;
        } catch (err) {
            console.error(`Error getting all companies: ${err.message}`);
            throw new Error(`Error getting all companies: ${err.message}`);
        }
    }

    async checkCompanyTableData(companyCode) {
        try {
            const [rows] = await this.executeQuery(
                `SELECT * FROM company WHERE companyCode = ?`,
                [companyCode]
            );
            return rows.length >0;
        } catch (err) {
            console.error(`Error checking company table data: ${err.message}`);
            throw new Error(`Error checking company table data: ${err.message}`);
        }
    }
}

export default CompanyModel;