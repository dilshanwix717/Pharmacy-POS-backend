class PayMethodModel {
    constructor(db) {
        this.db = db;
    }

    // get last inserted payMethodId
    async getLastPayMethodId(payMethodId) {
        try {
            const [rows] = await this.db.query(
                `SELECT payMethodId FROM payment_method ORDER BY CAST(SUBSTRING(payMethodId, 13) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].payMethodId : null;
        } catch (err) {
            console.error(`Error fetching last inserted payMethodId: ${err.message}`);
            throw new Error(`Error fetching last inserted payMethodId: ${err.message}`);
        }
    }

    // check whether the payMethod is assigned to any branch from paymethod_branch table
    async checkPayMethodBranch(payMethodId, branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM paymethod_branch WHERE payMethodId = ? AND branchId = ?`, 
                [payMethodId, branchId]
            );
            if (rows.length === 0) {
                const [result] = await this.db.query(
                    `INSERT INTO paymethod_branch (payMethodId, branchId) VALUES (?, ?)`, 
                    [payMethodId, branchId]
                );
                return result.insertId;
            }
            return rows[0].id;
        } catch (err) {
            console.error(`Error checking payMethod_branch: ${err.message}`);
            throw new Error(`Error checking payMethod_branch: ${err.message}`);
        }
    }

    // create new payMethod
    async createPayMethod(details) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
            const { payMethodId, branchIds, paymentMethod, additionalPayPercentage, additionalPayFixedAmount, discountPercentage, discountFixedAmount, createdBy } = details;

            // Check if payMethod already exists
            const [existingPayMethod] = await connection.query(
                `SELECT * FROM payment_method WHERE paymentMethod = ?`, 
                [paymentMethod]
            );

            if (existingPayMethod.length > 0) {
                throw new Error(`Payment method ${paymentMethod} already exists`);
            }

            // Insert new payment method
            await connection.query(
                `INSERT INTO payment_method (payMethodId, paymentMethod, additionalPayPercentage, additionalPayFixedAmount, discountPercentage, discountFixedAmount, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?)`, 
                [payMethodId, paymentMethod, additionalPayPercentage, additionalPayFixedAmount, discountPercentage, discountFixedAmount, createdBy]
            );

            // Assign payment method to branches
            for (const branchId of branchIds) {
                await this.checkPayMethodBranch(payMethodId, branchId);
            }

            await connection.commit();
        } catch (err) {
            await connection.rollback();
            console.error(`Error creating new payMethod: ${err.message}`);
            throw new Error(`Error creating new payMethod: ${err.message}`);
        } finally {
            connection.release();
        }
    }
    // update payMethod details
    async updatePayMethod(details) {
        const connection = await this.db.getConnection();
        try {
            await connection.beginTransaction();
            const { payMethodId, branchIds, paymentMethod, additionalPayPercentage, additionalPayFixedAmount, discountPercentage, discountFixedAmount, updatedBy } = details;
    
            // Check if payMethod already exists
            const [existingPayMethod] = await connection.query(
                `SELECT * FROM payment_method WHERE payMethodId = ?`, 
                [payMethodId]
            );
    
            if (existingPayMethod.length === 0) {
                throw new Error(`Payment method ${paymentMethod} does not exist`);
            }
    
            // Update payment method
            await connection.query(
                `UPDATE payment_method SET paymentMethod = ?, additionalPayPercentage = ?, additionalPayFixedAmount = ?, discountPercentage = ?, discountFixedAmount = ?, updatedBy = ? WHERE payMethodId = ?`, 
                [paymentMethod, additionalPayPercentage, additionalPayFixedAmount, discountPercentage, discountFixedAmount, updatedBy, payMethodId]
            );
    
            // Fetch existing branch assignments for the payMethodId
            const [existingBranchAssignments] = await connection.query(
                `SELECT branchId FROM paymethod_branch WHERE payMethodId = ?`, 
                [payMethodId]
            );
    
            const existingBranchIds = existingBranchAssignments.map(row => row.branchId);
    
            // Determine branchIds to add and remove
            const branchIdsToAdd = branchIds.filter(branchId => !existingBranchIds.includes(branchId));
            const branchIdsToRemove = existingBranchIds.filter(branchId => !branchIds.includes(branchId));
    
            // Add new branch assignments
            for (const branchId of branchIdsToAdd) {
                await connection.query(
                    `INSERT INTO paymethod_branch (payMethodId, branchId) VALUES (?, ?)`, 
                    [payMethodId, branchId]
                );
            }
    
            // Remove old branch assignments
            for (const branchId of branchIdsToRemove) {
                await connection.query(
                    `DELETE FROM paymethod_branch WHERE payMethodId = ? AND branchId = ?`, 
                    [payMethodId, branchId]
                );
            }
    
            await connection.commit();
        } catch (err) {
            await connection.rollback();
            console.error(`Error updating payMethod: ${err.message}`);
            throw new Error(`Error updating payMethod: ${err.message}`);
        } finally {
            connection.release();
        }
    }

    // get all payMethods with branches
    async getPayMethods() {
        try {
            const [rows] = await this.db.query(
                `SELECT pm.payMethodId, pb.branchId, pm.paymentMethod, pm.additionalPayPercentage, pm.additionalPayFixedAmount, pm.discountPercentage, pm.discountFixedAmount, pm.createdBy, pm.updatedBy FROM payment_method pm LEFT JOIN paymethod_branch pb ON pm.payMethodId = pb.payMethodId;`
            );
            return rows;
        } catch (err) {
            console.error(`Error fetching payMethods: ${err.message}`);
            throw new Error(`Error fetching payMethods: ${err.message}`);
        }
    }
    // get payMethod by payMethodId
    async getPayMethodById(payMethodId) {
        try {
            const [rows] = await this.db.query(
                `SELECT pm.payMethodId, pb.branchId, pm.paymentMethod, pm.additionalPayPercentage, pm.additionalPayFixedAmount, pm.discountPercentage, pm.discountFixedAmount, pm.createdBy, pm.updatedBy FROM payment_method pm LEFT JOIN paymethod_branch pb ON pm.payMethodId = pb.payMethodId WHERE pm.payMethodId = ?;`, 
                [payMethodId]
            );
            return rows;
        } catch (err) {
            console.error(`Error fetching payMethod by id: ${err.message}`);
            throw new Error(`Error fetching payMethod by id: ${err.message}`);
        }
    }
}

export default PayMethodModel;