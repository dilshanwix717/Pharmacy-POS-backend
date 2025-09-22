// server.js
/**
 * !!!!!!!!!!!!!!!!!!!!!!!!! 2025-01-22 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import app from "./app.js";
import logger from "./config/logger.js";
import { initializeSocketServer, closeSocketServer } from "./config/websocket.js";

const PORT = process.env.PORT || 3000;

// Create HTTP Server
const server = createServer(app);

// Initialize Socket.IO Server
const io = new SocketIOServer(server, {
    cors: {
        origin: "*", // Adjust this in production
        methods: ["GET", "POST"]
    }
});

initializeSocketServer(io);

// Start the server
server.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
});

// Handle server errors
server.on("error", (error) => {
    logger.error(`Server error: ${error.message}`);
});

const restart = async () => {
    logger.info("Restarting server...");

    closeSocketServer(); // Ensure WebSockets are properly closed
    server.close(() => {
        logger.info("HTTP server closed");
        process.exit(0); // Ensure the process fully exits before restart
    });

    // Fallback in case server.close() takes too long
    setTimeout(() => process.exit(1), 5000);
};

// const shutdown = async () => {
//     logger.info("Shutting down server...");

//     closeSocketServer(); // Ensure WebSockets are properly closed
//     server.close(() => {
//         logger.info("HTTP server closed");
//         process.exit(0); // Fully exit the process
//     });

//     setTimeout(() => process.exit(1), 5000); // Fallback exit
// };

// // Catch signals for proper shutdown
// process.on("SIGINT", shutdown);
// process.on("SIGTERM", shutdown);
// process.on("SIGUSR2", restart); // Nodemon sends SIGUSR2
const shutdown = async () => {
    try {
        logger.info("Shutting down server gracefully...");

        // Close WebSocket server
        closeSocketServer();

        // Close HTTP server gracefully
        server.close((err) => {
            if (err) {
                logger.error(`Error closing server: ${err.message}`);
                process.exit(1);
            } else {
                logger.info("HTTP server closed successfully.");
                process.exit(0);
            }
        });

        // Force exit if shutdown takes too long
        setTimeout(() => {
            logger.warn("Forcing shutdown due to timeout.");
            process.exit(1);
        }, 5000);

    } catch (error) {
        logger.error(`Shutdown error: ${error.message}`);
        process.exit(1);
    }
};

// Handle process signals
process.on("SIGINT", shutdown);  // Ctrl + C
//process.on("SIGTERM", shutdown); // Render or Docker shutdown
process.on("SIGUSR2", shutdown); // Nodemon restart

// Handle unexpected crashes
process.on("uncaughtException", (err) => {
    logger.error(`Uncaught Exception: ${err.message}`);
    console.error(err);
    shutdown();
});

process.on("unhandledRejection", (reason, promise) => {
    logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
    shutdown();
});

/**
 * !!!!!!!!!!!!!!!!!!!!!!!!! 2025-01-22 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
// import { createServer } from "http";
// import { Server as SocketIOServer } from "socket.io";
// import app from "./app.js";
// import logger from "./config/logger.js";
// import { initializeSocketServer, closeSocketServer } from "./config/websocket.js";

// const PORT = process.env.PORT || 3000;

// // Create HTTP Server
// const server = createServer(app);

// // Initialize Socket.IO Server
// const io = new SocketIOServer(server, {
//     cors: {
//         origin: "*",
//         methods: ["GET", "POST"]
//     }
// });

// initializeSocketServer(io); // Pass `io` to properly track users

// server.listen(PORT, () => {
//     logger.info(`Server is running on port ${PORT}`);
// });

// // Handle server errors
// server.on("error", (error) => {
//     logger.error(`Server error: ${error.message}`);
// });

// // Graceful shutdown
// const shutdown = async () => {
//     logger.info("Shutting down server...");
//     closeSocketServer();
//     server.close(() => {
//         logger.info("HTTP server closed");
//         process.exit(0);
//     });
//     setTimeout(() => process.exit(1), 5000);
// };

// // Graceful restart
// const restart = async () => {
//     logger.info("Restarting server...");
//     shutdown();
// };

// process.on("SIGINT", shutdown);
// process.on("SIGTERM", shutdown);
// process.on("SIGUSR2", restart); // Nodemon restart signal

// export { io };