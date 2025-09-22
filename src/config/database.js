// import { createPool } from "mysql2/promise";
// import dotenv from "dotenv";
// import logger from "./logger.js";

// dotenv.config();

// let masterDb = null;
// const companyDbs = new Map(); // Cache for database connection pools

// /**
//  * Connect to the master database.
//  */
// export const connectMasterDatabase = async () => {
//     try {
//         masterDb = createPool({
//             host: process.env.MASTER_DB_HOST,
//             user: process.env.MASTER_DB_USER,
//             password: process.env.MASTER_DB_PASSWORD,
//             database: process.env.MASTER_DB_NAME,
//             waitForConnections: true,
//             connectionLimit: 10,
//         });
//         logger.info("Connected to Master Database");
//         /**
//          ** This event is emitted when a callback has been queued to wait for an available connection.
//          */
//         masterDb.on('enqueue', () => {
//             logger.warn('Connection queueing. Pool is waiting for an available connection.');
//         });
//     } catch (error) {
//         logger.error(`Failed to connect to Master Database: ${error.message}`);
//         throw error;
//     }
// };

// /**
//  * Get or connect to a company's specific database based on the company code.
//  * @param {string} companyCode - The unique company code.
//  * @returns {Promise<Pool>} - The database connection pool for the company.
//  */
// export const getCompanyDatabase = async (companyCode) => {
//     if (companyDbs.has(companyCode)) {
//         logger.info(`Using cached database connection for company code: $/*{companyCode}*/`);
//         return companyDbs.get(companyCode);
//     }

//     if (!masterDb) throw new Error("Master database not initialized");

//     try {
//         const [rows] = await masterDb.query(
//             "SELECT db_host, db_user, db_password, db_name FROM companies WHERE companyCode = ?",
//             [companyCode]
//         );

//         if (rows.length === 0) {
//             throw new Error(`Company database not found for code: ${companyCode}`);
//         }

//         const { db_host, db_user, db_password, db_name } = rows[0];

//         const companyDb = createPool({
//             host: db_host,
//             user: db_user,
//             password: db_password,
//             database: db_name,
//             waitForConnections: true,
//             connectionLimit: 10,
//         });        

//         companyDbs.set(companyCode, companyDb);
//         logger.info(`Connected to Company Database.`);
//         /**
//          ** This event is emitted when a new connection is made within the pool.
//          */
//         companyDb.on('connection', (connection) => {
//             logger.info(`New connection established for companyDb: ${connection.threadId}`);
//         }
//         );
//         /**
//          ** This event is emitted when a callback has been queued to wait for an available connection.
//          */
//         companyDb.on('enqueue', () => {
//             logger.warn(`Connection queueing. company blabla. Pool is waiting for an available connection..`);
//         }
//         );


//         return companyDb;
//     } catch (error) {
//         logger.error(`Failed to connect to Company Database: ${error.message}`);
//         throw error;
//     }
// };

// export { masterDb };
import { createPool } from "mysql2/promise";
import dotenv from "dotenv";
import logger from "./logger.js";

dotenv.config();

let masterDb = null;
const companyDbs = new Map(); // Cache for company database connection pools

/**
 * Connect to the master database.
 */
export const connectMasterDatabase = async () => {
    if (masterDb) return;

    try {
        masterDb = createPool({
            host: process.env.MASTER_DB_HOST,
            user: process.env.MASTER_DB_USER,
            password: process.env.MASTER_DB_PASSWORD,
            database: process.env.MASTER_DB_NAME,
            waitForConnections: true,
            connectionLimit: process.env.MASTER_DB_CONNECTION_LIMIT || 10,
        });
        logger.info("Connected to Master Database");

        masterDb.on("enqueue", () => {
            logger.warn("Connection queueing. Pool is waiting for an available connection.");
        });
    } catch (error) {
        logger.error(`Failed to connect to Master Database: ${error.message}`);
        throw error;
    }
};

/**
 * Ensure the master database is initialized before use.
 */
export const ensureMasterDatabase = async () => {
    if (!masterDb) {
        await connectMasterDatabase();
    }
};

/**
 * Get or connect to a company's specific database based on the company code.
 */
export const getCompanyDatabase = async (companyCode) => {
    await ensureMasterDatabase(); // Ensure master DB is initialized

    if (companyDbs.has(companyCode)) {
        logger.info(`Using cached database connection for company code: $/*{companyCode}*/`);
        return companyDbs.get(companyCode);
    }

    try {
        const [rows] = await masterDb.query(
            "SELECT db_host, db_user, db_password, db_name FROM companies WHERE companyCode = ?",
            [companyCode]
        );

        if (!Array.isArray(rows) || rows.length === 0) {
            throw new Error(`Company database not found for code: ${companyCode}`);
        }

        const { db_host, db_user, db_password, db_name } = rows[0];

        const companyDb = createPool({
            host: db_host,
            user: db_user,
            password: db_password,
            database: db_name,
            waitForConnections: true,
            connectionLimit: process.env.COMPANY_DB_CONNECTION_LIMIT || 10,
        });

        companyDbs.set(companyCode, companyDb);
        logger.info(`Connected to Company Database for ${companyCode}`);

        companyDb.on("connection", (connection) => {
            logger.info(`New connection established for companyDb: ${connection.threadId}`);
        });

        companyDb.on("enqueue", () => {
            logger.warn(`Connection queueing for company ${companyCode}. Pool is waiting for an available connection.`);
        });

        return companyDb;
    } catch (error) {
        logger.error(`Failed to connect to Company Database: ${error.message}`);
        throw error;
    }
};

/**
 * Close a specific company's database connection.
 */
export const closeCompanyDatabase = (companyCode) => {
    if (companyDbs.has(companyCode)) {
        const companyDb = companyDbs.get(companyCode);
        companyDb.end().then(() => logger.info(`Closed connection for company: ${companyCode}`));
        companyDbs.delete(companyCode);
    }
};

/**
 * Close all database connections.
 */
export const closeAllDatabases = async () => {
    if (masterDb) {
        await masterDb.end();
        logger.info("Closed Master Database connection.");
    }
    
    for (const [companyCode, dbPool] of companyDbs) {
        await dbPool.end();
        logger.info(`Closed connection for company: ${companyCode}`);
    }

    companyDbs.clear();
};

export { masterDb };
