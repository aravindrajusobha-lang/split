import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import HomePage from '../pages/HomePage'
import HouseholdPage from '../pages/HouseholdPage'
import PaymentsPage from '../pages/PaymentsPage'
import BillPayPage from '../pages/BillPayPage'
import ReportsPage from '../pages/ReportsPage'
import NotFoundPage from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <AppLayout />, children: [
    { index: true, element: <HomePage /> },
    { path: 'dashboard', element: <Navigate to="/" replace /> },
    { path: 'household', element: <HouseholdPage /> },
    { path: 'bills', element: <Navigate to="/pay-bills" replace /> },
    { path: 'payments', element: <PaymentsPage /> },
    { path: 'pay-bills', element: <BillPayPage /> },
    { path: 'pay-bills/electricity', element: <BillPayPage /> },
    { path: 'pay-bills/water', element: <BillPayPage /> },
    { path: 'pay-bills/motor', element: <BillPayPage /> },
    { path: 'pay-bills/piped-gas', element: <BillPayPage /> },
    { path: 'pay-bills/lpg', element: <BillPayPage /> },
    { path: 'pay-bills/prepaid', element: <BillPayPage /> },
    { path: 'pay-bills/postpaid', element: <BillPayPage /> },
    { path: 'pay-bills/landline', element: <BillPayPage /> },
    { path: 'pay-bills/broadband', element: <BillPayPage /> },
    { path: 'pay-bills/fiber', element: <BillPayPage /> },
    { path: 'pay-bills/dth', element: <BillPayPage /> },
    { path: 'pay-bills/cable', element: <BillPayPage /> },
    { path: 'pay-bills/ott', element: <BillPayPage /> },
    { path: 'providers', element: <Navigate to="/pay-bills" replace /> },
    { path: 'reports', element: <ReportsPage /> },
    { path: '*', element: <NotFoundPage /> },
  ] },
])
