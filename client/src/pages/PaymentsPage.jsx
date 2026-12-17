import { useState } from 'react'
import { useSelector } from 'react-redux'
import HouseholdSetup from '../components/HouseholdSetup'
import { ErrorState, LoadingState } from '../components/QueryState'
import { useGetBillsQuery, useGetHouseholdQuery, useGetHouseholdsQuery, useGetPaymentsQuery, useRecordPaymentMutation } from '../services/api'
import { currency, formatDate } from '../utils/format'

export default function PaymentsPage() {
  const householdId = useSelector((state) => state.preferences.activeHouseholdId)
  const householdsQuery = useGetHouseholdsQuery()
  const householdQuery = useGetHouseholdQuery(householdId, { skip: !householdId })
  const billsQuery = useGetBillsQuery(householdId, { skip: !householdId })
  const paymentsQuery = useGetPaymentsQuery(householdId, { skip: !householdId })
  const [memberId, setMemberId] = useState('')
  const [recordPayment, paymentState] = useRecordPaymentMutation()

  if (householdsQuery.isLoading) return <LoadingState label="Loading payments…" />
  if (householdsQuery.error) return <ErrorState error={householdsQuery.error} onRetry={householdsQuery.refetch} />
  if (!householdsQuery.data?.length) return <HouseholdSetup />
  if (!householdId || householdQuery.isLoading || billsQuery.isLoading || paymentsQuery.isLoading) return <LoadingState label="Loading payment details…" />
  if (householdQuery.error) return <ErrorState error={householdQuery.error} onRetry={householdQuery.refetch} />
  if (billsQuery.error) return <ErrorState error={billsQuery.error} onRetry={billsQuery.refetch} />
  if (paymentsQuery.error) return <ErrorState error={paymentsQuery.error} onRetry={paymentsQuery.refetch} />

  const members = householdQuery.data.members
  const selectedMemberId = members.some((member) => member.id === memberId) ? memberId : members[0]?.id || ''
  const paidBillIds = new Set(paymentsQuery.data.filter((payment) => payment.memberId === selectedMemberId).map((payment) => payment.billId))

  async function handlePay(billId) {
    await recordPayment({ householdId, billId, memberId: selectedMemberId })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Settle up</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Payments</h1><p className="mt-2 text-sm text-muted">Record member contributions. This prototype does not transfer real money.</p></header>
      <label className="form-label max-w-sm">Record payment as
        <select className="form-input" value={selectedMemberId} onChange={(event) => setMemberId(event.target.value)}>
          {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
        </select>
      </label>
      {paymentState.error && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200" role="alert">{paymentState.error.data?.message || 'Could not record payment.'}</p>}
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-line p-5 dark:border-slate-800 sm:px-6"><h2 className="font-bold">Bill shares</h2></div>
        {billsQuery.data.length ? <div className="divide-y divide-line dark:divide-slate-800">
          {billsQuery.data.map((bill) => {
            const paid = paidBillIds.has(bill.id)
            return <article key={bill.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-semibold">{bill.title}</h3><p className="mt-1 text-xs text-muted">{currency(bill.share)} share · Due {formatDate(bill.dueDate)}</p></div>
              {paid
                ? <span className="rounded-full bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">Share recorded</span>
                : <button className="primary-button !px-3 !py-2 text-xs" disabled={paymentState.isLoading} onClick={() => handlePay(bill.id)}>Record share</button>}
            </article>
          })}
        </div> : <p className="p-6 text-sm text-muted">There are no bills to pay yet.</p>}
      </section>
      <section className="overflow-hidden rounded-2xl border border-line bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-line p-5 dark:border-slate-800 sm:px-6"><h2 className="font-bold">Payment history</h2></div>
        {paymentsQuery.data.length ? <div className="divide-y divide-line dark:divide-slate-800">
          {paymentsQuery.data.map((payment) => <article key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"><div><p className="text-sm font-semibold">{payment.memberName} · {payment.billTitle}</p><p className="mt-1 text-xs text-muted">{formatDate(payment.paidAt)}</p></div><p className="text-sm font-bold text-teal-700 dark:text-teal-300">{currency(payment.amount)}</p></article>)}
        </div> : <p className="p-6 text-sm text-muted">Payment records will appear here.</p>}
      </section>
    </div>
  )
}
