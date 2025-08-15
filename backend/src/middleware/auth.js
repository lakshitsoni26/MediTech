const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      error: {
        message: 'Access token required',
        statusCode: 401
      }
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    logger.warn('Invalid token attempt:', { token: token.substring(0, 10) + '...' });
    return res.status(403).json({
      error: {
        message: 'Invalid or expired token',
        statusCode: 403
      }
    });
  }
}

function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: {
          message: 'Authentication required',
          statusCode: 401
        }
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: {
          message: 'Insufficient permissions',
          statusCode: 403
        }
      });
    }

    next();
  };
}

async function requireVerifiedUser(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        doctorProfile: true,
        pharmacy: true
      }
    });

    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User not found',
          statusCode: 404
        }
      });
    }

    // Check if user is verified based on role
    if (user.role === 'doctor' && (!user.doctorProfile || !user.doctorProfile.verifiedAt)) {
      return res.status(403).json({
        error: {
          message: 'Doctor account not verified',
          statusCode: 403
        }
      });
    }

    if (user.role === 'pharmacist' && (!user.pharmacy || !user.pharmacy.verifiedAt)) {
      return res.status(403).json({
        error: {
          message: 'Pharmacy account not verified',
          statusCode: 403
        }
      });
    }

    req.userProfile = user;
    next();
  } catch (error) {
    logger.error('Error in requireVerifiedUser:', error);
    return res.status(500).json({
      error: {
        message: 'Internal server error',
        statusCode: 500
      }
    });
  }
}

module.exports = {
  authenticateToken,
  requireRole,
  requireVerifiedUser
};
