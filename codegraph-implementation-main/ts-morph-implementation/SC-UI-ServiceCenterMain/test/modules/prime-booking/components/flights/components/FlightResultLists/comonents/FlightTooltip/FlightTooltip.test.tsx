import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  FlightDetailsTooltip,
  FlightDetailsTooltipCustom,
  FlightDetailsTooltipWithDesignSystem,
  FlightDetailsContent as ReExportedDetailsContent,
  FlightTimelineTooltipLines as ReExportedTimelineLines,
  FlightInfoTooltip,
  FlightTooltip,
  PriceTooltip,
} from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip/FlightTooltip'
import { FlightDetailsContent } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip/FlightDetailsContent'
import { FlightTimelineTooltipLines } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip/FlightTooltipLines'

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span>{variant}</span>,
  Tooltip: ({ content }: { content: React.ReactNode }) => <div>{content}</div>,
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  formatSegmentData: jest.fn(() => ({
    departure: { time: '09:00', code: 'JFK', airport: 'John F Kennedy', country: 'US', terminal: 'T1' },
    arrival: { time: '12:00', code: 'LAX', airport: 'Los Angeles', country: 'US', terminal: '' },
    flight: { operatorCode: 'AA', number: '100', aircraft: 'A320', operatorName: 'American' },
  })),
  getFlightDuration: jest.fn(() => '3h 00m'),
  isLastSegment: jest.fn((index: number, segments: unknown[]) => index === segments.length - 1),
  getNextSegment: jest.fn((index: number, segments: unknown[]) => segments[index + 1]),
  getSegmentLegs: jest.fn(() => [{
    departure: { time: '09:00', code: 'JFK', airport: 'John F Kennedy', country: 'US', terminal: 'T1' },
    arrival: { time: '12:00', code: 'LAX', airport: 'Los Angeles', country: 'US', terminal: '' },
    duration: '3h 00m',
  }]),
  formatLayoverTime: jest.fn(() => '1h 30m'),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/flight-tooltip-utils', () => ({
  getFlightDuration: jest.fn(() => '3h 00m'),
}))

const flightOption = {
  segments: [
    { flightId: 'one', connectionTime: 90, arrivalCityName: 'Los Angeles' },
    { flightId: 'two', connectionTime: 90, arrivalCityName: 'London' },
  ],
} as any

describe('flight tooltip components', () => {
  it('opens and closes generic tooltip content', () => {
    render(<FlightTooltip content="Tooltip content">Trigger</FlightTooltip>)

    fireEvent.click(screen.getByText('Trigger'))
    expect(screen.getByText('Tooltip content')).toBeInTheDocument()

    fireEvent.click(document.querySelector('div[style*="fixed"]') as Element)
    expect(screen.queryByText('Tooltip content')).not.toBeInTheDocument()
  })

  it('renders flight and price tooltip content including optional values', () => {
    const { rerender } = render(<FlightInfoTooltip flightNumber="AA100" airline="American" aircraft="A320" />)
    fireEvent.click(screen.getByText('AA100'))
    expect(screen.getByText('Flight AA100 operated by American using A320')).toBeInTheDocument()

    rerender(<PriceTooltip baseFare={100} taxes={25} currency="USD" discount="SAVE10" />)
    fireEvent.click(screen.getByText('Price Breakdown'))
    expect(screen.getByText(/Base Fare: USD 100/)).toBeInTheDocument()
    expect(screen.getByText(/Discount: SAVE10/)).toBeInTheDocument()
  })

  it('renders no details message for a flight without segments', () => {
    render(<FlightDetailsContent flightOption={{ segments: [] } as any} />)
    expect(screen.getByText('No flight details available')).toBeInTheDocument()
  })

  it('renders timeline details, layover, and invokes close', () => {
    const onClose = jest.fn()
    render(<FlightDetailsContent flightOption={flightOption} onClose={onClose} />)

    expect(screen.getAllByText('John F Kennedy Airport, US, T1')).toHaveLength(2)
    expect(screen.getByText('1h 30m Layover in Los Angeles')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close details' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('opens design-system details tooltip and closes with its backdrop', () => {
    render(<FlightDetailsTooltip flightOption={flightOption}>Details</FlightDetailsTooltip>)
    fireEvent.click(screen.getByText('Details'))
    expect(screen.getByText('Flight Details')).toBeInTheDocument()
    fireEvent.click(document.querySelector('div[style*="fixed"]') as Element)
    expect(screen.queryByText('Flight Details')).not.toBeInTheDocument()
  })

  it('renders custom details and layover content', () => {
    render(<FlightDetailsTooltipCustom flightOption={flightOption}>Custom details</FlightDetailsTooltipCustom>)
    fireEvent.click(screen.getByText('Custom details'))
    expect(screen.getAllByText('AA100 | A320 | Operated by American')).toHaveLength(2)
    expect(screen.getByText('1h 30m Layover in Los Angeles')).toBeInTheDocument()
  })

  it('opens and closes the timeline tooltip lines', () => {
    render(<FlightTimelineTooltipLines flightOption={flightOption}>Timeline</FlightTimelineTooltipLines>)
    fireEvent.click(screen.getByText('Timeline'))
    expect(screen.getByRole('heading', { name: 'Flight Details' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '✕' }))
    expect(screen.queryByRole('heading', { name: 'Flight Details' })).not.toBeInTheDocument()
  })

  it('renders the design-system wrapper variant and exposes re-exports', () => {
    render(<FlightDetailsTooltipWithDesignSystem flightOption={flightOption}>Wrapped</FlightDetailsTooltipWithDesignSystem>)
    fireEvent.click(screen.getByText('Wrapped'))
    expect(screen.getByText('Flight Details')).toBeInTheDocument()
    expect(ReExportedDetailsContent).toBe(FlightDetailsContent)
    expect(ReExportedTimelineLines).toBe(FlightTimelineTooltipLines)
  })

  it('stops click propagation from the details timeline container', () => {
    const parentClick = jest.fn()
    const { container } = render(
      <div onClick={parentClick}>
        <FlightDetailsContent flightOption={flightOption} />
      </div>,
    )
    fireEvent.click(container.querySelector('div[style*="relative"]') as Element)
    expect(parentClick).not.toHaveBeenCalled()
  })

  it('handles missing optional flight metadata gracefully', () => {
    render(<FlightInfoTooltip flightNumber="INFO" airline="" />)
    fireEvent.click(screen.getByText('INFO'))
    expect(screen.getByText(/operated by/)).toBeInTheDocument()
  })

  it('renders custom details without an optional close callback', () => {
    render(<FlightDetailsTooltipCustom flightOption={flightOption}>Custom</FlightDetailsTooltipCustom>)
    fireEvent.click(screen.getByText('Custom'))
    expect(screen.getByText('Flight Details')).toBeInTheDocument()
  })
})