import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import BillPayPage from './BillPayPage'

vi.mock('../services/api', () => ({
  useGetPaymentIntegrationStatusQuery: () => ({
    data: {
      enabled: false,
      livePaymentsEnabled: false,
      mode: 'sandbox',
      message: 'Payment integration not configured. Please complete provider onboarding.',
    },
  }),
}))

describe('BillPayPage', () => {
  it('clearly shows that real payments are unavailable and preserves manual bill entry', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Payment integration not configured')).toBeInTheDocument()
    expect(screen.getByText(/No real payment can be made/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bill categories' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Electricity' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Water' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Shared motor / pump' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'OTT subscriptions' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Manage household bills/i })).toHaveAttribute('href', '/bills')
  })
})
