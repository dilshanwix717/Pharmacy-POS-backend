class SysCompanyModel {
    constructor(db) {
        this.db = db;
    }

    //get the last inserted companyId
    async getLastCompanyId() {
        try {
            const [rows] = await this.db.query(
                `SELECT companyId FROM companies ORDER BY CAST(SUBSTRING(companyId, 6) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].companyId : null;
        } catch (err) {
            console.error(`Error fetching last companyId: ${err.message}`);
            throw new Error("Error fetching last companyId");
        }
    }    
    // create system companies with database configuration details
    async createSysCompany(details) {
        try {
            const { companyId, companyName, companyCode, db_name, db_host, db_user, db_password, createdBy } = details;
            // Step 1: Check if a company with the same companyCode already exists
            const [existingCompany] = await this.db.query(
                `SELECT companyCode FROM companies WHERE companyCode = ?`,
                [companyCode]
            );
            if (existingCompany.length > 0) {
                throw new Error("A company with this companyCode already exists.");
            }
            // Step 2: If not exists, insert new company
            const [result] = await this.db.query(
                `INSERT INTO companies (companyId, companyName, db_name, db_host, db_user, db_password, companyCode, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [companyId, companyName, db_name, db_host, db_user, db_password, companyCode, createdBy]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating company: ${err.message}`);
            throw new Error(err.message);
        }
    }
    // update system companies with database configuration details and check whether the companyCode already exists in another company
    async updateSysCompany(companyId, details) {
        try {
            const { companyCode, companyName, db_name, db_host, db_user, db_password } = details;
            // Step 1: Check if a company with the same companyCode already exists
            const [existingCompany] = await this.db.query(
                `SELECT companyCode FROM companies WHERE companyCode = ? AND companyId != ?`,
                [companyCode, companyId]
            );
            if (existingCompany.length > 0) {
                throw new Error("A company with this companyCode already exists.");
            }
            // Step 2: If not exists, update the company
            const [result] = await this.db.query(
                    `UPDATE companies SET companyName = ?, db_name = ?, db_host = ?, db_user = ?, db_password = ?, companyCode = ? WHERE companyId = ?`,
                    [companyName, db_name, db_host, db_user, db_password, companyCode, companyId]
                );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating company: ${err.message}`);
            throw new Error(err.message);
        }
    }
    // // update system companies with database configuration details
    // async updateSysCompany(companyId, details) {
    //     try {
    //         const { companyCode, companyName, db_name, db_host, db_user, db_password } = details;
    //         const [result] = await this.db.query(
    //             `UPDATE companies SET companyName = ?, db_name = ?, db_host = ?, db_user = ?, db_password = ?, companyCode WHERE companyId = ?`,
    //             [companyName, db_name, db_host, db_user, db_password, companyCode, companyId]
    //         );
    //         return result.affectedRows;
    //     } catch (err) {
    //         console.error(`Error updating company: ${err.message}`);
    //         throw new Error("Error updating company");
    //     }
    // }
    // get system companies by companyId
    async getSysCompanyById(companyId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM companies WHERE companyId = ?`,
                [companyId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching company: ${err.message}`);
            throw new Error("Error fetching company");
        }
    }
    // get all system companies with pagination
    async getAllSysCompanies(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
    
            // Get paginated records
            const [rows] = await this.db.query(
                `SELECT * FROM companies LIMIT ?, ?`,
                [offset, parseInt(pageSize)]
            );
    
            // Get total count of records
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) as totalRecords FROM companies`
            );
    
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error fetching companies: ${err.message}`);
            throw new Error("Error fetching companies");
        }
    }    
    // async getAllSysCompanies(page = 1, pageSize = 10) {
    //     try {
    //         const offset = (page - 1) * pageSize;
    //         const [rows] = await this.db.query(
    //             `SELECT * FROM companies LIMIT ?, ?`,
    //             [offset, pageSize]
    //         );
    //         return rows;
    //     } catch (err) {
    //         console.error(`Error fetching companies: ${err.message}`);
    //         throw new Error("Error fetching companies");
    //     }
    // }
    // get system companies by companyCode
    async getSysCompanyByCode(companyCode) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM companies WHERE companyCode = ?`,
                [companyCode]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching company: ${err.message}`);
            throw new Error("Error fetching company");
        }
    }
}

export default SysCompanyModel;