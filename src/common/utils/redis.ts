import { createClient, RedisClientType } from 'redis';
import { config } from '@/config';
import { logger } from '@/common/utils/logger';

let redisClient: RedisClientType | null = null;

export const setupRedis = async (): Promise<RedisClientType> => {
  if (redisClient) {
    return redisClient;
  }

  try {
    redisClient = createClient({
      url: config.redis.url,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            logger.error('Redis max reconnection attempts reached');
            return new Error('Max reconnection attempts reached');
          }
          return Math.min(retries * 100, 3000);
        },
      },
    });

    redisClient.on('error', (err) => {
      logger.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected');
    });

    redisClient.on('reconnecting', () => {
      logger.info('Redis reconnecting...');
    });

    redisClient.on('ready', () => {
      logger.info('Redis ready');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Failed to connect to Redis:', error);
    throw error;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call setupRedis() first.');
  }
  return redisClient;
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis connection closed');
  }
};

// Redis operations
export const setKey = async (key: string, value: string, ttl?: number): Promise<void> => {
  const client = getRedisClient();
  if (ttl) {
    await client.setEx(key, ttl, value);
  } else {
    await client.set(key, value);
  }
};

export const getKey = async (key: string): Promise<string | null> => {
  const client = getRedisClient();
  return await client.get(key);
};

export const deleteKey = async (key: string): Promise<number> => {
  const client = getRedisClient();
  return await client.del(key);
};

export const keyExists = async (key: string): Promise<boolean> => {
  const client = getRedisClient();
  const exists = await client.exists(key);
  return exists === 1;
};

export const incrementKey = async (key: string): Promise<number> => {
  const client = getRedisClient();
  return await client.incr(key);
};

export const setHash = async (key: string, field: string, value: string): Promise<void> => {
  const client = getRedisClient();
  await client.hSet(key, field, value);
};

export const getHash = async (key: string, field: string): Promise<string | null> => {
  const client = getRedisClient();
  return await client.hGet(key, field);
};

export const getAllHash = async (key: string): Promise<Record<string, string>> => {
  const client = getRedisClient();
  return await client.hGetAll(key);
};

export const deleteHash = async (key: string, field: string): Promise<number> => {
  const client = getRedisClient();
  return await client.hDel(key, field);
};

export const setList = async (key: string, values: string[]): Promise<void> => {
  const client = getRedisClient();
  await client.lPush(key, values);
};

export const getList = async (key: string, start: number = 0, end: number = -1): Promise<string[]> => {
  const client = getRedisClient();
  return await client.lRange(key, start, end);
};

export const addToList = async (key: string, value: string): Promise<number> => {
  const client = getRedisClient();
  return await client.rPush(key, value);
};

export const removeFromList = async (key: string, value: string): Promise<number> => {
  const client = getRedisClient();
  return await client.lRem(key, 1, value);
};

export const setExpiry = async (key: string, ttl: number): Promise<boolean> => {
  const client = getRedisClient();
  return await client.expire(key, ttl);
};

export const getTTL = async (key: string): Promise<number> => {
  const client = getRedisClient();
  return await client.ttl(key);
};
