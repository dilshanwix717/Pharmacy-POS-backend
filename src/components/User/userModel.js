class UserModel {
    constructor(db) {
        this.db = db;
    }
    // get the last inserted userId 'UserID-1,....'
    async getLastUserId() {
        try {
            const [rows] = await this.db.query(
                `SELECT userId FROM users ORDER BY CAST(SUBSTRING(userId, 8) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].userId : null;
        } catch (err) {
            console.error(`Error fetching last userId: ${err.message}`);
            throw new Error("Error fetching last userId");
        }
    }
    // check user exists by email
    async checkUserByEmail(email) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM users WHERE email = ?`,
                [email]
            );
            return rows.length > 0;
        } catch (err) {
            console.error(`Error checking user by email: ${err.message}`);
            throw new Error("Error checking user by email");
        }
    }
    // create user
    async createUser(details) {
        try {
            const { userId, roleId, roleName, username, password, email, age, gender, birthDate } = details;
            const [result] = await this.db.query(
                `INSERT INTO users (userId, roleId, roleName, username, password, email, age, gender, birthDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, roleId, roleName, username, password, email, age, gender, birthDate]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating user from database: ${err.message}`);
            throw new Error(`Error creating user from database: ${err.message}`);
        }
    }
    // update user details
    async updateUser(userId, details) {
        try {
            const { roleId, roleName, username, email, age, gender, birthDate, updatedBy } = details;
            const [result] = await this.db.query(
                `UPDATE users SET roleId = ?, roleName = ?, username = ?, email = ?, age = ?, gender = ?, birthDate = ?, updatedBy = ? WHERE userId = ?`,
                [roleId, roleName, username, email, age, gender, birthDate, updatedBy, userId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating user from database: ${err.message}`);
            throw new Error("Error updating user from database");
        }
    }
    // get user by id
    async getUserById(userId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM users WHERE userId = ?`,
                [userId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error getting user from database: ${err.message}`);
            throw new Error("Error getting user from database");
        }
    }
    // get all users and return them in pages and number of users per page
    async getAllUsers(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
            // get paginated records
            const [rows] = await this.db.query(
                `SELECT * FROM users LIMIT ?, ?`,
                [offset, pageSize]
            );
            // get total count of records
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) as totalRecords FROM users`
            );
            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error getting users from database: ${err.message}`);
            throw new Error("Error getting users from database");
        }
    }
    // update user password
    async updatePassword(email, password, userId) {
        try {
            const [result] = await this.db.query(
                `UPDATE users SET password = ?, updatedBy = ? WHERE email = ?`,
                [password, userId, email]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating user password from database: ${err.message}`);
            throw new Error("Error updating user password from database");
        }
    }
    // get user by email
    async getUserByEmail(email) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM users WHERE email = ?`,
                [email]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error getting user by email from database: ${err.message}`);
            throw new Error("Error getting user by email from database");
        }
    }
}

export default UserModel;