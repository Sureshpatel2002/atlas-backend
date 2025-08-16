import pino from 'pino';
import { config } from '@/config';

export const logger = pino({
  level: config.logging.level,
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  },
  base: {
    env: config.env,
    pid: process.pid,
  },
  timestamp: () => `,"time":"${new Date().toISOString()}"`,
});

export const createChildLogger = (context: string) => {
  return logger.child({ context });
};

export const logError = (error: Error, context?: string, additionalData?: any) => {
  const logData: any = {
    message: error.message,
    stack: error.stack,
    name: error.name,
  };

  if (context) {
    logData.context = context;
  }

  if (additionalData) {
    logData.additionalData = additionalData;
  }

  logger.error(logData);
};

export const logRequest = (req: any, res: any, responseTime: number) => {
  logger.info({
    method: req.method,
    url: req.url,
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    userId: req.user?.userId,
  });
};
