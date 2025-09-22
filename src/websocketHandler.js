import broadcastMessage from "./config/websocket";
//const { broadcastMessage } = default;

const notifyStockLow = (medicineName, quantity) => {
    const message = {
        type: "LOW_STOCK_ALERT",
        data: { medicineName, quantity },
    };
    broadcastMessage(message);
};

const notifyExpiryAlert = (medicineName, expiryDate) => {
    const message = {
        type: "EXPIRY_ALERT",
        data: { medicineName, expiryDate },
    };
    broadcastMessage(message);
};

export default { notifyStockLow, notifyExpiryAlert };
