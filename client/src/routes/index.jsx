import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import HomePage from '../pages/HomePage'
import HouseholdPage from '../pages/HouseholdPage'
import BillsPage from '../pages/BillsPage'
import PaymentsPage from '../pages/PaymentsPage'
import BillPayPage from '../pages/BillPayPage'
import ReportsPage from '../pages/ReportsPage'
import NotFoundPage from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <AppLayout />, children: [
    { index: true, element: <HomePage /> },
    { path: 'dashboard', element: <Navigate to="/" replace /> },
    { path: 'household', element: <HouseholdPage /> },
    { path: 'bills', element: <BillsPage /> },
    { path: 'payments', element: <PaymentsPage /> },
    { path: 'pay-bills', element: <BillPayPage /> },
    { path: 'reports', element: <ReportsPage /> },
    { path: '*', element: <NotFoundPage /> },
  ] },
])
