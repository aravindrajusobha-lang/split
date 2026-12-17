import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import BillsPage from './BillsPage'

vi.mock('react-redux', () => ({
  useSelector: (selector) => selector({ preferences: { activeHouseholdId: null } }),
}))

vi.mock('../services/api', () => ({
  useCreateBillMutation: () => [() => {}, { isLoading: false }],
  useGetBillsQuery: () => ({ isLoading: false }),
  useGetHouseholdsQuery: () => ({ data: [{ id: 'household-1' }], isLoading: false }),
}))

describe('BillsPage', () => {
  it('waits for the active household before reading bills query data', () => {
    render(<BillsPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading bills…')
  })
})
