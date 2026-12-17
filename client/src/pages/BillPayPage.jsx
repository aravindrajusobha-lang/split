import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Cable,
  Droplets,
  Flame,
  Phone,
  PlayCircle,
  Smartphone,
  Tv,
  WalletCards,
  Wifi,
  Wrench,
  Zap,
  ShieldAlert,
} from 'lucide-react'
import { ErrorState, LoadingState } from '../components/QueryState'
import { useGetPaymentIntegrationStatusQuery } from '../services/api'

const categories = [
  { name: 'Electricity', description: 'Household power bills', icon: Zap },
  { name: 'Water', description: 'Water supply bills', icon: Droplets },
  { name: 'Shared motor / pump', description: 'Common motor expenses', icon: Wrench },
  { name: 'Piped gas', description: 'Residential gas bills', icon: Flame },
  { name: 'LPG cylinder', description: 'Cylinder bookings and bills', icon: Flame },
  { name: 'Mobile prepaid', description: 'Prepaid recharges', icon: Smartphone },
  { name: 'Mobile postpaid', description: 'Postpaid mobile bills', icon: Phone },
  { name: 'Landline', description: 'Landline bills', icon: Phone },
  { name: 'Broadband', description: 'Internet connection bills', icon: Wifi },
  { name: 'Fiber internet', description: 'Fiber connection bills', icon: Cable },
  { name: 'DTH', description: 'DTH subscriptions', icon: Tv },
  { name: 'Cable TV', description: 'Cable television bills', icon: Tv },
  { name: 'OTT subscriptions', description: 'Streaming subscriptions', icon: PlayCircle },
]

const providerDocumentation = {
  setu: {
    label: 'Setu BBPS',
    url: 'https://docs.setu.co/payments/billpay/api-integration/quickstart',
  },
  payu: {
    label: 'PayU BBPS',
    url: 'https://docs.payu.in/docs/bbps-integration-flow',
  },
}

export default function BillPayPage() {
  const integrationQuery = useGetPaymentIntegrationStatusQuery()

  if (integrationQuery.isLoading) return <LoadingState label="Checking payment provider setup…" />
  if (integrationQuery.error) {
    return <ErrorState error={integrationQuery.error} onRetry={integrationQuery.refetch} />
  }

  const integration = integrationQuery.data
  const providerDocumentationLink = providerDocumentation[integration.billPayProvider]

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Utility payments</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Pay bills</h1>
        <p className="mt-2 text-sm text-muted">
          Fetch and pay bills through an approved bill-payment provider.
        </p>
      </header>

      <section
        className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30 sm:p-6"
        role="status"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" size={21} />
          <div>
            <h2 className="font-bold text-amber-900 dark:text-amber-100">
              Payment integration not configured
            </h2>
            <p className="mt-2 text-sm text-amber-900 dark:text-amber-100">
              {integration.message}
            </p>
            <p className="mt-2 text-sm text-amber-900 dark:text-amber-100">
              {integration.mode === 'production'
                ? 'Production mode is selected, but live payments remain disabled.'
                : 'Sandbox mode is selected. No real payment can be made from this app.'}
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold">Bill categories</h2>
          <p className="mt-1 text-sm text-muted">
            Categories are shown for planning. Available billers will come from the connected
            provider; none are connected yet.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map(({ name, description, icon: Icon }) => (
            <article
              className="rounded-2xl border border-line bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              key={name}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">{name}</h3>
                  <p className="mt-1 text-xs text-muted">{description}</p>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                <WalletCards size={15} aria-hidden="true" />
                Provider connection required
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-bold">Provider onboarding</h2>
        <p className="mt-2 text-sm text-muted">
          Selected bill-payment provider: {integration.billPayProviderName || 'Not selected'}
          {' · '}
          Payment gateway: {integration.paymentGatewayName || 'Not selected'}
        </p>
        <p className="mt-2 text-sm text-muted">
          Biller names and customer fields must come from the connected provider catalogue.
          Ill-Split will not show invented billers or mark a payment successful without verified
          provider confirmation.
        </p>
        <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted">
          <li>Complete partner and agent onboarding with the selected bill-payment provider.</li>
          <li>Configure sandbox credentials and an HTTPS callback URL on the backend.</li>
          <li>Complete provider and BBPS approval before enabling production payments.</li>
        </ul>
        {providerDocumentationLink && (
          <a
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
            href={providerDocumentationLink.url}
            target="_blank"
            rel="noreferrer"
          >
            Read {providerDocumentationLink.label} onboarding requirements <ArrowRight size={16} />
          </a>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-bold">Continue with manual bills</h2>
        <p className="mt-2 text-sm text-muted">
          You can still add electricity, water, or shared motor expenses and track household
          contributions. Recording a contribution does not transfer money.
        </p>
        <Link className="primary-button mt-4 inline-flex items-center gap-2" to="/bills">
          Manage household bills <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  )
}
