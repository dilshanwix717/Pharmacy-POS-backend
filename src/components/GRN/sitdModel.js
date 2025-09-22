// Stock Insert Transaction Model
class StockInsertTransactionDetailModel {
    constructor(db) {
        this.db = db;
    }

    // get the last inserted sithId
    async getLastInsertedSithId() {
        try {
            const [rows] = await this.db.query(
                `SELECT sithId FROM stock_insert_transaction ORDER BY CAST(SUBSTRING(sitId, 8) AS UNSIGNED) DESC LIMIT 1`
            );
            return rows[0]?.sithId;
        } catch (err) {
            console.error(`Error fetching last inserted sithId: ${err.message}`);
            throw new Error("Error fetching last inserted sithId");
        }
    }
}

export default StockInsertTransactionDetailModel;