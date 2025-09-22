import swaggerJsdoc from "swagger-jsdoc";
import { serve, setup } from "swagger-ui-express";
import logger from "./logger.js";
import path from "path";

const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Pharmacy POS API",
            version: "1.0.0",
            description: "API documentation for the Pharmacy POS system",
        },
        servers: [
            {
                url: process.env.DEV_SERVER_URL || "http://localhost:5000", // Dynamic server URL
                description: "Development server",
            },
            {
                url: process.env.PROD_SERVER_URL || "http://localhost:5000", // Dynamic server URL
                description: "Production server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: [
        path.resolve("src/routes/*.js"),
        path.resolve("src/components/**/*.js"),
    ], // Points to route files for documentation
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

const setupSwaggerDocs = (app) => {
    try {
        app.use("/api-docs", serve, setup(swaggerSpec));
        logger.info("Swagger Docs available at /api-docs");
    } catch (error) {
        logger.error("Failed to set up Swagger Docs:", error.message);
    }
};

export default setupSwaggerDocs;