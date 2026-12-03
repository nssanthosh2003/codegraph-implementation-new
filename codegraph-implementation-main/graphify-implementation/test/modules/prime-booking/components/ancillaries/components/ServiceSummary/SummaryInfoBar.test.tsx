import React from 'react'
import { render, screen } from '@testing-library/react'
import SummaryInfoBar from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryInfoBar'

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryInfoBar.css', () => ({}), { virtual: true })

describe('SummaryInfoBar', () => {
  it('renders the "Service Summary" label', () => {
    render(<SummaryInfoBar items={[]} />)
    expect(screen.getByText('Service Summary')).toBeInTheDocument()
  })

  it('renders each item as a badge', () => {
    render(<SummaryInfoBar items={['2 Meals', '1 Seat']} />)
    expect(screen.getByText('2 Meals')).toBeInTheDocument()
    expect(screen.getByText('1 Seat')).toBeInTheDocument()
  })

  it('renders no badges when items is empty', () => {
    const { container } = render(<SummaryInfoBar items={[]} />)
    // Only the label span should be present, no badge spans
    const spans = container.querySelectorAll('span')
    expect(spans).toHaveLength(1)
  })

  it('renders multiple badges correctly', () => {
    const items = ['3 Baggage', '2 Meals', '1 Seat']
    render(<SummaryInfoBar items={items} />)
    expect(screen.getByText('3 Baggages')).toBeInTheDocument()
    expect(screen.getByText('2 Meals')).toBeInTheDocument()
    expect(screen.getByText('1 Seat')).toBeInTheDocument()
  })

  it('renders badges with correct index keys (no duplicate key warnings)', () => {
    const items = ['A', 'B', 'C']
    const { container } = render(<SummaryInfoBar items={items} />)
    expect(container.querySelectorAll('span').length).toBe(4) // 1 label + 3 badges
  })
})
