import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { SeatsLeftPanel } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/SeatsLeftPanel/SeatsLeftPanel'

const handleBundleSelection = jest.fn()

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleBundleSelection', () => ({
  handleBundleSelection: (...args: any[]) => handleBundleSelection(...args),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  RadioButton: ({ label, checked, onChange }: any) => (
    <label>
      <input type="radio" aria-label={label} checked={checked} onChange={onChange} />
      {label}
    </label>
  ),
  Icon: ({ variant }: any) => <span>{variant}</span>,
}))

describe('SeatsLeftPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders fallback when no seat bundle model exists', () => {
    render(<SeatsLeftPanel />)

    expect(screen.getByText('Select a seat to view available combos.')).toBeInTheDocument()
  })

  it('renders no-combo message when combos are unavailable', () => {
    render(
      <SeatsLeftPanel
        seatBundles={{
          routeLabel: 'A-B',
          flightId: 'F1',
          seatsWithBundlesCount: 0,
          totalSelectedSeatsCount: 1,
          passengers: [],
        }}
      />,
    )

    expect(screen.getByText('Combo service is not available.')).toBeInTheDocument()
  })

  it('renders passenger details and triggers no-combo selection', () => {
    render(
      <SeatsLeftPanel
        seatBundles={{
          routeLabel: 'A-B',
          flightId: 'F1',
          seatsWithBundlesCount: 1,
          totalSelectedSeatsCount: 1,
          passengers: [
            {
              fullName: 'John Doe',
              passengerId: 'P1',
              seatNumber: '1A',
              passengerType: 'ADT',
              passengerIndex: 1,
              seatPrice: '$10',
              selectedBundle: 'B1',
              frequentFlyerNo: 'FF123',
              availableBundles: [{ seatBundleId: 'B1', label: 'Combo 1', value: 'B1', price: '$15' }],
            },
          ],
        }}
      />,
    )

    expect(screen.getByText('John Doe | FF123')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('No Combo'))
    expect(handleBundleSelection).toHaveBeenCalledWith('P1', 'F1')
  })

  it('triggers bundle selection for combo option', () => {
    render(
      <SeatsLeftPanel
        seatBundles={{
          routeLabel: 'A-B',
          flightId: 'F1',
          seatsWithBundlesCount: 1,
          totalSelectedSeatsCount: 1,
          passengers: [
            {
              fullName: 'John Doe',
              passengerId: 'P1',
              seatNumber: '1A',
              passengerType: 'ADT',
              passengerIndex: 1,
              seatPrice: '$10',
              selectedBundle: undefined,
              frequentFlyerNo: 'FF123',
              availableBundles: [{ seatBundleId: 'B1', label: 'Combo 1', value: 'B1', price: '$15' }],
            },
          ],
        }}
      />,
    )

    fireEvent.click(screen.getByLabelText('Seat + Combo 1'))
    expect(handleBundleSelection).toHaveBeenCalledWith('P1', 'F1', 'B1')
  })
})
