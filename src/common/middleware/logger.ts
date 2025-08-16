import { Request, Response, NextFunction } from 'express';
import { logger } from '@/common/utils/logger';
import { recordHttpMetrics } from '@/common/utils/metrics';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const requestSize = req.headers['content-length'] ? parseInt(req.headers['content-length']) : 0;

  // Log request
  logger.info('Incoming request', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.userId,
    requestSize,
  });

  // Override res.end to capture response data
  const originalEnd = res.end;
  let responseSize = 0;

  res.end = function(chunk?: any, encoding?: any): any {
    const duration = Date.now() - startTime;
    responseSize = chunk ? Buffer.byteLength(chunk, encoding) : 0;

    // Log response
    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      responseSize,
      userId: req.user?.userId,
    });

    // Record metrics
    try {
      recordHttpMetrics(
        req.method,
        req.route?.path || req.path,
        res.statusCode,
        duration,
        requestSize,
        responseSize
      );
    } catch (metricsError) {
      logger.error('Failed to record request metrics:', metricsError);
    }

    // Call original end
    return originalEnd.call(this, chunk, encoding);
  };

  next();
};

export const responseLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    logger.info('Response sent', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length'),
      userId: req.user?.userId,
    });
  });

  next();
};

export const errorLogger = (error: Error, req: Request, res: Response, next: NextFunction): void => {
  logger.error('Request error', {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.userId,
      body: req.body,
      params: req.params,
      query: req.query,
    },
  });

  next(error);
};

export const performanceLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1000000; // Convert to milliseconds

    if (duration > 1000) { // Log slow requests (>1s)
      logger.warn('Slow request detected', {
        method: req.method,
        url: req.url,
        duration: `${duration.toFixed(2)}ms`,
        userId: req.user?.userId,
      });
    }
  });

  next();
};
