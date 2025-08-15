const request = require('supertest');
const app = require('../app');

describe('Authentication Endpoints', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new doctor user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'doctor@test.com',
          username: 'testdoctor',
          password: 'password123',
          role: 'doctor'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.message).toBe('User registered successfully');
      expect(res.body.user.role).toBe('doctor');
    });

    it('should return 400 for missing fields', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'test@test.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('OK');
    });
  });
});
