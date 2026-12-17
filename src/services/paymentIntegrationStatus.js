const billPayProviders = {
  setu: {
    label: 'Setu BBPS',
    required: [
      'SETU_BASE_URL',
      'SETU_PARTNER_ID',
      'SETU_CLIENT_ID',
      'SETU_CLIENT_SECRET',
      'SETU_AGENT_ID',
      'SETU_AGENT_CHANNEL',
      'SETU_CALLBACK_URL',
    ],
  },
  payu: {
    label: 'PayU BBPS',
    required: [
      'PAYU_BASE_URL',
      'PAYU_CLIENT_ID',
      'PAYU_CLIENT_SECRET',
      'PAYU_AGENT_ID',
    ],
  },
};

const paymentGateways = {
  cashfree: {
    label: 'Cashfree',
    required: ['CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY', 'CASHFREE_BASE_URL'],
  },
  razorpay: {
    label: 'Razorpay',
    required: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'],
  },
};

const isPresent = (environment, key) =>
  typeof environment[key] === 'string' && environment[key].trim().length > 0;

function getPaymentIntegrationStatus(environment = process.env) {
  const billPayProvider = environment.BBPS_PROVIDER || 'setu';
  const paymentGateway = environment.PAYMENT_GATEWAY || 'cashfree';
  const mode = environment.PAYMENT_MODE || 'sandbox';
  const billPayConfiguration = billPayProviders[billPayProvider];
  const gatewayConfiguration = paymentGateways[paymentGateway];
  const missingConfiguration = [
    ...(billPayConfiguration ? billPayConfiguration.required : ['BBPS_PROVIDER']),
    ...(gatewayConfiguration ? gatewayConfiguration.required : ['PAYMENT_GATEWAY']),
  ].filter(key => !isPresent(environment, key));
  const invalidConfiguration = [];

  if (!billPayConfiguration) invalidConfiguration.push('BBPS_PROVIDER');
  if (!gatewayConfiguration) invalidConfiguration.push('PAYMENT_GATEWAY');
  if (!['sandbox', 'production'].includes(mode)) {
    invalidConfiguration.push('PAYMENT_MODE');
  }
  if (billPayProvider === 'setu' && isPresent(environment, 'SETU_CALLBACK_URL')) {
    try {
      if (new URL(environment.SETU_CALLBACK_URL).protocol !== 'https:') {
        invalidConfiguration.push('SETU_CALLBACK_URL');
      }
    } catch {
      invalidConfiguration.push('SETU_CALLBACK_URL');
    }
  }

  const requiredEnvironmentPresent = missingConfiguration.length === 0
    && invalidConfiguration.length === 0;
  const integrationEnabled = environment.PAYMENT_INTEGRATION_ENABLED === 'true';
  const enabled = false;

  let message = 'Payment integration not configured. Please complete provider onboarding.';
  let reason = 'onboarding_required';

  if (invalidConfiguration.length) {
    message = 'Payment integration is disabled because its configuration is invalid.';
    reason = 'invalid_configuration';
  } else if (requiredEnvironmentPresent && integrationEnabled) {
    message = 'Payment processing is disabled until provider adapters are implemented and approved.';
    reason = 'adapter_unavailable';
  } else if (requiredEnvironmentPresent) {
    message = 'Provider credentials are present, but payment processing is disabled by configuration.';
    reason = 'disabled_by_configuration';
  }

  return {
    enabled,
    livePaymentsEnabled: false,
    mode,
    billPayProvider: billPayConfiguration ? billPayProvider : null,
    billPayProviderName: billPayConfiguration ? billPayConfiguration.label : null,
    paymentGateway: gatewayConfiguration ? paymentGateway : null,
    paymentGatewayName: gatewayConfiguration ? gatewayConfiguration.label : null,
    requiredEnvironmentPresent,
    missingConfiguration,
    invalidConfiguration,
    reason,
    message,
  };
}

module.exports = getPaymentIntegrationStatus;
