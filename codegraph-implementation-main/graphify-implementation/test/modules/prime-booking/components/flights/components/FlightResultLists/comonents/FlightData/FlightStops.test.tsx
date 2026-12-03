import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { FlightStops } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightData/FlightStops'

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: () => <span>info-icon</span>,
  Tooltip: ({ children, content }: { children: React.ReactNode; content: React.ReactNode }) => <><>{children}</>{content}</>,
}))

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip/FlightDetailsContent', () => ({
  __esModule: true,
  default: () => <div>Flight detail content</div>,
}))

describe('FlightStops', () => {
  const baseProps = {
    stoppingStations: ['ORD', 'DEN'],
    stops: 2,
    flightOption: { formattedDuration: '5h 30m' },
    flightIndex: 0,
    onTooltipChange: jest.fn(),
  }

  beforeEach(() => jest.clearAllMocks())

  it('renders duration, stopping stations, and one marker for each stop', () => {
    const { container } = render(<FlightStops {...baseProps} />)
    expect(screen.getByText('5h 30m')).toBeInTheDocument()
    expect(screen.getByText('ORD, DEN')).toBeInTheDocument()
    expect(container.querySelectorAll('div[style*="left"]').length).toBe(2)
  })

  it('uses non-stop label without markers for direct flights', () => {
    const { container } = render(<FlightStops {...baseProps} stops={0} stoppingStations={[]} />)
    expect(screen.getByText('Non-Stop')).toBeInTheDocument()
    expect(container.querySelectorAll('div[style*="left"]').length).toBe(0)
  })

  it('falls back to a pluralized stop count when station names are missing', () => {
    render(<FlightStops {...baseProps} stoppingStations={[]} />)
    expect(screen.getByText('2 stops')).toBeInTheDocument()
  })

  it('toggles the active flight tooltip', () => {
    const { rerender } = render(<FlightStops {...baseProps} />)
    fireEvent.click(screen.getByText('info-icon'))
    expect(baseProps.onTooltipChange).toHaveBeenCalledWith({ type: 'flight', flightIndex: 0 })

    rerender(<FlightStops {...baseProps} activeTooltip={{ type: 'flight', flightIndex: 0 }} />)
    fireEvent.click(screen.getByText('info-icon'))
    expect(baseProps.onTooltipChange).toHaveBeenLastCalledWith(null)
  })
})