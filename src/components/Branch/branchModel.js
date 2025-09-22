// // branchModel.js
// class BranchModel {
//     constructor(db) {
//         this.db = db;
//     }

//     // Helper function to execute queries and release the connection
//     async executeQuery(query, params) {
//         let connection;
//         try {
//             // Get a connection from the pool
//             connection = await this.db.getConnection();
//             const [rows] = await connection.execute(query, params);
//             return rows;
//         } catch (err) {
//             console.error(`Error executing query: ${err.message}`);
//             throw new Error("Error executing query");
//         } finally {
//             // Release the connection back to the pool
//             if (connection) connection.release();
//         }
//     }
    
//     // get the last inserted branchId 'BranchID-1,....'
//     async getLastBranchId() {
//         try {
//             const [rows] = await this.db.query(
//                 `SELECT branchId FROM branch ORDER BY CAST(SUBSTRING(branchId, 10) AS UNSIGNED) DESC LIMIT 1`
//             );
//             return rows.length > 0 ? rows[0].branchId : null;
//         } catch (err) {
//             console.error(`Error fetching last branchId: ${err.message}`);
//             throw new Error("Error fetching last branchId");
//         }
//     }

//     // check userId from user_branch table and if not found, create a new record
//     async checkUserBranch(userId, branchId) {
//         try {
//             const [rows] = await this.db.query(
//                 `SELECT * FROM user_branch WHERE userId = ? AND branchId = ?`,
//                 [userId, branchId]
//             );
//             if (rows.length === 0) {
//                 const [result] = await this.db.query(
//                     `INSERT INTO user_branch (userId, branchId) VALUES (?, ?)`,
//                     [userId, branchId]
//                 );
//                 return result.insertId;
//             }
//             return rows[0].id;
//         } catch (err) {
//             console.error(`Error checking user_branch from database: ${err.message}`);
//             throw new Error("Error checking user_branch from database");
//         }
//     }

//     // Remove user from user_branch when branchManagerId is changed
//     async removeUserBranch(userId, branchId) {
//         try {
//             const [result] = await this.db.query(
//                 `DELETE FROM user_branch WHERE userId = ? AND branchId = ? LIMIT 1`,
//                 [userId, branchId]
//             );
//             return result.affectedRows;
//         } catch (err) {
//             console.error(`Error removing user_branch entry: ${err.message}`);
//             throw new Error("Error removing user_branch entry");
//         }
//     }

//     // create branch
//     async createBranch(details) {
//         try {
//             const { branchId, branchName, branchContact1, branchContact2, branchEmail, branchAddress, branchManagerId, createdBy, driveFolderId } = details;
//             const [result] = await this.db.query(
//                 `INSERT INTO branch (branchId, branchName, branchContact1, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//                 [branchId, branchName, branchContact1, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, createdBy]
//             );
//             return result.insertId;
//         } catch (err) {
//             console.error(`Error creating branch from database: ${err.message}`);
//             throw new Error("Error creating branch from database");
//         }
//     }

//     // update branch details
//     async updateBranch(branchId, details) {
//         try {
//             const { branchName, branchContact1, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, updatedBy } = details;
//             const [result] = await this.db.query(
//                 `UPDATE branch SET branchName = ?, branchContact1 = ?, branchContact2 = ?, branchEmail = ?, branchAddress = ?, branchManagerId = ?, driveFolderId = ?, updatedBy = ? WHERE branchId = ?`,
//                 [branchName, branchContact1, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, updatedBy, branchId]
//             );
//             return result.affectedRows;
//         } catch (err) {
//             console.error(`Error updating branch from database: ${err.message}`);
//             throw new Error("Error updating branch from database");
//         }
//     }

//     // get branch by id
//     async getBranchById(branchId) {
//         try {
//             const [rows] = await this.db.query(
//                 `SELECT * FROM branch WHERE branchId = ?`,
//                 [branchId]
//             );
//             return rows[0];
//         } catch (err) {
//             console.error(`Error getting branch from database: ${err.message}`);
//             throw new Error("Error getting branch from database");
//         }
//     }

//     // get all branches and return them in pages and number of branches per page
//     async getAllBranches(page = 1, pageSize = 10) {
//         try {
//             const offset = (page - 1) * pageSize;
//             // get paginated records
//             const [rows] = await this.db.query(
//                 `SELECT * FROM branch LIMIT ?, ?`,
//                 [offset, pageSize]
//             );
//             // get total count of records
//             const [[{ totalRecords }]] = await this.db.query(
//                 `SELECT COUNT(*) as totalRecords FROM branch`
//             );
//             return { rows, totalRecords };
//         } catch (err) {
//             console.error(`Error getting branches from database: ${err.message}`);
//             throw new Error("Error getting branches from database");
//         }
//     }

//     // get all branches without pagination
//     async getAllBranchesWithoutPagination() {
//         try {
//             const [rows] = await this.db.query(
//                 `SELECT branchId, branchName FROM branch`
//             );
//             return rows;
//         } catch (err) {
//             console.error(`Error getting branches from database: ${err.message}`);
//             throw new Error("Error getting branches from database");
//         }
//     }
// }

// export default BranchModel;
class BranchModel {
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

    // Fetch last inserted branchId
    async getLastBranchId() {
        const query = `SELECT branchId FROM branch ORDER BY CAST(SUBSTRING(branchId, 10) AS UNSIGNED) DESC LIMIT 1`;
        const rows = await this.executeQuery(query);
        return rows.length > 0 ? rows[0].branchId : null;
    }

    // Check if user_branch exists, otherwise insert new entry
    async checkUserBranch(userId, branchId) {
        const checkQuery = `SELECT * FROM user_branch WHERE userId = ? AND branchId = ?`;
        const rows = await this.executeQuery(checkQuery, [userId, branchId]);

        if (rows.length === 0) {
            const insertQuery = `INSERT INTO user_branch (userId, branchId) VALUES (?, ?)`;
            const result = await this.executeQuery(insertQuery, [userId, branchId]);
            return result.insertId;
        }
        return rows[0].id;
    }

    // Remove user from user_branch
    async removeUserBranch(userId, branchId) {
        const deleteQuery = `DELETE FROM user_branch WHERE userId = ? AND branchId = ? LIMIT 1`;
        const result = await this.executeQuery(deleteQuery, [userId, branchId]);
        return result.affectedRows;
    }

    // Create branch
    async createBranch(details) {
        const { branchId, branchName, licenseNo, branchContact2, branchEmail, branchAddress, branchManagerId, createdBy, driveFolderId } = details;
        const insertQuery = `
            INSERT INTO branch (branchId, branchName, licenseNo, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, createdBy) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const result = await this.executeQuery(insertQuery, [branchId, branchName, licenseNo, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, createdBy]);
        return result.insertId;
    }

    // Update branch details
    async updateBranch(branchId, details) {
        try {
            const { branchName, licenseNo, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, updatedBy } = details;
            const updateQuery = `
                UPDATE branch 
                SET branchName = ?, licenseNo = ?, branchContact2 = ?, branchEmail = ?, branchAddress = ?, branchManagerId = ?, driveFolderId = ?, updatedBy = ? 
                WHERE branchId = ?
            `;
            const result = await this.executeQuery(updateQuery, [branchName, licenseNo, branchContact2, branchEmail, branchAddress, branchManagerId, driveFolderId, updatedBy, branchId]);
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating branch from database: ${err.message}`);
            throw new Error(`Error updating branch from database: ${err.message}`);
        }
    }

    // Get branch by ID
    async getBranchById(branchId) {
        const query = `SELECT * FROM branch WHERE branchId = ?`;
        const rows = await this.executeQuery(query, [branchId]);
        return rows[0] || null;
    }

    // Get all branches with pagination
    async getAllBranches(page = 1, pageSize = 10) {
        let conn = await this.db.getConnection();
        try {
            const offset = (page - 1) * pageSize;
            // get paginated records
            const [rows] = await conn.query(
                `SELECT * FROM branch LIMIT ?, ?`,
                [offset, pageSize]
            );
            // get total count of records
            const [[{ totalRecords }]] = await conn.query(
                `SELECT COUNT(*) as totalRecords FROM branch`
            );
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error getting branches from database: ${err.message}`);
            throw new Error("Error getting branches from database");
        } finally {
            // Release the connection back to the pool
            if (conn) conn.release();
        }
    }

    // Get all branches without pagination
    async getAllBranchesWithoutPagination() {
        let conn = await this.db.getConnection();
         try {
            const query = `SELECT branchId, branchName FROM branch`;
            const rows = await this.executeQuery(query);
            return rows;
        } catch (err) {
            console.error(`Error getting branches from database: ${err.message}`);
            throw new Error("Error getting branches from database");
        } finally {
            // Release the connection back to the pool
            if (conn) conn.release();
        }
    }
}

export default BranchModel;
