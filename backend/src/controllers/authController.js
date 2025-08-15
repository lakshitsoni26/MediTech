const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

const authController = {
  async register(req, res) {
    try {
      const { email, username, password, role } = req.body;

      // Validate input
      if (!email || !username || !password || !role) {
        return res.status(400).json({
          error: {
            message: 'All fields are required',
            statusCode: 400
          }
        });
      }

      // Validate role
      if (!['doctor', 'pharmacist', 'admin'].includes(role)) {
        return res.status(400).json({
          error: {
            message: 'Invalid role. Must be doctor or pharmacist',
            statusCode: 400
          }
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email },
            { username }
          ]
        }
      });

      if (existingUser) {
        return res.status(409).json({
          error: {
            message: 'User with this email or username already exists',
            statusCode: 409
          }
        });
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const roleEnum = role.toUpperCase(); // DOCTOR | PHARMACIST | ADMIN
      const user = await prisma.user.create({
        data: {
          email,
          username,
          passwordHash: hashedPassword,
          role: roleEnum,
          status: 'PENDING'
        }
      });

      // Create role-specific profile
      if (role === 'doctor') {
        await prisma.doctorProfile.create({
          data: {
            userId: user.id,
            licenseNumber: '',
            govtId: '',
            verifiedAt: null
          }
        });
      } else if (role === 'pharmacist') {
        await prisma.pharmacy.create({
          data: {
            userId: user.id,
            name: '',
            registrationId: '',
            verifiedAt: null
          }
        });
      }

      logger.info('User registered successfully', { userId: user.id, role });

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          status: user.status
        }
      });

    } catch (error) {
      logger.error('Registration error:', error);
      res.status(500).json({
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      });
    }
  },

  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          error: {
            message: 'Username and password are required',
            statusCode: 400
          }
        });
      }

      // Find user
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { username },
            { email: username }
          ]
        }
      });

      if (!user) {
        return res.status(401).json({
          error: {
            message: 'Invalid credentials',
            statusCode: 401
          }
        });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({
          error: {
            message: 'Invalid credentials',
            statusCode: 401
          }
        });
      }

      // Generate tokens
      const accessToken = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      logger.info('User logged in successfully', { userId: user.id });

      res.json({
        message: 'Login successful',
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
          status: user.status
        }
      });

    } catch (error) {
      logger.error('Login error:', error);
      res.status(500).json({
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      });
    }
  },

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: {
            message: 'Refresh token is required',
            statusCode: 400
          }
        });
      }

      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      
      // Get user
      const user = await prisma.user.findUnique({
        where: { id: decoded.id }
      });

      if (!user) {
        return res.status(401).json({
          error: {
            message: 'Invalid refresh token',
            statusCode: 401
          }
        });
      }

      // Generate new access token
      const newAccessToken = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.json({
        accessToken: newAccessToken
      });

    } catch (error) {
      logger.error('Token refresh error:', error);
      res.status(401).json({
        error: {
          message: 'Invalid refresh token',
          statusCode: 401
        }
      });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          status: true,
          createdAt: true,
          doctorProfile: {
            select: {
              licenseNumber: true,
              govtId: true,
              verifiedAt: true
            }
          },
          pharmacy: {
            select: {
              name: true,
              registrationId: true,
              verifiedAt: true
            }
          }
        }
      });

      res.json({ user });

    } catch (error) {
      logger.error('Get profile error:', error);
      res.status(500).json({
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      });
    }
  },

  async logout(req, res) {
    // In a stateless JWT system, logout is handled client-side
    // You could implement a blacklist for refresh tokens if needed
    res.json({ message: 'Logged out successfully' });
  }
};

module.exports = authController;
