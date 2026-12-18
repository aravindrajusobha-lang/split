import { render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '../app/ThemeProvider'
import { store } from '../app/store'
import AppLayout from './AppLayout'
import HomePage from '../pages/HomePage'

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useGetHouseholdsQuery: () => ({ data: [], isLoading: false }),
    useGetHouseholdQuery: () => ({ data: undefined }),
    useGetBillsQuery: () => ({ data: [] }),
    useGetPaymentsQuery: () => ({ data: [] }),
    useGetReportQuery: () => ({ data: undefined }),
  }
})

describe('application shell', () => {
  beforeEach(() => localStorage.clear())

  it('renders the overview inside the responsive navigation shell', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Provider store={store}>
          <ThemeProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />
              </Route>
            </Routes>
          </ThemeProvider>
        </Provider>
      </MemoryRouter>,
    )

    expect(screen.getByText('Household bills, made simple')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: /main navigation/i })).getByRole('link', { name: 'Pay bills' })).toHaveAttribute('href', '/pay-bills')
    expect(screen.queryByRole('link', { name: 'Providers' })).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /switch to dark theme/i })).toBeInTheDocument()
    expect(container.querySelector('.bill-assembly-banner')).toBeInTheDocument()
  })
})
