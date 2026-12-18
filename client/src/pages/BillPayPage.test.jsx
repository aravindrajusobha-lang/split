import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BillPayPage from './BillPayPage'

const integrationQueryState = vi.hoisted(() => ({ result: null }))

vi.mock('../services/api', () => ({
  useGetPaymentIntegrationStatusQuery: () => integrationQueryState.result,
}))

beforeEach(() => {
  integrationQueryState.result = {
    data: {
      enabled: false,
      livePaymentsEnabled: false,
      mode: 'sandbox',
      message: 'Payment integration not configured. Please complete provider onboarding.',
    },
  }
})

afterEach(cleanup)

describe('BillPayPage', () => {
  it('shows provider availability, bill categories, and navigation to household bills', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Live payments unavailable/)).toBeInTheDocument()
    expect(screen.getByText(/No money will be transferred/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bill categories' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Electricity' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Water' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Shared motor / pump' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'OTT subscriptions' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Manage household bills/i })).toHaveAttribute('href', '/bills')
    expect(screen.getAllByRole('button', { name: 'Select' })).toHaveLength(9)
    expect(screen.getByRole('link', { name: 'View electricity providers' })).toHaveAttribute('href', '/pay-bills/electricity')
    expect(screen.getByRole('link', { name: 'View water providers' })).toHaveAttribute('href', '/pay-bills/water')
    expect(screen.getByRole('link', { name: 'View motor / pump options' })).toHaveAttribute('href', '/pay-bills/motor')
    expect(screen.getByRole('link', { name: 'View piped gas providers' })).toHaveAttribute('href', '/pay-bills/piped-gas')
  })

  it('shows every electricity provider and previews a selected bill without sending a payment request', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const electricityCard = screen.getByRole('heading', { name: 'Electricity' }).closest('article')
    fireEvent.click(within(electricityCard).getByRole('link', { name: 'View electricity providers' }))

    expect(screen.getByRole('heading', { name: 'Electricity provider options' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Electricity payment' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Electricity providers' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Tata Power – Electricity Distribution Service' }))
    fireEvent.change(screen.getByLabelText('Customer / account number'), { target: { value: 'sample-123' } })
    fireEvent.change(screen.getByLabelText('UPI ID'), { target: { value: 'sample@bank' } })
    fireEvent.click(screen.getByRole('button', { name: 'Preview payment' }))

    expect(screen.getByRole('heading', { name: 'Recent activity' })).toBeInTheDocument()
    expect(screen.getByText('UPI · Electricity · Tata Power – Electricity Distribution Service')).toBeInTheDocument()
    expect(screen.getByText(/Account sample-123/)).toBeInTheDocument()
    expect(screen.getByText('No payment will be made')).toBeInTheDocument()
  })

  it('offers all requested electricity distributors', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const electricityCard = screen.getByRole('heading', { name: 'Electricity' }).closest('article')
    fireEvent.click(within(electricityCard).getByRole('link', { name: 'View electricity providers' }))

    expect(screen.getAllByRole('radio')).toHaveLength(10)
    expect(screen.getByRole('radio', { name: 'APEPDCL – Andhra Pradesh Eastern Power Distribution Company' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'APSPDCL – Andhra Pradesh Southern Power Distribution Company' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'APCPDCL – Andhra Pradesh Central Power Distribution Corporation' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'BESCOM – Bangalore Electricity Supply Company' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'TANGEDCO – Tamil Nadu Electricity Distribution' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'MSEDCL – Maharashtra State Electricity Distribution Company' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'TGSPDCL – Telangana Southern Power Distribution Company' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'KSEB – Kerala State Electricity Board' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Adani Electricity – Mumbai' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Tata Power – Electricity Distribution Service' })).toBeInTheDocument()
  })

  it('groups water providers by state and previews the selected provider', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const waterCard = screen.getByRole('heading', { name: 'Water' }).closest('article')
    fireEvent.click(within(waterCard).getByRole('link', { name: 'View water providers' }))

    expect(screen.getByRole('heading', { name: 'Water provider options' })).toBeInTheDocument()
    const stateSelect = screen.getByLabelText('State or Union Territory')
    expect(stateSelect.options).toHaveLength(36)
    expect([...stateSelect.options].map((option) => option.value)).toEqual([
      'Andhra Pradesh',
      'Arunachal Pradesh',
      'Assam',
      'Bihar',
      'Chhattisgarh',
      'Goa',
      'Gujarat',
      'Haryana',
      'Himachal Pradesh',
      'Jharkhand',
      'Karnataka',
      'Kerala',
      'Madhya Pradesh',
      'Maharashtra',
      'Manipur',
      'Meghalaya',
      'Mizoram',
      'Nagaland',
      'Odisha',
      'Punjab',
      'Rajasthan',
      'Sikkim',
      'Tamil Nadu',
      'Telangana',
      'Tripura',
      'Uttar Pradesh',
      'Uttarakhand',
      'West Bengal',
      'Andaman & Nicobar Islands',
      'Chandigarh',
      'Dadra & Nagar Haveli and Daman & Diu',
      'Delhi',
      'Jammu & Kashmir',
      'Ladakh',
      'Lakshadweep',
      'Puducherry',
    ])
    fireEvent.change(stateSelect, { target: { value: 'Maharashtra' } })
    expect(screen.getByRole('radio', { name: 'Maharashtra — MCGM – Municipal Corporation of Greater Mumbai (Maharashtra)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Maharashtra — PMC – Pune Municipal Corporation (Maharashtra)' })).toBeInTheDocument()

    fireEvent.change(stateSelect, { target: { value: 'Delhi' } })
    expect(screen.getByRole('radio', { name: 'Delhi — DJB – Delhi Jal Board (Delhi)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Delhi — NDMC – New Delhi Municipal Council (Delhi)' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'Delhi — DJB – Delhi Jal Board (Delhi)' }))
    fireEvent.change(screen.getByLabelText('Customer / account number'), { target: { value: 'water-account-123' } })
    fireEvent.change(screen.getByLabelText('UPI ID'), { target: { value: 'sample@bank' } })
    fireEvent.click(screen.getByRole('button', { name: 'Preview payment' }))

    expect(screen.getByText('UPI · Water · Delhi — DJB – Delhi Jal Board (Delhi)')).toBeInTheDocument()
  })

  it('offers shared motor providers and expense categories in the motor payment flow', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const motorCard = screen.getByRole('heading', { name: 'Shared motor / pump' }).closest('article')
    fireEvent.click(within(motorCard).getByRole('link', { name: 'View motor / pump options' }))

    expect(screen.getByRole('heading', { name: 'Shared motor / pump options' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Shared motor / pump providers' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(10)
    expect(screen.getByRole('radio', { name: 'Apartment Welfare Associations (AWA)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Resident Welfare Associations (RWA)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Village Panchayats' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Gram Panchayat Water Committees' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Municipal Water Departments' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Water Users Associations (WUA)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Irrigation Departments' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Housing Society Management Committees' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Borewell Maintenance Associations' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Community Utility Committees' })).toBeInTheDocument()

    const expenseSelect = screen.getByLabelText('Expense category')
    expect(expenseSelect.options).toHaveLength(10)
    fireEvent.change(expenseSelect, { target: { value: 'Water Pump' } })
    fireEvent.change(screen.getByLabelText('Customer / account number'), { target: { value: 'motor-account-123' } })
    fireEvent.change(screen.getByLabelText('UPI ID'), { target: { value: 'sample@bank' } })
    fireEvent.click(screen.getByRole('button', { name: 'Preview payment' }))

    expect(screen.getByText('UPI · Shared motor / pump · Apartment Welfare Associations (AWA)')).toBeInTheDocument()
    expect(screen.getByText('Expense: Water Pump — Pump repair and servicing')).toBeInTheDocument()
  })

  it('offers the requested piped gas providers in its payment route', () => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const gasCard = screen.getByRole('heading', { name: 'Piped gas' }).closest('article')
    fireEvent.click(within(gasCard).getByRole('link', { name: 'View piped gas providers' }))

    expect(screen.getByRole('heading', { name: 'Piped gas provider options' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(12)
    expect(screen.getByRole('radio', { name: 'IGL – Indraprastha Gas Limited (Delhi, NCR)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'MGL – Mahanagar Gas Limited (Mumbai, Maharashtra)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'GGL – Gujarat Gas Limited (Gujarat)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'ATGL – Adani Total Gas Limited (Multiple Indian states)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'GAIL Gas – GAIL Gas Limited (Multiple Indian cities)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'IOAGPL – IndianOil-Adani Gas Private Limited (Multiple Indian states)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'BPCL – Bharat Petroleum Corporation Limited (Multiple Indian cities)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Bhagyanagar Gas Limited (Andhra Pradesh – Kakinada, Vijayawada)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Godavari Gas Private Limited (Andhra Pradesh – East and West Godavari)' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Megha City Gas Distribution (Andhra Pradesh – Krishna district)' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: 'Bhagyanagar Gas Limited (Andhra Pradesh – Kakinada, Vijayawada)' }))
    fireEvent.change(screen.getByLabelText('Customer / account number'), { target: { value: 'gas-account-123' } })
    fireEvent.change(screen.getByLabelText('UPI ID'), { target: { value: 'sample@bank' } })
    fireEvent.click(screen.getByRole('button', { name: 'Preview payment' }))

    expect(screen.getByText('UPI · Piped gas · Bhagyanagar Gas Limited (Andhra Pradesh – Kakinada, Vijayawada)')).toBeInTheDocument()
  })

  it.each([
    ['Debit / credit card', '', ''],
    ['Net banking', 'Bank', 'HDFC Bank'],
    ['Wallet', 'Wallet', 'Paytm'],
  ])('supports the %s payment option', (method, detailLabel, detailValue) => {
    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    const electricityCard = screen.getByRole('heading', { name: 'Electricity' }).closest('article')
    fireEvent.click(within(electricityCard).getByRole('link', { name: 'View electricity providers' }))
    fireEvent.change(screen.getByLabelText('Customer / account number'), { target: { value: 'sample-123' } })
    fireEvent.change(screen.getByLabelText('Payment method'), { target: { value: method === 'Debit / credit card' ? 'card' : method === 'Net banking' ? 'netbanking' : 'wallet' } })

    if (detailLabel) {
      fireEvent.change(screen.getByLabelText(detailLabel), { target: { value: detailValue } })
    }

    fireEvent.click(screen.getByRole('button', { name: 'Preview payment' }))

    expect(screen.getByText(`${method} · Electricity · APEPDCL – Andhra Pradesh Eastern Power Distribution Company`)).toBeInTheDocument()
    expect(screen.getByText('Preview only · No payment was made')).toBeInTheDocument()
  })

  it('keeps payment previews available and shows a retryable warning if live status cannot load', () => {
    integrationQueryState.result = {
      error: { data: { message: 'Provider API is offline.' } },
      refetch: vi.fn(),
    }

    render(
      <MemoryRouter>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Live payments unavailable' })).toBeInTheDocument()
    expect(screen.getByText(/Provider API is offline/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Select' })).toHaveLength(9)
    expect(screen.getByRole('link', { name: 'View electricity providers' })).toHaveAttribute('href', '/pay-bills/electricity')
    expect(screen.getByRole('link', { name: 'View water providers' })).toHaveAttribute('href', '/pay-bills/water')
    expect(screen.getByRole('link', { name: 'View motor / pump options' })).toHaveAttribute('href', '/pay-bills/motor')
    expect(screen.getByRole('link', { name: 'View piped gas providers' })).toHaveAttribute('href', '/pay-bills/piped-gas')
  })

  it('loads the electricity options directly from their route', () => {
    render(
      <MemoryRouter initialEntries={['/pay-bills/electricity']}>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Electricity provider options' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bill categories' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(10)
    expect(screen.getByLabelText('Amount')).toHaveValue(86.4)
    expect(screen.getByRole('link', { name: 'All bill categories' })).toHaveAttribute('href', '/pay-bills')
  })

  it('loads the water options directly from their route', () => {
    render(
      <MemoryRouter initialEntries={['/pay-bills/water']}>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Water provider options' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bill categories' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByLabelText('State or Union Territory').options).toHaveLength(36)
    expect(screen.getByLabelText('Amount')).toHaveValue(32.5)
    expect(screen.getByRole('link', { name: 'All bill categories' })).toHaveAttribute('href', '/pay-bills')
  })

  it('loads the shared motor options directly from their route', () => {
    render(
      <MemoryRouter initialEntries={['/pay-bills/motor']}>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Shared motor / pump options' })).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Shared motor / pump providers' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(10)
    expect(screen.getByLabelText('Expense category').options).toHaveLength(10)
    expect(screen.getByRole('link', { name: 'All bill categories' })).toHaveAttribute('href', '/pay-bills')
  })

  it('loads piped gas options directly from their route', () => {
    render(
      <MemoryRouter initialEntries={['/pay-bills/piped-gas']}>
        <BillPayPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Piped gas provider options' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(12)
    expect(screen.getByLabelText('Amount')).toHaveValue(27.75)
    expect(screen.getByRole('link', { name: 'All bill categories' })).toHaveAttribute('href', '/pay-bills')
  })
})
