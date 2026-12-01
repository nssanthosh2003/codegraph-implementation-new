import React from 'react'
import { render, screen } from '@testing-library/react'
import { FlightData } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightData/FlightData'

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getStopsInfo: jest.fn(() => ({ stops: 1, stoppingStations: ['ORD'] })),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/flightDataFormatters', () => ({
  extractDepartureInfo: jest.fn(() => ({ time: '09:00', date: '1 Jan', code: 'JFK' })),
  extractArrivalInfo: jest.fn(() => ({ time: '12:00', date: '1 Jan', code: 'LAX' })),
  extractOperatorInfo: jest.fn(() => ({
    allOperatorNames: [],
    allOperatorCodesWithNumbers: ['AA100', 'BA200'],
  })),
}))

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightData/FlightStops', () => ({
  FlightStops: ({ stops, stoppingStations }: { stops: number; stoppingStations: string[] }) => (
    <div>{`${stops} ${stoppingStations.join(',')}`}</div>
  ),
}))

describe('FlightData', () => {
  const connection = {
    origin: 'JFK',
    destination: 'LAX',
    response: [{ segments: [{}], daysIndication: '+1' }],
  } as any

  it('renders departure, arrival, operators, day indication, and stops', () => {
    render(<FlightData connection={connection} flightIndex={0} />)

    expect(screen.getByText('09:00')).toBeInTheDocument()
    expect(screen.getByText('12:00')).toBeInTheDocument()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByText('AA100, BA200')).toBeInTheDocument()
    expect(screen.getByText('1 ORD')).toBeInTheDocument()
  })

  it('uses the selected active connection and supports compact layout', () => {
    const selected = { ...connection, response: [{ segments: [{}] }] }

    render(
      <FlightData
        connection={connection}
        connections={[connection, selected]}
        activeConnectionIndex={1}
        flightIndex={0}
        columnCount={1}
      />,
    )

    expect(screen.getByTestId('flight-data-container-0')).toBeInTheDocument()
  })

  it('pairs an odd final operator code on its own row', () => {
    const { extractOperatorInfo } = jest.requireMock(
      '@/modules/prime-booking/components/flights/utils/flightDataFormatters',
    )
    extractOperatorInfo.mockReturnValueOnce({
      allOperatorNames: [],
      allOperatorCodesWithNumbers: ['AA100', 'BA200', 'UA300'],
    })

    render(<FlightData connection={connection} flightIndex={0} />)

    expect(screen.getByText('AA100, BA200')).toBeInTheDocument()
    expect(screen.getByText('UA300')).toBeInTheDocument()
  })

  it('renders nothing for a missing flight index', () => {
    const { container } = render(<FlightData connection={connection} flightIndex={4} />)

    expect(container).toBeEmptyDOMElement()
  })
})