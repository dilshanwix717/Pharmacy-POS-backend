/**
 * Main application file
 * @author Nadun Madhusanka
 * @support sanmwijethunga.support@gmail.com
 * @version 1.0
 * @module app
 */
import express, { json } from "express";
import cors from "cors";
import helmet from "helmet";
import { connectMasterDatabase } from "./config/database.js"; // Master database connection
import corsConfig from "./config/corsConfig.js";
import errorHandler from "./middlewares/errorHandler.js";
import logger from "./config/logger.js";
import setupSwaggerDocs from "./config/swaggerConfig.js";

import mainRoutes from "./routes/mainRoutes.js";

const app = express();

// Log incoming requests
app.use((req, res, next) => {
    const sanitizedUrl = req.originalUrl.split('?')[0]; // Removes everything after '?' in the URL
    logger.info(`${req.method} ${sanitizedUrl}`);
    //logger.info(`${req.method} ${req.url}`);
    next();
});

// Middleware setup
app.use(cors(corsConfig));
app.use(helmet());
app.use(json());

// Initialize Swagger
setupSwaggerDocs(app);

// Initialize Master Database with error handling
(async () => {
    try {
        await connectMasterDatabase();
        logger.info("Connected to Master Database successfully");
    } catch (error) {
        logger.error("Failed to initialize Master Database:", error.message);
        process.exit(1); // Exit process if critical connection fails
    }
})();

// Register Main Routes
app.use("/api", mainRoutes);

// Error handling
app.use(errorHandler);

export default app;
