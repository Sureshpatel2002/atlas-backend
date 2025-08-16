import { register, collectDefaultMetrics, Counter, Histogram, Gauge } from 'prom-client';
import { logger } from '@/common/utils/logger';

// Enable default metrics collection
collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route'],
  buckets: [0.1, 0.5, 1, 2, 5],
});

export const httpRequestSize = new Histogram({
  name: 'http_request_size_bytes',
  help: 'Size of HTTP requests in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 5000, 10000, 50000],
});

export const httpResponseSize = new Histogram({
  name: 'http_response_size_bytes',
  help: 'Size of HTTP responses in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 5000, 10000, 50000],
});

export const activeConnections = new Gauge({
  name: 'active_connections',
  help: 'Number of active connections',
});

export const databaseConnections = new Gauge({
  name: 'database_connections',
  help: 'Number of active database connections',
});

export const redisConnections = new Gauge({
  name: 'redis_connections',
  help: 'Number of active Redis connections',
});

export const jobQueueSize = new Gauge({
  name: 'job_queue_size',
  help: 'Number of jobs in the queue',
  labelNames: ['queue_name'],
});

export const jobProcessingDuration = new Histogram({
  name: 'job_processing_duration_seconds',
  help: 'Duration of job processing in seconds',
  labelNames: ['job_type'],
  buckets: [1, 5, 10, 30, 60, 300],
});

export const emailSentTotal = new Counter({
  name: 'emails_sent_total',
  help: 'Total number of emails sent',
  labelNames: ['template', 'status'],
});

export const fileUploadTotal = new Counter({
  name: 'file_uploads_total',
  help: 'Total number of file uploads',
  labelNames: ['file_type', 'status'],
});

export const searchQueriesTotal = new Counter({
  name: 'search_queries_total',
  help: 'Total number of search queries',
  labelNames: ['query_type'],
});

export const listingViewsTotal = new Counter({
  name: 'listing_views_total',
  help: 'Total number of listing views',
  labelNames: ['listing_id', 'user_type'],
});

export const userRegistrationsTotal = new Counter({
  name: 'user_registrations_total',
  help: 'Total number of user registrations',
  labelNames: ['role'],
});

export const subscriptionCreationsTotal = new Counter({
  name: 'subscription_creations_total',
  help: 'Total number of subscription creations',
  labelNames: ['plan_type'],
});

export const paymentTransactionsTotal = new Counter({
  name: 'payment_transactions_total',
  help: 'Total number of payment transactions',
  labelNames: ['status', 'payment_method'],
});

export const errorTotal = new Counter({
  name: 'errors_total',
  help: 'Total number of errors',
  labelNames: ['error_type', 'route'],
});

export const cacheHitRatio = new Gauge({
  name: 'cache_hit_ratio',
  help: 'Cache hit ratio (0-1)',
});

export const memoryUsage = new Gauge({
  name: 'memory_usage_bytes',
  help: 'Memory usage in bytes',
  labelNames: ['type'],
});

export const cpuUsage = new Gauge({
  name: 'cpu_usage_percent',
  help: 'CPU usage percentage',
});

export const diskUsage = new Gauge({
  name: 'disk_usage_bytes',
  help: 'Disk usage in bytes',
  labelNames: ['path'],
});

export function setupMetrics(): void {
  try {
    // Register all metrics
    register.registerMetric(httpRequestTotal);
    register.registerMetric(httpRequestDuration);
    register.registerMetric(httpRequestSize);
    register.registerMetric(httpResponseSize);
    register.registerMetric(activeConnections);
    register.registerMetric(databaseConnections);
    register.registerMetric(redisConnections);
    register.registerMetric(jobQueueSize);
    register.registerMetric(jobProcessingDuration);
    register.registerMetric(emailSentTotal);
    register.registerMetric(fileUploadTotal);
    register.registerMetric(searchQueriesTotal);
    register.registerMetric(listingViewsTotal);
    register.registerMetric(userRegistrationsTotal);
    register.registerMetric(subscriptionCreationsTotal);
    register.registerMetric(paymentTransactionsTotal);
    register.registerMetric(errorTotal);
    register.registerMetric(cacheHitRatio);
    register.registerMetric(memoryUsage);
    register.registerMetric(cpuUsage);
    register.registerMetric(diskUsage);

    logger.info('Metrics setup completed');
  } catch (error) {
    logger.error('Failed to setup metrics:', error);
  }
}

export function getMetrics(): Promise<string> {
  return register.metrics();
}

export function resetMetrics(): void {
  register.clear();
  setupMetrics();
}

// Update system metrics periodically
export function startSystemMetricsCollection(): void {
  setInterval(() => {
    // Memory usage
    const memUsage = process.memoryUsage();
    memoryUsage.set({ type: 'rss' }, memUsage.rss);
    memoryUsage.set({ type: 'heapTotal' }, memUsage.heapTotal);
    memoryUsage.set({ type: 'heapUsed' }, memUsage.heapUsed);
    memoryUsage.set({ type: 'external' }, memUsage.external);

    // CPU usage (simplified)
    const startUsage = process.cpuUsage();
    setTimeout(() => {
      const endUsage = process.cpuUsage(startUsage);
      const totalUsage = endUsage.user + endUsage.system;
      const totalTime = process.uptime() * 1000;
      const cpuPercent = (totalUsage / totalTime) * 100;
      cpuUsage.set(cpuPercent);
    }, 100);
  }, 5000); // Update every 5 seconds
}

// Helper function to record HTTP request metrics
export function recordHttpMetrics(method: string, route: string, statusCode: number, duration: number, requestSize?: number, responseSize?: number): void {
  try {
    httpRequestTotal.inc({ method, route, status_code: statusCode.toString() });
    httpRequestDuration.observe({ method, route }, duration / 1000); // Convert to seconds

    if (requestSize) {
      httpRequestSize.observe({ method, route }, requestSize);
    }

    if (responseSize) {
      httpResponseSize.observe({ method, route }, responseSize);
    }

    // Record errors
    if (statusCode >= 400) {
      errorTotal.inc({ error_type: 'http_error', route });
    }
  } catch (error) {
    logger.error('Failed to record HTTP metrics:', error);
  }
}

// Helper function to record job metrics
export function recordJobMetrics(jobType: string, duration: number, success: boolean): void {
  try {
    jobProcessingDuration.observe({ job_type: jobType }, duration / 1000);
    
    if (!success) {
      errorTotal.inc({ error_type: 'job_error', route: jobType });
    }
  } catch (error) {
    logger.error('Failed to record job metrics:', error);
  }
}
