import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import SeatPage from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/components/SeatPage'
import { useManageOrderStore } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore'

jest.mock('../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/store/manageOrderStore', () => ({
  useManageOrderStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/components/SeatContent', () => ({
  __esModule: true,
  default: ({ flight }: any) => <div data-testid="seat-content">{flight?.flightId}</div>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  CloseButton: ({ onClick }: any) => <button data-testid="close-btn" onClick={onClick}>Close</button>,
}))

jest.mock('./SeatPage.css', () => ({
  PopupOverlay: 'overlay',
  PopupContainer: 'container',
  PopupTopContent: 'topContent',
  HeaderLabel: 'headerLabel',
  HeaderText: 'headerText',
}))

const mockFlight = {
  flightId: 'FL001',
  origin: 'LHR',
  destination: 'DEL',
  marketingAirlineCode: 'AI',
  marketingAirlineNumber: '101',
  operationAirlineName: 'Air India',
  aircraftName: 'Boeing 777',
}

const mockSetFromManageOrder = jest.fn()

describe('SeatPage', () => {
  beforeEach(() => {
    ;(useManageOrderStore as unknown as jest.Mock).mockImplementation((selector: any) => {
      const state = {
        flights: [mockFlight],
        setFromManageOrder: mockSetFromManageOrder,
      }
      return selector(state)
    })
  })

  it('renders flight origin and destination', () => {
    render(<SeatPage flightId="FL001" />)
    expect(screen.getByText('LHR-DEL')).toBeInTheDocument()
  })

  it('renders flight details in header text', () => {
    render(<SeatPage flightId="FL001" />)
    expect(screen.getByText(/AI101/)).toBeInTheDocument()
    expect(screen.getByText(/Boeing 777/)).toBeInTheDocument()
    expect(screen.getByText(/Air India/)).toBeInTheDocument()
  })

  it('renders SeatContent with flight', () => {
    render(<SeatPage flightId="FL001" />)
    expect(screen.getByTestId('seat-content')).toBeInTheDocument()
    expect(screen.getByTestId('seat-content').textContent).toBe('FL001')
  })

  it('calls onClose when close button is clicked', () => {
    const onClose = jest.fn()
    render(<SeatPage flightId="FL001" onClose={onClose} />)
    fireEvent.click(screen.getByTestId('close-btn'))
    expect(onClose).toHaveBeenCalled()
  })

  it('calls setFromManageOrder on mount', () => {
    render(<SeatPage flightId="FL001" />)
    expect(mockSetFromManageOrder).toHaveBeenCalled()
  })

  it('renders without flightId', () => {
    render(<SeatPage />)
    expect(screen.getByTestId('seat-content')).toBeInTheDocument()
  })
})
