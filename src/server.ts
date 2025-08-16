import { config } from '@/config';
import { logger } from '@/common/utils/logger';
import { connectDB } from '@/db/connect';
import { setupRedis } from '@/common/utils/redis';
import { setupMetrics } from '@/common/utils/metrics';
import { server } from '@/app';

async function startServer(): Promise<void> {
  try {
    logger.info('Starting Atlas Business Directory API...');
    
    // Connect to MongoDB
    await connectDB();
    logger.info('MongoDB connected successfully');
    
    // Setup Redis (optional)
    try {
      await setupRedis();
      logger.info('Redis connected successfully');
    } catch (error) {
      logger.warn('Redis connection failed, continuing without Redis:', error);
    }
    
    // Setup metrics
    setupMetrics();
    logger.info('Metrics setup completed');
    
    // Start HTTP server
    server.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
      logger.info(`Environment: ${config.env}`);
      logger.info(`Health check: http://localhost:${config.port}/health`);
      logger.info(`API docs: http://localhost:${config.port}/docs`);
    });
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();
