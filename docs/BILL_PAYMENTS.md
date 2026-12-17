# Bill payment integration status

Ill-Split currently supports manually entered household bills and contribution tracking. It does
not fetch utility bills or transfer money. The bill-payment routes return `503 Service
Unavailable` until a provider adapter is implemented and provider onboarding is complete.

## Setu BBPS onboarding

The official Setu quickstart says an integrator must:

1. Request a partner ID, client ID, and client secret from Setu.
2. Provide business details and complete BBPS agent setup to receive an agent ID.
3. Configure an HTTPS callback URL for asynchronous fetch, validation, payment, and dispute events.
   The callback URL must be publicly reachable; localhost is not suitable for provider callbacks.
4. Implement the API flows using Setu's official API reference.
5. Submit the required UX screens, run the provider's test cases, and receive production approval
   and production credentials before going live.

The documented v2 flow obtains an access token from `/api/v2/auth/token` using the partner ID and
the provider-issued client ID/secret. Bill fetch and payment are asynchronous: the app must use the
documented request/response flow or verified callbacks, and must not infer success from a request
being accepted. Payment values sent to BBPS are in paise.

Official references:

- [Setu BillPay API integration quickstart](https://docs.setu.co/payments/billpay/api-integration/quickstart)
- [Setu BillPay API reference](https://docs.setu.co/api/payments/billpay-v2-api-integration)
- [Setu paying bills guide](https://docs.setu.co/payments/billpay/api-integration/paying-bills/quickstart)
- [Setu webhooks](https://docs.setu.co/payments/billpay/api-integration/webhooks)

## Environment configuration

Copy the variables from `.env.example` into the backend `.env` only when Setu and the selected
payment gateway provide the corresponding credentials. Keep all secrets server-side; never expose
them through `VITE_*` variables or commit them to source control.

`PAYMENT_MODE` defaults to `sandbox`. `PAYMENT_INTEGRATION_ENABLED` defaults to `false`.
Changing either value does not enable payments in this build: provider API adapters, webhook
verification, user authentication and household ownership, payment reconciliation, and provider
approval must be completed and tested first. The existing household endpoints are a prototype and
do not provide the ownership checks required for real customer bill or payment data.

## Current API behaviour

- `GET /api/v1/payments/integration-status` reports readiness without returning secret values.
- Bill discovery, fetch, payment, status, receipt, gateway, webhook, and expense endpoints return
  an explicit unavailable response. They do not create simulated bills or successful payments.
- Existing manual household bill and contribution routes remain available.

Do not treat household contribution tracking as a payment gateway or BBPS settlement. A BBPS bill
payment and a member-to-member reimbursement are separate transactions and require separately
approved payment flows.
