import { useState } from 'react'
import { useCreateHouseholdMutation } from '../services/api'

export default function HouseholdSetup() {
  const [name, setName] = useState('')
  const [creatorName, setCreatorName] = useState('')
  const [creatorEmail, setCreatorEmail] = useState('')
  const [createHousehold, { isLoading, error }] = useCreateHouseholdMutation()

  async function handleSubmit(event) {
    event.preventDefault()
    await createHousehold({ name, creatorName, creatorEmail }).unwrap()
    setName('')
    setCreatorName('')
    setCreatorEmail('')
  }

  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">Get started</p>
      <h1 className="mt-2 text-2xl font-bold">Create your household</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Add a household and its first member to start tracking shared bills.</p>
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <label className="form-label">Household name
          <input className="form-input" required maxLength="100" value={name} onChange={(event) => setName(event.target.value)} placeholder="The Parkers" />
        </label>
        <label className="form-label">Your name
          <input className="form-input" required maxLength="80" value={creatorName} onChange={(event) => setCreatorName(event.target.value)} placeholder="Jordan Davis" />
        </label>
        <label className="form-label">Email <span className="font-normal text-muted">(optional)</span>
          <input className="form-input" type="email" value={creatorEmail} onChange={(event) => setCreatorEmail(event.target.value)} placeholder="you@example.com" />
        </label>
        {error && <p className="text-sm text-rose-600" role="alert">{error.data?.message || 'Could not create household. Check the server connection and try again.'}</p>}
        <button className="primary-button w-full sm:w-fit" disabled={isLoading}>{isLoading ? 'Creating…' : 'Create household'}</button>
      </form>
    </section>
  )
}
