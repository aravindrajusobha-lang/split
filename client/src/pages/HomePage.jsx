import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Zap } from 'lucide-react'
import { useSelector } from 'react-redux'
import HouseholdSetup from '../components/HouseholdSetup'
import { ErrorState, LoadingState } from '../components/QueryState'
import { useGetBillsQuery, useGetHouseholdQuery, useGetHouseholdsQuery, useGetPaymentsQuery, useGetReportQuery } from '../services/api'
import { currency, formatDate } from '../utils/format'

function Metric({ label, value, caption, icon: Icon, tone }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div><p className="text-xs font-medium text-muted sm:text-sm">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight sm:text-[27px]">{value}</p></div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={19} /></span>
      </div>
      <p className="mt-3 text-xs text-muted">{caption}</p>
    </article>
  )
}

function BillRow({ bill }) {
  const isPaid = bill.status === 'paid'
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line p-3 dark:border-slate-800">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-lg text-amber-600 dark:bg-amber-500/10">↗</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{bill.title}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{bill.provider || 'Household bill'} · Due {formatDate(bill.dueDate)}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold">{currency(bill.amount)}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${isPaid ? 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'}`}>
          {isPaid ? 'Paid' : bill.status === 'partial' ? 'Partially paid' : 'Unpaid'}
        </span>
      </div>
    </div>
  )
}

export default function HomePage() {
  const householdId = useSelector((state) => state.preferences.activeHouseholdId)
  const householdsQuery = useGetHouseholdsQuery()
  const householdQuery = useGetHouseholdQuery(householdId, { skip: !householdId })
  const billsQuery = useGetBillsQuery(householdId, { skip: !householdId })
  const paymentsQuery = useGetPaymentsQuery(householdId, { skip: !householdId })
  const memberId = householdQuery.data?.members?.[0]?.id
  const reportQuery = useGetReportQuery({ householdId, memberId }, { skip: !householdId || !memberId })

  if (householdsQuery.isLoading) return <LoadingState label="Loading your households…" />
  if (householdsQuery.error) return <ErrorState error={householdsQuery.error} onRetry={householdsQuery.refetch} />
  if (!householdsQuery.data?.length) return <HouseholdSetup />
  if (!householdId || householdQuery.isLoading) return <LoadingState label="Loading your household…" />
  if (householdQuery.error) return <ErrorState error={householdQuery.error} onRetry={householdQuery.refetch} />
  if (billsQuery.error) return <ErrorState error={billsQuery.error} onRetry={billsQuery.refetch} />
  if (paymentsQuery.error) return <ErrorState error={paymentsQuery.error} onRetry={paymentsQuery.refetch} />

  const bills = billsQuery.data || []
  const payments = paymentsQuery.data || []
  const report = reportQuery.data
  const upcoming = bills.filter((bill) => bill.status !== 'paid').slice(0, 4)
  const activity = [
    ...payments.map((payment) => ({
      id: payment.id,
      title: `${payment.memberName} paid ${currency(payment.amount)} toward ${payment.billTitle}`,
      date: payment.paidAt,
    })),
    ...bills.map((bill) => ({
      id: bill.id,
      title: `${bill.title} was added`,
      date: bill.createdAt,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4)

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Your household at a glance</p>
          <h1 className="mt-1 text-[26px] font-bold tracking-tight sm:text-[32px]">{householdQuery.data.name}</h1>
          <p className="mt-1 text-sm text-muted">{householdQuery.data.members.length} members sharing household bills</p>
        </div>
        <Link className="secondary-button" to="/bills">Add a bill</Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_.95fr]">
        <section className="rounded-2xl bg-gradient-to-br from-[#1e6cba] via-[#287fc6] to-[#19a987] p-5 text-white shadow-card sm:p-7">
          <p className="text-sm font-medium text-blue-100">Your outstanding share</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="text-3xl font-bold tracking-tight sm:text-[38px]">{currency(report?.memberBalance || 0)}</h2><p className="mt-1 text-sm text-blue-100">Based on an equal split among members</p></div>
            <Link className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 shadow-sm hover:bg-blue-50" to="/payments">Review payments</Link>
          </div>
          <div className="mt-6 h-px bg-white/20" />
          <div className="mt-4 flex items-center justify-between text-xs text-blue-100"><span>Outstanding household bills</span><span className="font-semibold text-white">{currency(report?.outstanding || 0)}</span></div>
        </section>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Metric label="Household bills" value={currency(report?.totalBills || 0)} caption={`${report?.billCount || 0} bills recorded`} icon={ArrowDownLeft} tone="bg-amber-50 text-amber-600 dark:bg-amber-500/10" />
          <Metric label="You’ve paid" value={currency(report?.memberPaid || 0)} caption={`${currency(report?.totalPaid || 0)} paid by everyone`} icon={ArrowUpRight} tone="bg-teal-50 text-teal-600 dark:bg-teal-500/10" />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.95fr]">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-bold">Upcoming bills</h2><p className="mt-1 text-xs text-muted">Bills with a remaining member share</p></div><Link className="text-sm font-semibold text-brand-600 hover:underline" to="/bills">View all</Link></div>
          <div className="mt-5 space-y-3">
            {billsQuery.isLoading ? <p className="text-sm text-muted">Loading bills…</p> : upcoming.length ? upcoming.map((bill) => <BillRow key={bill.id} bill={bill} />) : <p className="rounded-xl bg-slate-50 p-4 text-sm text-muted dark:bg-slate-800/60">No unpaid bills. Add one whenever a household bill arrives.</p>}
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-bold">Household activity</h2><p className="mt-1 text-xs text-muted">Recent bill and payment updates</p></div><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">Live</span></div>
          <div className="mt-4 divide-y divide-line dark:divide-slate-800">
            {activity.length ? activity.map((item) => <div key={`${item.id}-${item.title}`} className="flex gap-3 py-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">↗</span><div className="min-w-0 flex-1"><p className="text-xs leading-5">{item.title}</p><p className="mt-0.5 text-[11px] text-muted">{formatDate(item.date)}</p></div></div>) : <p className="py-5 text-sm text-muted">Activity will appear when you add a bill or record a payment.</p>}
          </div>
        </section>
      </div>

      <Link to="/bills" className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line bg-white/70 p-5 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900/50">
        <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-500 dark:bg-amber-500/10"><Zap size={19} /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Make bill day effortless</span><span className="mt-1 block text-xs text-muted">Connect utility providers is not available yet; add bills manually for now.</span></span>
        <span className="text-sm font-semibold text-brand-600">Manage bills</span>
      </Link>

    </div>
  )
}
