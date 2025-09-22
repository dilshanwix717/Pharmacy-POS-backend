/**
 * !!!!!!!!!!!!!!!!!!!!!!!!! 2025-01-22 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
import logger from "./logger.js";

export const activeUsers = new Map(); // Track user connections

export const initializeSocketServer = (io) => {
    io.on("connection", (socket) => {
        logger.info(`Socket.IO client connected: ${socket.id}`);

        socket.on("login", (userId) => {
            handleUserLogin(io, socket, userId);
        });

        socket.on("disconnect", () => {
            handleUserDisconnect(socket);
        });

        socket.on("error", (error) => {
            logger.error(`Socket.IO error: ${error.message}`);
        });
    });

    logger.info("Socket.IO server initialized");
};

/**
 * Handle user login and enforce single session per user.
 */
const handleUserLogin = (io, socket, userId) => {
    if (activeUsers.has(userId)) {
        const oldSocket = activeUsers.get(userId);
        oldSocket.emit("forceLogout", {
            message: "You were logged out because your account was used on another device."
        });
        oldSocket.disconnect();
    }

    activeUsers.set(userId, socket);
    socket.userId = userId;
    logger.info(`User ${userId} connected via Socket.IO`);
};

/**
 * Handle user disconnect: Remove user from active sessions.
 */
const handleUserDisconnect = (socket) => {
    if (socket.userId && activeUsers.has(socket.userId)) {
        activeUsers.delete(socket.userId);
        logger.info(`User ${socket.userId} disconnected`);
    }
};

/**
 * Gracefully close all Socket.IO connections.
 */
export const closeSocketServer = () => {
    activeUsers.forEach((socket, userId) => {
        socket.emit("serverShutdown", { message: "Server is shutting down." });
        socket.disconnect();
    });
};
/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!! 2025-01-22 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
// import { Server } from "socket.io";
// import jwt from "jsonwebtoken";
// import logger from "./logger.js";

// const activeUsers = new Map();

// export const initializeSocketServer = (io) => {
//     io.on("connection", (socket) => {
//         const token = socket.handshake.auth?.token;

//         if (!token) {
//             socket.disconnect(true);
//             return;
//         }

//         try {
//             const decoded = jwt.verify(token, process.env.JWT_SECRET);
//             const userKey = `${decoded.companyCode}:${decoded.userId}`;

//             // Force logout if already logged in
//             if (activeUsers.has(userKey)) {
//                 const oldSocket = activeUsers.get(userKey);
//                 oldSocket.emit("forceLogout", { message: "Logged in from another device." });
//                 oldSocket.disconnect();
//             }

//             // Store user's socket
//             activeUsers.set(userKey, socket);
//             logger.info(`User ${decoded.userId} authenticated via WebSocket.`);

//             socket.on("disconnect", () => {
//                 activeUsers.delete(userKey);
//                 logger.info(`User ${decoded.userId} disconnected.`);
//             });

//         } catch (err) {
//             logger.error(`WebSocket authentication failed: ${err.message}`);
//             socket.disconnect(true);
//         }
//     });
// };

// export const closeSocketServer = () => {
//     activeUsers.clear();
//     logger.info("Cleared all active user sessions.");
// };

// export { activeUsers };