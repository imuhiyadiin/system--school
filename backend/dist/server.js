"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
const logger_1 = require("./utils/logger");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        // Verify database connection
        await db_1.default.$connect();
        logger_1.logger.info('Connected to PostgreSQL database successfully.');
        const server = app_1.default.listen(PORT, () => {
            logger_1.logger.info(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        });
        const shutdown = async () => {
            logger_1.logger.info('Shutting down server...');
            server.close(async () => {
                logger_1.logger.info('Server closed. Disconnecting from database...');
                await db_1.default.$disconnect();
                logger_1.logger.info('Database disconnected. Exit.');
                process.exit(0);
            });
        };
        process.on('SIGTERM', shutdown);
        process.on('SIGINT', shutdown);
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
