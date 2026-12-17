const getPaymentIntegrationStatus = require('../services/paymentIntegrationStatus');

describe('payment integration status', () => {
  it('defaults to disabled sandbox mode and lists missing Setu/Cashfree configuration', () => {
    const status = getPaymentIntegrationStatus({});

    expect(status.enabled).toBe(false);
    expect(status.livePaymentsEnabled).toBe(false);
    expect(status.mode).toBe('sandbox');
    expect(status.missingConfiguration).toContain('SETU_CLIENT_ID');
    expect(status.missingConfiguration).toContain('CASHFREE_APP_ID');
  });

  it('does not enable payments merely because provider credentials are configured', () => {
    const status = getPaymentIntegrationStatus({
      BBPS_PROVIDER: 'setu',
      PAYMENT_GATEWAY: 'cashfree',
      PAYMENT_MODE: 'sandbox',
      PAYMENT_INTEGRATION_ENABLED: 'true',
      SETU_BASE_URL: 'https://sandbox.example.invalid',
      SETU_PARTNER_ID: 'partner',
      SETU_CLIENT_ID: 'client',
      SETU_CLIENT_SECRET: 'secret',
      SETU_AGENT_ID: 'agent',
      SETU_AGENT_CHANNEL: 'web',
      SETU_CALLBACK_URL: 'https://callbacks.example.invalid/setu',
      CASHFREE_APP_ID: 'app',
      CASHFREE_SECRET_KEY: 'secret',
      CASHFREE_BASE_URL: 'https://sandbox.example.invalid',
    });

    expect(status.requiredEnvironmentPresent).toBe(true);
    expect(status.enabled).toBe(false);
    expect(status.reason).toBe('adapter_unavailable');
  });

  it('rejects non-HTTPS Setu callback URLs', () => {
    const status = getPaymentIntegrationStatus({
      SETU_CALLBACK_URL: 'http://localhost:5000/webhooks/setu',
    });

    expect(status.invalidConfiguration).toContain('SETU_CALLBACK_URL');
    expect(status.enabled).toBe(false);
  });

  it('does not expose credential values in its response', () => {
    const status = getPaymentIntegrationStatus({
      SETU_CLIENT_SECRET: 'do-not-return-this',
    });

    expect(JSON.stringify(status)).not.toContain('do-not-return-this');
  });
});
