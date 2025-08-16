import { Request, Response } from 'express';
import { isConnected } from '@/db/connect';
import { getRedisClient } from '@/common/utils/redis';
import { getMetrics } from '@/common/utils/metrics';

export const healthCheck = async (req: Request, res: Response): Promise<void> => {
  try {
    const health: any = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env['NODE_ENV'] || 'development',
      version: process.env['npm_package_version'] || '1.0.0',
      services: {
        database: 'unknown',
        redis: 'unknown',
        memory: 'unknown',
      },
    };

    // Check database
    try {
      if (isConnected()) {
        health.services.database = 'healthy';
      } else {
        health.services.database = 'unhealthy';
        health.status = 'degraded';
      }
    } catch (error) {
      health.services.database = 'unhealthy';
      health.status = 'degraded';
    }

    // Check Redis
    try {
      const redis = getRedisClient();
      await redis.ping();
      health.services.redis = 'healthy';
    } catch (error) {
      health.services.redis = 'unhealthy';
      health.status = 'degraded';
    }

    // Check memory
    try {
      const memUsage = process.memoryUsage();
      const memUsageMB = {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      };

      // Consider memory healthy if RSS is under 1GB
      if (memUsageMB.rss < 1024) {
        health.services.memory = 'healthy';
      } else {
        health.services.memory = 'warning';
        if (health.status === 'healthy') {
          health.status = 'degraded';
        }
      }

      health.memoryUsage = memUsageMB;
    } catch (error) {
      health.services.memory = 'unknown';
    }

    // Determine overall status
    if (health.services.database === 'unhealthy' || health.services.redis === 'unhealthy') {
      health.status = 'unhealthy';
    }

    const statusCode = health.status === 'healthy' ? 200 : 
                      health.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json({
      success: true,
      data: health,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_FAILED',
        message: 'Health check failed',
      },
    });
  }
};

export const metricsEndpoint = async (req: Request, res: Response): Promise<void> => {
  try {
    const metrics = await getMetrics();
    res.set('Content-Type', 'text/plain');
    res.send(metrics);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'METRICS_ERROR',
        message: 'Failed to retrieve metrics',
      },
    });
  }
};

export const readinessCheck = async (req: Request, res: Response): Promise<any> => {
  try {
    // Check database connection
    if (!isConnected()) {
      return res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Database not connected',
        },
      });
    }
    
    // Check Redis connection
    try {
      const redis = getRedisClient();
      await redis.ping();
    } catch (error) {
      return res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Redis not connected',
        },
      });
    }
    
    res.json({
      success: true,
      data: {
        status: 'ready',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Service not ready',
      },
    });
  }
};
