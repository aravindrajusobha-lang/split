const request = require('supertest');
const app = require('../app');

describe('payment integration routes', () => {
  it('reports readiness without exposing credentials', async () => {
    const response = await request(app).get('/api/v1/payments/integration-status');

    expect(response.statusCode).toBe(200);
    expect(response.body.data.enabled).toBe(false);
    expect(response.body.data.livePaymentsEnabled).toBe(false);
    expect(response.body).not.toHaveProperty('data.clientSecret');
  });

  it('rejects bill payments instead of returning a fake success', async () => {
    const response = await request(app)
      .post('/api/v1/bills/pay')
      .send({ amount: 10000, billerId: 'not-a-real-biller' });

    expect(response.statusCode).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/provider onboarding/i);
  });
});
