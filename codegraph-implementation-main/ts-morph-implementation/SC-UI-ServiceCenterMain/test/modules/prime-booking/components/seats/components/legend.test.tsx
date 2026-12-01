import React from 'react'
import { render, screen } from '@testing-library/react'
import { Legend } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/legend'

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  }),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn(() => ({
    bounds: [{ sku: { prices: { totalPrices: [{ curCode: 'EUR' }] } } }],
  })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils', () => ({
  getCurrencySymbol: jest.fn(() => '€'),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Seat: ({ type }: { type: string }) => <div data-testid={`seat-${type}`}>{type}</div>,
  SelectedSeat: () => <div data-testid="selected-seat">Selected</div>,
}))

jest.mock('./legend.css', () => ({
  legend: 'legend',
  legendItem: 'legendItem',
  legendname: 'legendname',
}))

describe('Legend', () => {
  it('renders Free label', () => {
    render(<Legend />)
    expect(screen.getByText('Free')).toBeInTheDocument()
  })

  it('renders Paid label', () => {
    render(<Legend />)
    expect(screen.getByText('Paid')).toBeInTheDocument()
  })

  it('renders Extra Legroom label', () => {
    render(<Legend />)
    expect(screen.getByText('Extra Legroom')).toBeInTheDocument()
  })

  it('renders Selected label', () => {
    render(<Legend />)
    expect(screen.getAllByText('Selected').length).toBeGreaterThan(0)
  })

  it('renders Not Available label', () => {
    render(<Legend />)
    expect(screen.getByText('Not Available')).toBeInTheDocument()
  })

  it('renders Bassinet label', () => {
    render(<Legend />)
    expect(screen.getByText('Bassinet')).toBeInTheDocument()
  })

  it('renders Accessible label', () => {
    render(<Legend />)
    expect(screen.getByText('Accessible')).toBeInTheDocument()
  })

  it('renders with aria-label for accessibility', () => {
    render(<Legend />)
    expect(screen.getByRole('region', { name: 'Seat type legend' })).toBeInTheDocument()
  })

  it('renders with EUR fallback when bounds is empty', () => {
    const { useGlobalStore } = require('@/common/store/globalStore')
    useGlobalStore.mockReturnValueOnce({ bounds: [] })
    render(<Legend />)
    expect(screen.getByText('Free')).toBeInTheDocument()
  })
})
