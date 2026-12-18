const request = require('supertest');
const app = require('../app');

describe('Health check', () => {
  it('should return the API status at the root path', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      success: true,
      message: 'Smart Split API is running successfully 🚀',
    });
  });

  it('should return status 200 and success true', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('OK');
  });
});

