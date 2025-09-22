class PrescriptionModel {
    constructor(db) {
        this.db = db;
    }

    // get last inserted prescriptionId PresID-1
    async getLastPrescriptionId() {
        try {
            const [rows] = await this.db.query(
                `SELECT prescriptionId FROM prescription ORDER BY CAST(SUBSTRING(prescriptionId, 8) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].prescriptionId : null;
        } catch (err) {
            console.error(`Error fetching last inserted prescriptionId: ${err.message}`);
            throw new Error(`Error fetching last inserted prescriptionId: ${err.message}`);
        }
    }
    // Create a new prescription record.
    async createPrescription(data) {
        const query = `
            INSERT INTO prescription 
            (prescriptionId, branchId, customerId, doctorName, prescriptionDate, patientName, patientAge, driveImgLink, details, createdBy)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await this.db.query(query, [
            data.prescriptionId,
            data.branchId,
            data.customerId,
            data.doctorName,
            data.prescriptionDate,
            data.patientName,
            data.patientAge,
            data.driveImgLink,
            data.details,
            data.createdBy,
        ]);
        return { id: result.insertId, ...data };
    }

    // Update an existing prescription record.
    // async updatePrescription(data) {
    //     const query = `
    //         UPDATE prescription 
    //         SET customerId = ?, doctorName = ?, prescriptionDate = ?, patientName = ?, patientAge = ?, driveImgLink = ?, details = ?
    //         WHERE prescriptionId = ?
    //     `;
    //     await this.db.query(query, [
    //         data.customerId,
    //         data.doctorName,
    //         data.prescriptionDate,
    //         data.patientName,
    //         data.patientAge,
    //         data.driveImgLink,
    //         data.details,
    //         data.prescriptionId,
    //     ]);
    //     return data;
    // }
    // Update an existing prescription record.
    async updatePrescription(data) {
        const query = `
            UPDATE prescription 
            SET branchId = ?, customerId = ?, doctorName = ?, prescriptionDate = ?, patientName = ?, patientAge = ?, driveImgLink = ?, details = ?, updatedBy = ?
            WHERE prescriptionId = ?
        `;
        await this.db.query(query, [
            data.branchId,
            data.customerId,
            data.doctorName,
            data.prescriptionDate,
            data.patientName,
            data.patientAge,
            data.driveImgLink,
            data.details,
            data.updatedBy,
            data.prescriptionId,
        ]);
        return data;
    }

    /**
     * Get all prescription records.
     * @returns {Array} - All prescription records.
     */
    async getAllPrescriptions() {
        const query = `SELECT * FROM prescription ORDER BY prescriptionDate DESC`;
        const [rows] = await this.db.query(query);
        return rows;
    }

    /**
     * Get a prescription record by ID.
     * @param {string} prescriptionId - The prescription ID.
     * @returns {object} - The prescription record.
     */
    async getPrescriptionById(prescriptionId) {
        const query = `SELECT * FROM prescription WHERE prescriptionId = ?`;
        const [rows] = await this.db.query(query, [prescriptionId]);
        return rows[0];
    }
    
    /**
     * Update branch driveFolderId when creating a prescription if the drive folder is not created
     * @param {string} branchId - The branch ID.
     * @param {string} driveFolderId - The drive folder ID.
     * 
     */
    async updateBranchDriveFolderId(branchId, driveFolderId) {
        const query = `
            UPDATE branch 
            SET driveFolderId = ?
            WHERE branchId = ?
        `;
        await this.db.query(query, [driveFolderId, branchId]);
        return driveFolderId;
    }
}

export default PrescriptionModel;