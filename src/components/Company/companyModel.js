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

    // check if company table has a record with the same companyCode
    async checkCompanyCode(companyCode) {
        try {
            if (!companyCode || typeof companyCode !== "string" || companyCode.trim() === "") {
                console.error("Invalid companyCode input:", companyCode);
                return false;
            }
    
            companyCode = companyCode.trim();
            const query = `SELECT companyCode FROM company WHERE companyCode = ?`;
    
            //console.log(`Executing SQL: ${query} | Params: [${companyCode}]`);
    
            const result = await this.executeQuery(query, [companyCode]);
    
            if (!result) {
                console.log("❌ Query result is null or undefined.");
                return false;
            }
    
            //console.log("Query result:", result);
    
            // Handle both array and object responses
            if (Array.isArray(result) && result.length > 0) {
                //console.log("✅ Company code exists (Array Response)");
                return true;
            } else if (typeof result === "object" && result.companyCode) {
                //console.log("✅ Company code exists (Object Response)");
                return true;
            }
    
            console.log("❌ Company code does not exist");
            return false;
        } catch (err) {
            console.error(`🔥 Database error: ${err.message}`);
            return false;
        }
    }
    
    
    // create a new company
    async createCompany(details) {
        try {
            const { companyName, companyCode, companyPhone1, companyPhone2, companyEmail, companyWeb, companyAddress, companyOwner } = details;
    
            // Step 1: Check if a company with the same companyCode already exists
            const [existingCompany] = await this.executeQuery(
                `SELECT companyCode FROM company WHERE companyCode = ?`,
                [companyCode]
            );
    
            if (existingCompany.length > 0) {
                throw new Error("A company with this companyCode already exists.");
            }
    
            // Step 2: If not exists, insert new company
            const [result] = await this.executeQuery(
                `INSERT INTO company (companyName, companyCode, companyPhone1, companyPhone2, companyEmail, companyWeb, companyAddress, companyOwner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [companyName, companyCode, companyPhone1, companyPhone2, companyEmail, companyWeb, companyAddress, companyOwner]
            );
    
            return result.insertId;
        } catch (err) {
            console.error(`Error creating company: ${err.message}`);
            throw new Error(`Error creating company: ${err.message}`);
        }
    }    
    // update company details
    async updateCompany(companyCode, details) {
        try {
            const { companyName, companyPhone1, companyPhone2, companyEmail, companyWeb, companyAddress, companyOwner } = details;
            const [result] = await this.executeQuery(
                `UPDATE company SET companyName = ?, companyPhone1 = ?, companyPhone2 = ?, companyEmail = ?, companyWeb = ?, companyAddress = ?, companyOwner = ? WHERE companyCode = ?`,
                [companyName, companyPhone1, companyPhone2, companyEmail, companyWeb, companyAddress, companyOwner, companyCode]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating company: ${err.message}`);
            throw new Error(`Error updating company: ${err.message}`);
        }
    }
    // get company details by companyCode
    async getCompanyByCode(companyCode) {
        try {
            const [rows] = await this.executeQuery(
                `SELECT * FROM company WHERE companyCode = ?`,
                [companyCode]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching company: ${err.message}`);
            throw new Error(`Error fetching company: ${err.message}`);
        }
    }
    // get all companies with pagination
    async getAllCompanies(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
    
            // Get paginated records
            const [rows] = await this.executeQuery(
                `SELECT * FROM company LIMIT ?, ?`,
                [offset, parseInt(pageSize)]
            );
    
            // Get total count of records
            const [[{ total }]] = await this.executeQuery(
                `SELECT COUNT(*) as total FROM company`
            );
    
            return { rows, total };
        } catch (err) {
            console.error(`Error fetching companies: ${err.message}`);
            throw new Error(`Error fetching companies: ${err.message}`);
        }
    }
}

export default CompanyModel;
