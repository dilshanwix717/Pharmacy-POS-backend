class DistributorModel {
    constructor(db) {
        this.db = db;
    }

    async getLastDistributorId() {
        try {
            const [rows] = await this.db.query(
                `SELECT distributorId FROM distributor ORDER BY CAST(SUBSTRING_INDEX(distributorId, '-', -1) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows.length > 0 ? rows[0].distributorId : null;
        } catch (err) {
            console.error(`Error fetching last distributorId: ${err.message}`);
            throw new Error("Error fetching last distributorId");
        }
    }

    async checkDistributorBranch(distributorId, branchId) {
        try {
            const [rows] = await this.db.query(
                `SELECT distributorId FROM distributor_branch WHERE distributorId = ? AND branchId = ?`,
                [distributorId, branchId]
            );
            if (rows.length === 0) {
                const [result] = await this.db.query(
                    `INSERT INTO distributor_branch (distributorId, branchId) VALUES (?, ?)`,
                    [distributorId, branchId]
                );
                return result.insertId;
            }
            return rows[0].id;
        } catch (err) {
            console.error(`Error checking distributor_branch: ${err.message}`);
            throw new Error("Error checking distributor_branch");
        }
    }

    async checkDistributorSupplier(distributorId, supplierId) {
        try {
            const [rows] = await this.db.query(
                `SELECT distributorId FROM distributor_supplier WHERE distributorId = ? AND supplierId = ?`,
                [distributorId, supplierId]
            );
            if (rows.length === 0) {
                const [result] = await this.db.query(
                    `INSERT INTO distributor_supplier (distributorId, supplierId) VALUES (?, ?)`,
                    [distributorId, supplierId]
                );
                return result.insertId;
            }
            return rows[0].id;
        } catch (err) {
            console.error(`Error checking distributor_supplier: ${err.message}`);
            throw new Error("Error checking distributor_supplier");
        }
    }

    async removeDistributorBranch(distributorId) {
        try {
            const [result] = await this.db.query(
                `DELETE FROM distributor_branch WHERE distributorId = ?`,
                [distributorId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error removing distributor_branch: ${err.message}`);
            throw new Error("Error removing distributor_branch");
        }
    }

    async removeDistributorSupplier(distributorId) {
        try {
            const [result] = await this.db.query(
                `DELETE FROM distributor_supplier WHERE distributorId = ?`,
                [distributorId]
            );
            return result.affectedRows;
        } catch (err) {
            console.error(`Error removing distributor_supplier: ${err.message}`);
            throw new Error("Error removing distributor_supplier");
        }
    }

    async createDistributor(details) {
        try {
            const { distributorId, distributorName, distributorContact1, distributorContact2, distributorEmail, distributorAddress, createdBy, branchIds, supplierIds } = details;
            
            const [result] = await this.db.query(
                `INSERT INTO distributor (distributorId, distributorName, distributorContact1, distributorContact2, distributorEmail, distributorAddress, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [distributorId, distributorName, distributorContact1, distributorContact2, distributorEmail, distributorAddress, createdBy]
            );

            for (const branchId of branchIds) {
                await this.checkDistributorBranch(distributorId, branchId);
            }

            for (const supplierId of supplierIds) {
                await this.checkDistributorSupplier(distributorId, supplierId);
            }

            return result.insertId;
        } catch (err) {
            console.error(`Error creating distributor: ${err.message}`);
            throw new Error("Error creating distributor");
        }
    }

    async updateDistributor(distributorId, details) {
        try {
            const { distributorName, distributorContact1, distributorContact2, distributorEmail, distributorAddress, updatedBy, branchIds, supplierIds } = details;

            const [result] = await this.db.query(
                `UPDATE distributor SET distributorName = ?, distributorContact1 = ?, distributorContact2 = ?, distributorEmail = ?, distributorAddress = ?, updatedBy = ? WHERE distributorId = ?`,
                [distributorName, distributorContact1, distributorContact2, distributorEmail, distributorAddress, updatedBy, distributorId]
            );

            await this.removeDistributorBranch(distributorId);
            for (const branchId of branchIds) {
                await this.checkDistributorBranch(distributorId, branchId);
            }

            await this.removeDistributorSupplier(distributorId);
            for (const supplierId of supplierIds) {
                await this.checkDistributorSupplier(distributorId, supplierId);
            }

            return result.affectedRows;
        } catch (err) {
            console.error(`Error updating distributor: ${err.message}`);
            throw new Error("Error updating distributor");
        }
    }

    async getDistributorById(distributorId) {
        try {
            const [rows] = await this.db.query(
                `SELECT * FROM distributor WHERE distributorId = ?`,
                [distributorId]
            );
            return rows.length > 0 ? rows[0] : null;
        } catch (err) {
            console.error(`Error fetching distributor details: ${err.message}`);
            throw new Error("Error fetching distributor details");
        }
    }

    // Get all distributors with pagination
    async getAllDistributors(page = 1, pageSize = 10) {
        try {
            const offset = (page - 1) * pageSize;
            const [rows] = await this.db.query(
                `SELECT * FROM distributor LIMIT ?, ?`,
                [offset, pageSize]
            );
            const [[{ totalRecords }]] = await this.db.query(
                `SELECT COUNT(*) as totalRecords FROM distributor`
            );

            return { rows, totalRecords };
        } catch (err) {
            console.error(`Error fetching distributors: ${err.message}`);
            throw new Error("Error fetching distributors");
        }
    }

    // Get branches for a specific distributor
    async getBranchesForDistributor(distributorId) {
        try {
            const [rows] = await this.db.query(
                `SELECT b.* FROM distributor_branch db
                 JOIN branch b ON db.branchId = b.branchId
                 WHERE db.distributorId = ?`,
                [distributorId]
            );
            return rows;
        } catch (err) {
            console.error(`Error fetching branches for distributor: ${err.message}`);
            throw new Error("Error fetching branches for distributor");
        }
    }

    // Get suppliers for a specific distributor
    async getSuppliersForDistributor(distributorId) {
        try {
            const [rows] = await this.db.query(
                `SELECT s.* FROM distributor_supplier ds
                 JOIN supplier s ON ds.supplierId = s.supplierId
                 WHERE ds.distributorId = ?`,
                [distributorId]
            );
            return rows;
        } catch (err) {
            console.error(`Error fetching suppliers for distributor: ${err.message}`);
            throw new Error("Error fetching suppliers for distributor");
        }
    }

    // Get all distributor details (including branches and suppliers)
    async getAllDistributorDetails(page = 1, pageSize = 10) {
        try {
            const { rows: distributors, totalRecords } = await this.getAllDistributors(page, pageSize);

            // Fetch branches and suppliers for each distributor
            const distributorDetails = await Promise.all(
                distributors.map(async (distributor) => {
                    const branches = await this.getBranchesForDistributor(distributor.distributorId);
                    const suppliers = await this.getSuppliersForDistributor(distributor.distributorId);
                    return {
                        ...distributor,
                        branches,
                        suppliers,
                    };
                })
            );

            return { distributorDetails, totalRecords };
        } catch (err) {
            console.error(`Error fetching distributor details: ${err.message}`);
            throw new Error("Error fetching distributor details");
        }
    }
}

export default DistributorModel;
