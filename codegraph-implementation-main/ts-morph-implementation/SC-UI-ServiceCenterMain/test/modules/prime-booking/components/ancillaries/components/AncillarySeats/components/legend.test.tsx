import React from 'react'
import { render, screen } from '@testing-library/react'
import { Legend } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend'

jest.mock('@nevioservicecenter/design-system', () => ({
  Seat: ({ type, seatText }: any) => <div data-testid={`seat-${type}`}>{seatText || type}</div>,
  SelectedSeat: () => null,
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_k: string, fallback: string) => fallback }),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({
    bounds: [{ sku: { prices: { totalPrices: [{ curCode: 'USD' }] } } }],
  }),
}))

describe('Legend', () => {
  it('renders seat type legend and localized labels', () => {
    render(<Legend />)

    expect(screen.getByLabelText('Seat type legend')).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()
    expect(screen.getByText('Chargeable')).toBeInTheDocument()
    expect(screen.getByText('Extra Legroom')).toBeInTheDocument()
    expect(screen.getByText('Bassinet')).toBeInTheDocument()
    expect(screen.getByText('Occupied')).toBeInTheDocument()
    expect(screen.getByText('Accessible')).toBeInTheDocument()
    expect(screen.getByText('Combo')).toBeInTheDocument()
  })

  it('passes paid currency symbol seat text', () => {
    render(<Legend />)

    expect(screen.getByTestId('seat-paid').textContent).toBe('$')
  })
})
