// class AuthUserModel {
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

//     async findByEmailAndPassword(email, password) {
//         const [rows] = await this.executeQuery(
//             "SELECT userId, username, password, roleName, email, age, gender, birthDate FROM users WHERE email = ? AND password = ? LIMIT 1",
//             [email, password]
//         );
//         return rows[0];
//     }

//     async findByEmail(email) {
//         const [rows] = await this.executeQuery(
//             "SELECT userId, username, password, roleName, email, age, gender, birthDate FROM users WHERE email = ? LIMIT 1",
//             [email]
//         );
//         return rows[0];
//     }
// }

// export default AuthUserModel;
class AuthUserModel {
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

    async findByEmailAndPassword(email, password) {
        const rows = await this.executeQuery(
            "SELECT userId, username, password, roleName, email, age, gender, birthDate FROM users WHERE email = ? AND password = ? LIMIT 1",
            [email, password]
        );
        return rows.length ? rows[0] : null; // Return null if no user is found
    }

    async findByEmail(email) {
        const rows = await this.executeQuery(
            "SELECT userId, username, password, roleName, email, age, gender, birthDate FROM users WHERE email = ? LIMIT 1",
            [email]
        );
        return rows.length ? rows[0] : null; // Return null if no user is found
    }
}

export default AuthUserModel;