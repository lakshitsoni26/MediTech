const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const prescriptionRoutes = require('./routes/prescriptions');
const verificationRoutes = require('./routes/verification');
const aiRoutes = require('./routes/ai');
const blockchainRoutes = require('./routes/blockchain');
const adminRoutes = require('./routes/admin');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Health check endpoint with dependency checks
app.get('/health', async (req, res) => {
  const { checkDatabaseHealth } = require('./config/database');
  const { checkRedisHealth } = require('./config/redis');
  const results = await Promise.allSettled([checkDatabaseHealth(), checkRedisHealth()]);
  const db = results[0].status === 'fulfilled' ? results[0].value : { status: 'down', error: 'exception' };
  const redis = results[1].status === 'fulfilled' ? results[1].value : { status: 'down', error: 'exception' };

  const healthy = db.status === 'up'; // Only require database for healthy status
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    dependencies: {
      database: db,
      redis: redis
    }
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/verify', verificationRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/blockchain', blockchainRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
