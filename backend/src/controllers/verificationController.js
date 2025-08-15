const { prisma } = require('../config/database');
const logger = require('../utils/logger');

const verificationController = {
  async verifyPrescription(req, res) {
    try {
      const { hash } = req.query;
      const clientIp = req.ip || req.connection.remoteAddress;

      if (!hash) {
        return res.status(400).json({
          error: {
            message: 'Hash parameter is required',
            statusCode: 400
          }
        });
      }

      // Find prescription by hash
      const prescription = await prisma.prescription.findUnique({
        where: { sha256Hash: hash },
        include: {
          owner: {
            select: {
              role: true,
              username: true
            }
          }
        }
      });

      if (!prescription) {
        // Log verification attempt
        await prisma.verificationEvent.create({
          data: {
            prescriptionId: null,
            requestedByIp: clientIp,
            result: 'NOT_FOUND'
          }
        });

        return res.json({
          exists: false,
          message: 'Prescription not found'
        });
      }

      // Log successful verification
      await prisma.verificationEvent.create({
        data: {
          prescriptionId: prescription.id,
          requestedByIp: clientIp,
          result: 'VERIFIED'
        }
      });

      logger.info('Prescription verified', { 
        prescriptionId: prescription.id, 
        clientIp 
      });

      res.json({
        exists: true,
        prescriptionId: prescription.id,
        txHash: prescription.chainTxHash,
        anchoredAt: prescription.chainTxHash ? prescription.updatedAt : null,
        ownerRole: prescription.owner.role,
        createdAt: prescription.createdAt
      });

    } catch (error) {
      logger.error('Verification error:', error);
      res.status(500).json({
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      });
    }
  }
};

module.exports = verificationController;
