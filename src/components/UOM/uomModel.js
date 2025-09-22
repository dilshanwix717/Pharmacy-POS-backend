class UOMModel {
    constructor(db) {
        this.db = db;
    }
    // get last unitId
    async getLastUOMId() {
        try {
            const [rows] = await this.db.query(
                `SELECT unitId FROM units ORDER BY CAST(SUBSTRING(unitId, 8) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].unitId : null;
        } catch (err) {
            console.error(`Error fetching last unitId: ${err.message}`);
            throw new Error("Error fetching last unitId");
        }
    }
    // create unit of measurement
    async createUOM(details) {
        try {
            const { unitId, measurementType, unitName, description, createdBy } = details;
            const [result] = await this.db.query(
                `INSERT INTO units (unitId, measurementType, unitName, description, createdBy) VALUES (?, ?, ?, ?, ?)`,
                [unitId, measurementType, unitName, description, createdBy]
            );
            return result.insertId;
        } catch (err) {
            console.error(`Error creating unit of measurement from database: ${err.message}`);
            throw new Error("Error creating unit of measurement from database");
        }
    }
    // update unit of measurement details
    async updateUOM(unitId, details) {
        try {
            const { measurementType, unitName, description, updatedBy } = details;
            const [result] = await this.db.query(
                `UPDATE units SET measurementType = ?, unitName = ?, description = ?, updatedBy = ? WHERE unitId = ?`,
                [measurementType, unitName, description, updatedBy, unitId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating unit of measurement from database: ${err.message}`);
            throw new Error("Error updating unit of measurement from database");
        }
    }
    // get unit of measurement by unitId
    async getUOMById(unitId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM units WHERE unitId = ?`,
                [unitId]
            );
            return rows[0];
        } catch (err) {
            console.error(`Error fetching unit of measurement by unitId: ${err.message}`);
            throw new Error("Error fetching unit of measurement by unitId");
        }
    }
    // get all unit of measurements
    async getAllUOMs(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
            const [rows] = await this.db.query(
                `SELECT * FROM units LIMIT ?, ?`,
                [offset, pageSize]
            );
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) AS totalRecords FROM units`
            );
            return { totalRecords, rows };
        } catch (err) {
            console.error(`Error fetching all unit of measurements: ${err.message}`);
            throw new Error("Error fetching all unit of measurements");
        }
    }
}

export default UOMModel;