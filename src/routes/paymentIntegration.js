const express = require('express');
const getPaymentIntegrationStatus = require('../services/paymentIntegrationStatus');

const router = express.Router();

const integrationUnavailable = (_req, res) => {
  const status = getPaymentIntegrationStatus();
  res.status(503).json({
    success: false,
    data: null,
    message: status.message,
    errors: null,
  });
};

router.get('/payments/integration-status', (_req, res) => {
  res.json({
    success: true,
    data: getPaymentIntegrationStatus(),
    message: 'Payment integration status',
    errors: null,
  });
});

router.get('/bills/categories', integrationUnavailable);
router.get('/bills/billers/search', integrationUnavailable);
router.get('/bills/billers/:category', integrationUnavailable);
router.post('/bills/fetch', integrationUnavailable);
router.get('/bills/fetch-status/:referenceId', integrationUnavailable);
router.post('/bills/validate', integrationUnavailable);
router.post('/bills/pay', integrationUnavailable);
router.get('/bills/payment-status/:referenceId', integrationUnavailable);
router.get('/bills/history', integrationUnavailable);
router.get('/bills/receipt/:paymentId', integrationUnavailable);

router.post('/payments/create-order', integrationUnavailable);
router.post('/payments/verify', integrationUnavailable);
router.get('/payments/status/:paymentId', integrationUnavailable);
router.get('/payments/history', integrationUnavailable);

router.post('/webhooks/setu', integrationUnavailable);
router.post('/webhooks/payu', integrationUnavailable);
router.post('/webhooks/cashfree', integrationUnavailable);
router.post('/webhooks/razorpay', integrationUnavailable);

router.post('/expenses/create', integrationUnavailable);
router.get('/expenses/my-expenses', integrationUnavailable);
router.get('/expenses/:expenseId', integrationUnavailable);
router.post('/expenses/:expenseId/split', integrationUnavailable);
router.post('/expenses/:expenseId/pay-share', integrationUnavailable);
router.get('/expenses/:expenseId/balances', integrationUnavailable);

module.exports = router;
