export function LoadingState({ label = 'Loading…' }) {
  return <p className="rounded-xl border border-line bg-white p-5 text-sm text-muted dark:border-slate-800 dark:bg-slate-900" role="status">{label}</p>
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200" role="alert">
      <span>{error?.data?.message || 'Could not load data. Check the API connection and try again.'}</span>
      {onRetry && <button className="font-semibold underline" onClick={onRetry}>Retry</button>}
    </div>
  )
}
