import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import HouseholdSetup from '../components/HouseholdSetup'
import { ErrorState, LoadingState } from '../components/QueryState'
import { setActiveHousehold } from '../features/preferences/slice'
import { useAddMemberMutation, useGetHouseholdQuery, useGetHouseholdsQuery } from '../services/api'

export default function HouseholdPage() {
  const dispatch = useDispatch()
  const householdId = useSelector((state) => state.preferences.activeHouseholdId)
  const householdsQuery = useGetHouseholdsQuery()
  const householdQuery = useGetHouseholdQuery(householdId, { skip: !householdId })
  const [addMember, memberState] = useAddMemberMutation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  if (householdsQuery.isLoading) return <LoadingState label="Loading household…" />
  if (householdsQuery.error) return <ErrorState error={householdsQuery.error} onRetry={householdsQuery.refetch} />
  if (!householdsQuery.data?.length) return <HouseholdSetup />
  if (householdQuery.isLoading || !householdQuery.data) return <LoadingState label="Loading household details…" />
  if (householdQuery.error) return <ErrorState error={householdQuery.error} onRetry={householdQuery.refetch} />

  async function handleSubmit(event) {
    event.preventDefault()
    const result = await addMember({ householdId, name, email })
    if (!result.error) {
      setName('')
      setEmail('')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header><p className="text-sm font-medium text-brand-600 dark:text-brand-300">People & settings</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Household</h1><p className="mt-2 text-sm text-muted">Choose a household and manage the people included in equal bill splits.</p></header>
      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <label className="form-label max-w-md">Active household
          <select className="form-input" value={householdId || ''} onChange={(event) => {
            dispatch(setActiveHousehold(event.target.value))
            localStorage.setItem('smart-split-household-id', event.target.value)
          }}>
            {householdsQuery.data.map((household) => <option value={household.id} key={household.id}>{household.name}</option>)}
          </select>
        </label>
        <h2 className="mt-6 text-lg font-bold">{householdQuery.data.name} members</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {householdQuery.data.members.map((member) => (
            <article key={member.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-line p-4 dark:border-slate-800">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">{member.name.slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{member.name}</p><p className="truncate text-xs text-muted">{member.email || 'No email added'}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-bold">Add a member</h2>
        <p className="mt-1 text-sm text-muted">Each member is included in the equal split for new payments.</p>
        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <label className="form-label">Name<input className="form-input" required maxLength="80" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" /></label>
          <label className="form-label">Email <span className="font-normal text-muted">(optional)</span><input className="form-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@example.com" /></label>
          <div className="sm:col-span-2">
            {memberState.error && <p className="mb-3 text-sm text-rose-600" role="alert">{memberState.error.data?.message || 'Could not add member.'}</p>}
            <button className="primary-button" disabled={memberState.isLoading}>{memberState.isLoading ? 'Adding…' : 'Add member'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
