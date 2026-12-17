import { useSelector } from 'react-redux'
import HouseholdSetup from '../components/HouseholdSetup'
import { ErrorState, LoadingState } from '../components/QueryState'
import { useGetHouseholdQuery, useGetHouseholdsQuery, useGetReportQuery } from '../services/api'
import { currency } from '../utils/format'

function ReportMetric({ title, value, description }) {
  return <article className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><p className="text-sm text-muted">{title}</p><p className="mt-2 text-2xl font-bold">{currency(value)}</p><p className="mt-2 text-xs text-muted">{description}</p></article>
}

export default function ReportsPage() {
  const householdId = useSelector((state) => state.preferences.activeHouseholdId)
  const householdsQuery = useGetHouseholdsQuery()
  const householdQuery = useGetHouseholdQuery(householdId, { skip: !householdId })
  const memberId = householdQuery.data?.members?.[0]?.id
  const reportQuery = useGetReportQuery({ householdId, memberId }, { skip: !householdId || !memberId })

  if (householdsQuery.isLoading) return <LoadingState label="Loading reports…" />
  if (householdsQuery.error) return <ErrorState error={householdsQuery.error} onRetry={householdsQuery.refetch} />
  if (!householdsQuery.data?.length) return <HouseholdSetup />
  if (householdQuery.isLoading || reportQuery.isLoading) return <LoadingState label="Loading report…" />
  if (householdQuery.error) return <ErrorState error={householdQuery.error} onRetry={householdQuery.refetch} />
  if (reportQuery.error) return <ErrorState error={reportQuery.error} onRetry={reportQuery.refetch} />

  const report = reportQuery.data
  const paidPercentage = report.totalBills ? Math.min(100, Math.round((report.totalPaid / report.totalBills) * 100)) : 0

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header><p className="text-sm font-medium text-brand-600 dark:text-brand-300">Household insights</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Reports</h1><p className="mt-2 text-sm text-muted">A live summary of recorded bills and payments for {householdQuery.data.name}.</p></header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <ReportMetric title="Bills recorded" value={report.totalBills} description={`${report.billCount} bills in this household`} />
        <ReportMetric title="Payments recorded" value={report.totalPaid} description="Combined member payments" />
        <ReportMetric title="Household outstanding" value={report.outstanding} description={`${report.memberCount} household members`} />
      </section>
      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-bold">Payment progress</h2><p className="mt-1 text-sm text-muted">Total amount recorded as paid</p></div><p className="text-xl font-bold">{paidPercentage}%</p></div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-500 transition-all" style={{ width: `${paidPercentage}%` }} /></div>
        <div className="mt-3 flex justify-between gap-2 text-xs text-muted"><span>{currency(report.totalPaid)} paid</span><span>{currency(report.outstanding)} outstanding</span></div>
      </section>
      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="font-bold">Your share</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><p className="text-xs text-muted">Equal share across bills</p><p className="mt-2 text-xl font-bold">{currency(report.memberShare)}</p></div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><p className="text-xs text-muted">Your remaining share</p><p className="mt-2 text-xl font-bold">{currency(report.memberBalance)}</p></div>
        </div>
        <p className="mt-3 text-xs text-muted">Report uses the household’s first member as the current prototype profile. Member selection/authentication is not implemented.</p>
      </section>
    </div>
  )
}
