const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient({
  log: [
    {
      emit: 'event',
      level: 'query',
    },
    {
      emit: 'event',
      level: 'error',
    },
    {
      emit: 'event',
      level: 'info',
    },
    {
      emit: 'event',
      level: 'warn',
    },
  ],
});

// Log queries in development
if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e) => {
    logger.debug('Query: ' + e.query);
    logger.debug('Params: ' + e.params);
    logger.debug('Duration: ' + e.duration + 'ms');
  });
}

prisma.$on('error', (e) => {
  logger.error('Prisma Error: ' + e.message);
});

prisma.$on('info', (e) => {
  logger.info('Prisma Info: ' + e.message);
});

prisma.$on('warn', (e) => {
  logger.warn('Prisma Warning: ' + e.message);
});

async function connectDatabase() {
  try {
    await prisma.$connect();
    logger.info('Database connection established');
  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
}

async function disconnectDatabase() {
  try {
    await prisma.$disconnect();
    logger.info('Database connection closed');
  } catch (error) {
    logger.error('Database disconnection failed:', error);
  }
}

module.exports = {
  prisma,
  connectDatabase,
  disconnectDatabase,
  /**
   * Returns database health information. Attempts provider-agnostic liveness checks.
   */
  checkDatabaseHealth: async () => {
    // Try SQL-compatible check first
    try {
      if (typeof prisma.$queryRaw === 'function') {
        // Simple no-op query for SQL engines
        // eslint-disable-next-line no-unused-expressions
        await prisma.$queryRaw`SELECT 1`;
        return { status: 'up', engine: 'sql' };
      }
    } catch (error) {
      logger.warn('Database SQL health check failed:', error);
    }

    // Fallback to Mongo ping if available
    try {
      if (typeof prisma.$runCommandRaw === 'function') {
        await prisma.$runCommandRaw({ ping: 1 });
        return { status: 'up', engine: 'mongodb' };
      }
    } catch (error) {
      logger.warn('Database Mongo health check failed:', error);
      return { status: 'down', error: error.message };
    }

    return { status: 'unknown' };
  }
};
