const Redis = require('ioredis');
const logger = require('../utils/logger');

let redis;

async function connectRedis() {
  try {
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      logger.info('REDIS_URL not set. Skipping Redis connection.');
      return null;
    }

    // Avoid perpetual reconnect spam when Redis is not available
    redis = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });

    redis.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redis.on('close', () => {
      logger.warn('Redis connection closed');
    });

    await redis.connect();
    return redis;
  } catch (error) {
    logger.warn(`Redis unavailable: ${error.message}. Continuing without Redis.`);
    try { if (redis) await redis.disconnect(); } catch {}
    redis = null;
    return null;
  }
}

function getRedis() {
  if (!redis) {
    throw new Error('Redis not connected. Call connectRedis() first.');
  }
  return redis;
}

module.exports = {
  connectRedis,
  getRedis,
  /**
   * Lightweight liveness check for Redis
   */
  checkRedisHealth: async () => {
    try {
      if (!redis) return { status: 'down', error: 'not_connected' };
      const pong = await redis.ping();
      return pong === 'PONG' ? { status: 'up' } : { status: 'down', error: 'bad_pong' };
    } catch (error) {
      return { status: 'down', error: error.message };
    }
  }
};
