import app from './app';
import prisma from './config/db';
import { logger } from './utils/logger';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Verify database connection
    await prisma.$connect();
    logger.info('Connected to PostgreSQL database successfully.');

    const server = app.listen(PORT, () => {
      logger.info(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    const shutdown = async () => {
      logger.info('Shutting down server...');
      server.close(async () => {
        logger.info('Server closed. Disconnecting from database...');
        await prisma.$disconnect();
        logger.info('Database disconnected. Exit.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
