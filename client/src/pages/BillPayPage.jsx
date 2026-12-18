import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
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
} from 'lucide-react'
import { useGetPaymentIntegrationStatusQuery } from '../services/api'
import { demoCategories, waterProviderGroups } from '../data/demoProviders'
import { currency } from '../utils/format'
import BillsPage from './BillsPage'

const categories = [
  { ...demoCategories[0], icon: Zap, demoAmount: 86.4 },
  { ...demoCategories[1], icon: Droplets, demoAmount: 32.5 },
  { ...demoCategories[2], icon: Wrench, demoAmount: 18 },
  { ...demoCategories[3], icon: Flame, demoAmount: 27.75 },
  { ...demoCategories[4], icon: Flame, demoAmount: 14.2 },
  { ...demoCategories[5], icon: Smartphone, demoAmount: 10 },
  { ...demoCategories[6], icon: Phone, demoAmount: 42.8 },
  { ...demoCategories[7], icon: Phone, demoAmount: 23.6 },
  { ...demoCategories[8], icon: Wifi, demoAmount: 49.99 },
  { ...demoCategories[9], icon: Cable, demoAmount: 58.25 },
  { ...demoCategories[10], icon: Tv, demoAmount: 21.5 },
  { ...demoCategories[11], icon: Tv, demoAmount: 19.75 },
  { ...demoCategories[12], icon: PlayCircle, demoAmount: 12.99 },
]

const paymentMethods = [
  { value: 'upi', label: 'UPI' },
  { value: 'card', label: 'Debit / credit card' },
  { value: 'netbanking', label: 'Net banking' },
  { value: 'wallet', label: 'Wallet' },
]

const banks = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank']
const wallets = ['Paytm', 'PhonePe', 'Amazon Pay']

export default function BillPayPage() {
  const integrationQuery = useGetPaymentIntegrationStatusQuery()
  const { pathname } = useLocation()
  const providerRouteCategory = categories.find(
    (category) => ['electricity', 'water', 'motor', 'piped-gas', 'lpg', 'prepaid', 'postpaid', 'landline', 'broadband', 'fiber', 'dth', 'cable', 'ott'].includes(category.id) && pathname === `/pay-bills/${category.id}`,
  )
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [providerChoice, setProviderChoice] = useState('')
  const [selectedWaterState, setSelectedWaterState] = useState(waterProviderGroups[0].state)
  const [selectedExpenseName, setSelectedExpenseName] = useState('')
  const [consumerId, setConsumerId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [paymentDetail, setPaymentDetail] = useState('')
  const [amount, setAmount] = useState('')
  const [amountCategoryId, setAmountCategoryId] = useState('')
  const [demoPayments, setDemoPayments] = useState([])

  const selectedCategoryIdForRoute = providerRouteCategory?.id || selectedCategoryId
  const selectedCategory = categories.find((category) => category.id === selectedCategoryIdForRoute)
  const selectedProvider = selectedCategory?.providers.includes(providerChoice)
    ? providerChoice
    : selectedCategory?.providers[0] || ''
  const activeWaterProviderGroup = selectedCategory?.id === 'water'
    ? selectedCategory.providerGroups.find((group) => group.state === selectedWaterState) || selectedCategory.providerGroups[0]
    : null
  const providerOptions = selectedCategory?.id === 'water'
    ? activeWaterProviderGroup.providers.map((provider) => ({
      label: provider,
      value: `${activeWaterProviderGroup.state} — ${provider}`,
    }))
    : selectedCategory?.providers.map((provider) => ({
      label: provider,
      value: provider,
      detail: selectedCategory.providerRates?.[provider],
    })) || []
  const selectedExpenseCategory = selectedCategory?.expenseCategories?.find(
    (expenseCategory) => expenseCategory.name === selectedExpenseName,
  ) || selectedCategory?.expenseCategories?.[0]
  const selectedAmount = amountCategoryId === selectedCategory?.id && amount
    ? amount
    : selectedCategory?.demoAmount.toFixed(2) || ''
  const selectedMethod = paymentMethods.find((method) => method.value === paymentMethod)

  function selectCategory(category) {
    setSelectedCategoryId(category.id)
    setProviderChoice(category.providers[0])
    setAmount(category.demoAmount.toFixed(2))
    setAmountCategoryId(category.id)
  }

  function changePaymentMethod(event) {
    setPaymentMethod(event.target.value)
    setPaymentDetail('')
  }

  function handleDemoPayment(event) {
    event.preventDefault()
    const paymentAmount = Number(selectedAmount)
    const requiresDetail = paymentMethod !== 'card'
    if (!selectedCategory || !selectedCategory.providers.includes(selectedProvider) || !consumerId.trim() || (requiresDetail && !paymentDetail.trim()) || !Number.isFinite(paymentAmount) || paymentAmount <= 0) return

    setDemoPayments((payments) => [{
      id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      category: selectedCategory.name,
      provider: selectedProvider,
      expenseCategory: selectedCategory.id === 'motor' ? selectedExpenseCategory : null,
      method: selectedMethod.label,
      consumerId: consumerId.trim(),
      amount: paymentAmount,
      createdAt: new Date().toLocaleString(),
    }, ...payments])
    setConsumerId('')
    setPaymentDetail('')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {!providerRouteCategory && pathname === '/pay-bills' && <BillsPage />}
      <header>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Utility payments</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          {providerRouteCategory
            ? providerRouteCategory.id === 'motor'
              ? 'Shared motor / pump options'
              : `${providerRouteCategory.name} provider options`
            : 'Pay bills'}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {providerRouteCategory
            ? providerRouteCategory.id === 'motor'
              ? 'Choose a community provider and expense category, then preview your payment.'
              : `Choose a ${providerRouteCategory.name.toLowerCase()} provider and preview your payment.`
            : 'Select a category to view its providers and payment options.'}
        </p>
        {providerRouteCategory && (
          <Link className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300" to="/pay-bills">
            <ArrowLeft size={16} /> All bill categories
          </Link>
        )}
      </header>

      {integrationQuery.error ? (
        <section
          className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-900 dark:bg-rose-950/30 sm:p-6"
          role="alert"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-rose-900 dark:text-rose-100">Live payments unavailable</h2>
              <p className="mt-2 text-sm text-rose-900 dark:text-rose-100">
                {integrationQuery.error.data?.message || 'Could not load provider status.'} No money will be transferred.
              </p>
            </div>
            <button className="text-sm font-semibold text-rose-900 underline dark:text-rose-100" type="button" onClick={integrationQuery.refetch}>
              Retry
            </button>
          </div>
        </section>
      ) : integrationQuery.isLoading ? (
        <section className="rounded-2xl border border-line bg-white p-5 text-sm text-muted dark:border-slate-800 dark:bg-slate-900" role="status">
          Checking provider status…
        </section>
      ) : null}

      {!providerRouteCategory && (
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold">Bill categories</h2>
            <p className="mt-1 text-sm text-muted">Choose a category to continue.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => {
              const { name, description, icon: Icon } = category
              return (
                <article
                  className={`rounded-2xl border bg-white p-4 dark:bg-slate-900 ${selectedCategoryId === category.id ? 'border-brand-500 ring-2 ring-brand-100 dark:border-brand-400 dark:ring-brand-500/20' : 'border-line dark:border-slate-800'}`}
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
                  <p className="mt-4 flex items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-300">
                    <WalletCards size={15} aria-hidden="true" />
                    {category.id === 'electricity'
                      ? `${category.providers.length} distributors available`
                      : category.id === 'water'
                        ? `${category.providers.length} providers available`
                        : category.id === 'motor'
                          ? `${category.providers.length} community providers available`
                        : category.id === 'piped-gas' || category.id === 'lpg' || category.id === 'prepaid' || category.id === 'postpaid' || category.id === 'landline' || category.id === 'broadband' || category.id === 'fiber' || category.id === 'dth' || category.id === 'cable' || category.id === 'ott'
                            ? `${category.providers.length} providers available`
                        : category.providerLinks?.length
                          ? 'Official payment portals'
                          : `Provider: ${category.providers[0]}`}
                  </p>
                  {['electricity', 'water', 'motor', 'piped-gas', 'lpg', 'prepaid', 'postpaid', 'landline', 'broadband', 'fiber', 'dth', 'cable', 'ott'].includes(category.id) ? (
                    <Link
                      className="secondary-button mt-4 flex min-h-9 w-full items-center justify-center !px-3 !py-2 text-xs"
                      to={`/pay-bills/${category.id}`}
                    >
                      {category.id === 'motor' ? 'View motor / pump options' : `View ${category.name.toLowerCase()} providers`}
                    </Link>
                  ) : (
                    <button
                      className="secondary-button mt-4 min-h-9 w-full !px-3 !py-2 text-xs"
                      type="button"
                      aria-pressed={selectedCategoryId === category.id}
                      onClick={() => selectCategory(category)}
                    >
                      {selectedCategoryId === category.id ? 'Selected' : 'Select'}
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}

      {providerRouteCategory?.providerLinks?.length > 0 && (
        <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <h2 className="text-lg font-bold">{providerRouteCategory.name} provider options</h2>
          <p className="mt-1 text-sm text-muted">Choose a provider to continue on its site or booking page.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {providerRouteCategory.providerLinks.map((provider) => (
              <a
                key={provider.name}
                className="secondary-button flex min-h-11 items-center justify-center !px-3 !py-2 text-sm"
                href={provider.url}
                target="_blank"
                rel="noreferrer"
              >
                Open {provider.name}
              </a>
            ))}
          </div>
        </section>
      )}

      {selectedCategory && !selectedCategory.providerLinks?.length && (
        <section className="rounded-2xl border border-brand-200 bg-white p-5 dark:border-brand-900 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{selectedCategory.name} payment</h2>
              <p className="mt-1 text-sm text-muted">
                {selectedProvider} · Sample bill: {currency(selectedCategory.demoAmount)}
              </p>
            </div>
            <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              No payment will be made
            </span>
          </div>
          <fieldset
            aria-label={`${selectedCategory.name} providers`}
            className="mt-5"
            role="radiogroup"
          >
            <legend className="form-label">
              {selectedCategory.id === 'electricity'
                ? 'Choose an electricity distributor'
                : selectedCategory.id === 'water'
                  ? 'Choose a water provider'
                  : selectedCategory.id === 'motor'
                    ? 'Choose a community provider'
                    : 'Choose a provider'}
            </legend>
            {selectedCategory.id === 'water' && (
              <label className="form-label mt-3 block max-w-md">
                State or Union Territory
                <select
                  className="form-input mt-2"
                  value={activeWaterProviderGroup.state}
                  onChange={(event) => {
                    const group = selectedCategory.providerGroups.find((option) => option.state === event.target.value)
                    setSelectedWaterState(group.state)
                    setProviderChoice(`${group.state} — ${group.providers[0]}`)
                  }}
                >
                  {selectedCategory.providerGroups.map((group) => (
                    <option key={group.state} value={group.state}>{group.state}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {providerOptions.map(({ label, value, detail }) => (
                <label className="cursor-pointer" key={value}>
                  <input
                    aria-label={value}
                    checked={selectedProvider === value}
                    className="peer sr-only"
                    name="bill-provider"
                    onChange={() => setProviderChoice(value)}
                    type="radio"
                    value={value}
                  />
                  <span className="block min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium transition hover:border-brand-300 peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-800 peer-checked:ring-2 peer-checked:ring-brand-100 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-500 dark:peer-checked:border-brand-400 dark:peer-checked:bg-brand-500/10 dark:peer-checked:text-brand-100 dark:peer-checked:ring-brand-500/20">
                    {label}
                    {detail && <span className="mt-1 block text-xs font-normal text-muted">{detail}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleDemoPayment}>
            {selectedCategory.id === 'motor' && (
              <label className="form-label">
                Expense category
                <select
                  className="form-input"
                  required
                  value={selectedExpenseCategory?.name || ''}
                  onChange={(event) => setSelectedExpenseName(event.target.value)}
                >
                  {selectedCategory.expenseCategories.map((expenseCategory) => (
                    <option key={expenseCategory.name} value={expenseCategory.name}>
                      {expenseCategory.name} — {expenseCategory.example}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="form-label">
              Customer / account number
              <input
                className="form-input"
                required
                maxLength="40"
                value={consumerId}
                onChange={(event) => setConsumerId(event.target.value)}
                placeholder="Enter a sample account number"
              />
            </label>
            <label className="form-label">Payment method
              <select className="form-input" value={paymentMethod} onChange={changePaymentMethod}>
                {paymentMethods.map((method) => <option key={method.value} value={method.value}>{method.label}</option>)}
              </select>
            </label>
            {paymentMethod === 'upi' && (
              <label className="form-label">UPI ID
                <input className="form-input" required maxLength="100" value={paymentDetail} onChange={(event) => setPaymentDetail(event.target.value)} placeholder="name@bank" autoComplete="off" />
              </label>
            )}
            {paymentMethod === 'netbanking' && (
              <label className="form-label">Bank
                <select className="form-input" required value={paymentDetail} onChange={(event) => setPaymentDetail(event.target.value)}>
                  <option value="">Select a bank</option>
                  {banks.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </select>
              </label>
            )}
            {paymentMethod === 'wallet' && (
              <label className="form-label">Wallet
                <select className="form-input" required value={paymentDetail} onChange={(event) => setPaymentDetail(event.target.value)}>
                  <option value="">Select a wallet</option>
                  {wallets.map((wallet) => <option key={wallet} value={wallet}>{wallet}</option>)}
                </select>
              </label>
            )}
            {paymentMethod === 'card' && (
              <p className="self-center text-sm text-muted">Card details are not collected.</p>
            )}
            <label className="form-label">
              Amount
              <input
                className="form-input"
                required
                type="text"
                inputMode="decimal"
                value={selectedAmount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setAmountCategoryId(selectedCategory.id)
                }}
              />
            </label>
            <div className="sm:col-span-2">
              <button className="primary-button" type="submit">Preview payment</button>
            </div>
          </form>
        </section>
      )}

      {demoPayments.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-line bg-white dark:border-slate-800 dark:bg-slate-900" aria-live="polite">
          <div className="border-b border-line p-5 dark:border-slate-800 sm:px-6">
            <h2 className="font-bold">Recent activity</h2>
            <p className="mt-1 text-xs text-muted">Preview only · No payment was made</p>
          </div>
          <div className="divide-y divide-line dark:divide-slate-800">
            {demoPayments.map((payment) => (
              <article key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-sm font-semibold">{payment.method} · {payment.category} · {payment.provider}</p>
                  {payment.expenseCategory && (
                    <p className="mt-1 text-xs text-muted">
                      Expense: {payment.expenseCategory.name} — {payment.expenseCategory.example}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted">Account {payment.consumerId} · {payment.id} · {payment.createdAt}</p>
                </div>
                <p className="text-sm font-bold">{currency(payment.amount)} <span className="text-xs font-medium text-sky-700 dark:text-sky-300">Preview</span></p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-line bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300" to="/bills">
          Manage household bills <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  )
}
