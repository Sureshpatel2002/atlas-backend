import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env') });

export const config = {
  env: process.env['NODE_ENV'] || 'development',
  port: parseInt(process.env['PORT'] || '4000', 10),
  
  // Database
  mongodb: {
    uri: process.env['MONGODB_URI'] || 'mongodb+srv://patelsureshaaaa:oQwMwcb5xkT9DQjw@cluster0.cyejt6h.mongodb.net/atlas',
  },
  
  // JWT
  jwt: {
    accessSecret: process.env['JWT_ACCESS_SECRET'] || 'default-access-secret',
    refreshSecret: process.env['JWT_REFRESH_SECRET'] || 'default-refresh-secret',
    accessTokenTtl: process.env['ACCESS_TOKEN_TTL'] || '15m',
    refreshTokenTtl: process.env['REFRESH_TOKEN_TTL'] || '30d',
  },
  
  // Email
  smtp: {
    host: process.env['SMTP_HOST'] || 'localhost',
    port: parseInt(process.env['SMTP_PORT'] || '1025', 10),
    user: process.env['SMTP_USER'] || '',
    pass: process.env['SMTP_PASS'] || '',
    fromEmail: process.env['FROM_EMAIL'] || 'Atlas <noreply@example.com>',
  },
  
  // Stripe
  stripe: {
    secret: process.env['STRIPE_SECRET'] || '',
    webhookSecret: process.env['STRIPE_WEBHOOK_SECRET'] || '',
  },
  
  // Storage
  s3: {
    endpoint: process.env['S3_ENDPOINT'] || 'http://localhost:4566',
    region: process.env['S3_REGION'] || 'us-east-1',
    bucket: process.env['S3_BUCKET'] || 'atlas-media',
    accessKeyId: process.env['S3_ACCESS_KEY_ID'] || 'test',
    secretAccessKey: process.env['S3_SECRET_ACCESS_KEY'] || 'test',
  },
  
  // Redis
  redis: {
    url: process.env['REDIS_URL'] || 'redis://localhost:6379',
  },
  
  // URLs
  baseUrl: process.env['BASE_URL'] || 'http://localhost:4000',
  clientUrl: process.env['CLIENT_URL'] || 'http://localhost:5173',
  
  // Feature Flags
  features: {
    shop: process.env['ENABLE_SHOP_MODULE'] === 'true',
    socketIo: process.env['ENABLE_SOCKET_IO'] === 'true',
  },
  
  // Security
  security: {
    rateLimitWindowMs: parseInt(process.env['RATE_LIMIT_WINDOW_MS'] || '900000', 10),
    rateLimitMaxRequests: parseInt(process.env['RATE_LIMIT_MAX_REQUESTS'] || '100', 10),
  },
  
  // Logging
  logging: {
    level: process.env['LOG_LEVEL'] || 'info',
  },
} as const;

export type Config = typeof config;
