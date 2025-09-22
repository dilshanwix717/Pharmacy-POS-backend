class DailyBalanceModel {
    constructor(db) {
        this.db = db;
    }

    /**
     * Check if a daily balance record exists for the current date and branch.
     * @param {string} branchId - The branch ID.
     * @returns {boolean} - True if a record exists, false otherwise.
     */
    async checkDailyBalance(branchId) {
        const date = new Date().toISOString().split('T')[0];
        const query = `SELECT * FROM daily_balance WHERE branchId = ? AND date = ?`;
        const [rows] = await this.db.query(query, [branchId, date]);
        return rows.length > 0;
    }

    /**
     * Create a new daily balance record.
     * @param {object} data - The daily balance data.
     * @param {string} data.branchId - The branch ID.
     * @param {number} data.startAmount - The starting amount.
     * @param {string} data.createdBy - The user ID who created the record.
     * @param {string} [data.remarks] - Optional remarks.
     * @returns {object} - The created record.
     * @throws {Error} - If a record already exists for the current date and branch.
     */
    async createDailyBalance(data) {
        const { branchId, startAmount, createdBy, remarks } = data;
        const date = new Date().toISOString().split('T')[0];

        // Check if a record already exists for the current date and branch
        const exists = await this.checkDailyBalance(branchId);
        if (exists) {
            throw new Error("A daily balance record already exists for this branch and date.");
        }

        // Ensure the current time is after midnight
        const now = new Date();
        const midnight = new Date(now);
        midnight.setHours(0, 0, 0, 0);
        if (now < midnight) {
            throw new Error("A new daily balance record can only be created after midnight.");
        }

        const query = `
            INSERT INTO daily_balance 
            (branchId, date, dayStart, startAmount, createdBy, remarks)
            VALUES (?, ?, NOW(), ?, ?, ?)
        `;
        const [result] = await this.db.query(query, [branchId, date, startAmount, createdBy, remarks]);

        return { id: result.insertId, branchId, date, startAmount, createdBy, remarks };
    }

    /**
     * Update an existing daily balance record.
     * @param {object} data - The daily balance data.
     * @param {string} data.branchId - The branch ID.
     * @param {number} data.closeAmount - The closing amount.
     * @param {string} data.updatedBy - The user ID who updated the record.
     * @param {string} [data.remarks] - Optional remarks.
     * @returns {object} - The updated record.
     * @throws {Error} - If no record exists for the current date and branch.
     */
    async updateDailyBalance(data) {
        const { branchId, closeAmount, updatedBy, remarks } = data;
        const date = new Date().toISOString().split('T')[0];

        // Check if a record exists for the current date and branch
        const exists = await this.checkDailyBalance(branchId);
        if (!exists) {
            throw new Error("No daily balance record found for this branch and date.");
        }

        const query = `
            UPDATE daily_balance 
            SET closeAmount = ?, dayEnd = NOW(), updatedBy = ?, remarks = ?
            WHERE branchId = ? AND date = ?
        `;
        await this.db.query(query, [closeAmount, updatedBy, remarks, branchId, date]);

        return { branchId, date, closeAmount, updatedBy, remarks };
    }

    /**
     * Get all daily balance records.
     * @returns {Array} - All daily balance records.
     */
    async getAll() {
        const query = `SELECT * FROM daily_balance ORDER BY date DESC`;
        const [rows] = await this.db.query(query);
        return rows;
    }

    /**
     * Get a daily balance record by date and branch.
     * @param {string} branchId - The branch ID.
     * @param {string} date - The date in YYYY-MM-DD format.
     * @returns {object} - The daily balance record.
     * @throws {Error} - If no record is found.
     */
    async getDailyBalanceByDate(branchId, date) {
        const query = `SELECT * FROM daily_balance WHERE branchId = ? AND date = ?`;
        const [rows] = await this.db.query(query, [branchId, date]);

        if (rows.length === 0) {
            throw new Error("No daily balance record found for the specified branch and date.");
        }

        return rows[0];
    }
}

export default DailyBalanceModel;