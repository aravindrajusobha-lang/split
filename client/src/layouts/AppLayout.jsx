import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Bell, ChartNoAxesCombined, CircleDollarSign, CircleHelp, CreditCard, LayoutDashboard, Moon, Settings2, Sun, UsersRound } from 'lucide-react'
import { useTheme } from '../app/ThemeProvider'
import Brand from '../components/Brand'
import BillAssemblyGraphic from '../components/BillAssemblyGraphic'
import { setActiveHousehold } from '../features/preferences/slice'
import { useGetHouseholdsQuery } from '../services/api'

const nav = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Household', to: '/household', icon: UsersRound },
  { label: 'Pay bills', to: '/pay-bills', icon: CircleDollarSign },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Reports', to: '/reports', icon: ChartNoAxesCombined },
]

function NavigationLinks({ mobile = false }) {
  return nav.map(({ label, to, icon: Icon }) => (
    <NavLink
      end={to === '/'}
      key={to}
      to={to}
      className={({ isActive }) => {
        if (mobile) return `flex min-w-0 flex-col items-center gap-1 rounded-lg py-1 text-[10px] font-medium ${isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400'}`
        return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-100' : 'text-slate-500 hover:bg-slate-50 hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'}`
      }}
    >
      <Icon size={mobile ? 19 : 18} />{label}
    </NavLink>
  ))
}

export default function AppLayout() {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const dispatch = useDispatch()
  const activeHouseholdId = useSelector((state) => state.preferences.activeHouseholdId)
  const { data: households = [], isLoading: householdsLoading } = useGetHouseholdsQuery()

  useEffect(() => {
    if (householdsLoading) return
    const activeExists = households.some((household) => household.id === activeHouseholdId)
    if (!activeExists) {
      const nextId = households[0]?.id || null
      dispatch(setActiveHousehold(nextId))
      if (nextId) localStorage.setItem('smart-split-household-id', nextId)
      else localStorage.removeItem('smart-split-household-id')
    }
  }, [activeHouseholdId, dispatch, households, householdsLoading])

  function changeHousehold(event) {
    const id = event.target.value
    dispatch(setActiveHousehold(id || null))
    if (id) localStorage.setItem('smart-split-household-id', id)
    else localStorage.removeItem('smart-split-household-id')
  }

  const activeHousehold = households.find((household) => household.id === activeHouseholdId)
  const householdPicker = households.length > 0
    ? <select aria-label="Select household" value={activeHouseholdId || ''} onChange={changeHousehold} className="max-w-[180px] truncate rounded-lg border border-line bg-white px-2 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 sm:max-w-[220px]">
      {households.map((household) => <option key={household.id} value={household.id}>{household.name}</option>)}
    </select>
    : <NavLink className="text-sm font-semibold text-brand-600" to="/household">Create household</NavLink>

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-ink dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-line bg-white px-5 py-6 dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <Brand />
        <div className="mt-8">{householdPicker}</div>
        <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p>
        <nav aria-label="Main navigation" className="space-y-1"><NavigationLinks /></nav>
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-brand-600 to-[#2860a8] p-4 text-white">
          <div className="mb-3 grid size-9 place-items-center rounded-lg bg-white/15"><CircleHelp size={18} /></div>
          <p className="text-sm font-semibold">Need a hand?</p>
          <p className="mt-1 text-xs leading-5 text-blue-100">Track shared bills and household payments in one place.</p>
          <NavLink className="mt-3 inline-block text-xs font-semibold underline underline-offset-4" to="/household">Manage household</NavLink>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-line pt-5 dark:border-slate-800">
          <div className="grid size-9 place-items-center rounded-full bg-[#f3d6c7] text-xs font-bold text-[#82543d]">
            {(activeHousehold?.members?.[0]?.name || 'You').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{activeHousehold?.members?.[0]?.name || 'Household member'}</p>
            <p className="text-xs text-muted">Prototype profile</p>
          </div>
          <NavLink aria-label="Household settings" to="/household" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><Settings2 size={17} /></NavLink>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 lg:hidden">
            <Brand compact />
            <div className="min-w-0">{householdPicker}</div>
          </div>
          <div className="hidden text-sm text-slate-400 lg:block">{activeHousehold?.name || 'Household bills, made simple'}</div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <button onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 dark:text-slate-300 dark:hover:bg-slate-800">
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <NavLink aria-label="View payments" to="/payments" className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><Bell size={19} /></NavLink>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 sm:px-8 sm:pt-8 lg:px-10 lg:pb-10">
          <BillAssemblyGraphic key={location.pathname} />
          <Outlet />
        </main>
      </div>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <NavigationLinks mobile />
      </nav>
    </div>
  )
}
