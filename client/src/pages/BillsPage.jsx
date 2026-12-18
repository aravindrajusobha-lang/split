import { useState } from 'react'
import { useSelector } from 'react-redux'
import HouseholdSetup from '../components/HouseholdSetup'
import { ErrorState, LoadingState } from '../components/QueryState'
import {
  useCreateBillMutation,
  useGetBillsQuery,
  useGetHouseholdQuery,
  useGetHouseholdsQuery,
  useGetPaymentsQuery,
  useRecordPaymentMutation,
} from '../services/api'
import { currency, formatDate } from '../utils/format'

export default function BillsPage() {
  const householdId = useSelector((state) => state.preferences.activeHouseholdId)
  const householdsQuery = useGetHouseholdsQuery()
  const billsQuery = useGetBillsQuery(householdId, { skip: !householdId })
  const householdQuery = useGetHouseholdQuery(householdId, { skip: !householdId })
  const paymentsQuery = useGetPaymentsQuery(householdId, { skip: !householdId })
  const [createBill, createState] = useCreateBillMutation()
  const [recordPayment, paymentState] = useRecordPaymentMutation()
  const [memberId, setMemberId] = useState('')
  const [title, setTitle] = useState('')
  const [provider, setProvider] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')

  if (householdsQuery.isLoading) return <LoadingState label="Loading bills…" />
  if (householdsQuery.error) return <ErrorState error={householdsQuery.error} onRetry={householdsQuery.refetch} />
  if (!householdsQuery.data?.length) return <HouseholdSetup />
  if (!householdId || billsQuery.isLoading) return <LoadingState label="Loading bills…" />
  if (billsQuery.error) return <ErrorState error={billsQuery.error} onRetry={billsQuery.refetch} />

  const members = householdQuery.data?.members || []
  const selectedMemberId = members.some((member) => member.id === memberId) ? memberId : members[0]?.id || ''
  const paidBillIds = new Set((paymentsQuery.data || [])
    .filter((payment) => payment.memberId === selectedMemberId)
    .map((payment) => payment.billId))

  async function handleSubmit(event) {
    event.preventDefault()
    const result = await createBill({ householdId, title, provider, amount: Number(amount), dueDate })
    if (!result.error) {
      setTitle('')
      setProvider('')
      setAmount('')
      setDueDate('')
    }
  }

  async function handlePay(billId) {
    if (!selectedMemberId) return
    await recordPayment({ householdId, billId, memberId: selectedMemberId })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Household expenses</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Bills</h1><p className="mt-2 text-sm text-muted">Add a bill once; the app calculates each member’s equal share.</p></header>
      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-bold">Add a bill</h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={handleSubmit}>
          <label className="form-label">Bill name<input className="form-input" required maxLength="100" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Electricity" /></label>
          <label className="form-label">Provider<input className="form-input" maxLength="100" value={provider} onChange={(event) => setProvider(event.target.value)} placeholder="Bright Energy" /></label>
          <label className="form-label">Total amount<input className="form-input" required type="text" inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="120.00" /></label>
          <label className="form-label">Due date<input className="form-input" required type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <div className="sm:col-span-2 lg:col-span-4">
            {createState.error && <p className="mb-3 text-sm text-rose-600" role="alert">{createState.error.data?.message || 'Could not add bill.'}</p>}
            <button className="primary-button" disabled={createState.isLoading}>{createState.isLoading ? 'Saving…' : 'Add bill'}</button>
          </div>
        </form>
      </section>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line p-5 dark:border-slate-800 sm:px-6">
          <div><h2 className="font-bold">All bills <span className="ml-1 text-sm font-normal text-muted">({billsQuery.data.length})</span></h2><p className="mt-1 text-xs text-muted">Record a household member’s share for a bill.</p></div>
          {members.length > 0 && <label className="form-label w-full max-w-xs">Pay as<select className="form-input mt-1" value={selectedMemberId} onChange={(event) => setMemberId(event.target.value)}>{members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label>}
        </div>
        {paymentState.error && <p className="border-b border-line bg-rose-50 px-5 py-3 text-sm text-rose-700 dark:border-slate-800 dark:bg-rose-950/30 dark:text-rose-200" role="alert">{paymentState.error.data?.message || 'Could not record payment.'}</p>}
        {billsQuery.data.length ? <div className="divide-y divide-line dark:divide-slate-800">
          {billsQuery.data.map((bill) => <article key={bill.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
            <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-semibold">{bill.title}</h3><p className="mt-1 text-xs text-muted">{bill.provider || 'No provider'} · Due {formatDate(bill.dueDate)}</p></div>
            <div className="text-right"><p className="text-sm font-bold">{currency(bill.amount)}</p><p className="mt-1 text-xs text-muted">{currency(bill.share)} per member</p></div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${bill.status === 'paid' ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'}`}>{bill.status === 'paid' ? 'Paid' : bill.status === 'partial' ? 'Partially paid' : 'Unpaid'}</span>
            {paidBillIds.has(bill.id)
              ? <span className="rounded-xl bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">Share paid</span>
              : <button className="primary-button !px-4 !py-2 text-sm" disabled={!selectedMemberId || paymentState.isLoading} onClick={() => handlePay(bill.id)} type="button">{paymentState.isLoading ? 'Processing…' : 'Pay'}</button>}
          </article>)}
        </div> : <p className="p-6 text-sm text-muted">No bills yet. Use the form above to add your first household bill.</p>}
      </section>
    </div>
  )
}
