import React from 'react'
import { render, screen } from '@testing-library/react'
import { FlightTimelineLeg } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightTooltip/FlightTimelineLeg'

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant, testId }: { variant: string; testId?: string }) => (
    <span data-testid={testId}>{variant}</span>
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  TECHNICAL_STOP_LABEL: 'Technical stop',
  FLIGHT_CHANGE_REQUIRED_LABEL: 'Change of gauge required',
}))

const leg = {
  departure: { time: '09:00', code: 'JFK', airport: 'Kennedy', country: 'US', terminal: 'T1' },
  arrival: { time: '12:00', code: 'LAX', airport: 'Los Angeles', country: 'US', terminal: '' },
  duration: '3h 00m',
}

describe('FlightTimelineLeg', () => {
  it('renders departure, duration, arrival, and terminal without a stop', () => {
    render(<FlightTimelineLeg leg={leg as any} operatorText="AA100 | A320 | Operated by American" showStartDot showEndDot />)

    expect(screen.getByText('09:00')).toBeInTheDocument()
    expect(screen.getByText('Kennedy Airport, US, T1')).toBeInTheDocument()
    expect(screen.getByText('3h 00m')).toBeInTheDocument()
    expect(screen.getByText('AA100 | A320 | Operated by American')).toBeInTheDocument()
    expect(screen.getByText('Los Angeles Airport, US')).toBeInTheDocument()
  })

  it('renders a timed technical stop with gauge-change information', () => {
    render(
      <FlightTimelineLeg
        leg={{
          ...leg,
          stop: { duration: '45m', cityName: 'Chicago', isChangeOfGauge: true },
        } as any}
        operatorText="UA200 | 737"
        showStartDot={false}
        showEndDot={false}
      />,
    )

    expect(screen.getByText(/45m Technical stop in Chicago/)).toBeInTheDocument()
    expect(document.body.textContent).toContain('Change of gauge required')
    expect(screen.getByTestId('icon-technical-stop')).toBeInTheDocument()
  })

  it('renders a technical stop without duration or city details', () => {
    render(
      <FlightTimelineLeg
        leg={{ ...leg, stop: { isChangeOfGauge: false } } as any}
        operatorText="UA200 | 737"
        showStartDot={false}
        showEndDot={false}
      />,
    )

    expect(screen.getByText('Technical stop')).toBeInTheDocument()
  })
})
