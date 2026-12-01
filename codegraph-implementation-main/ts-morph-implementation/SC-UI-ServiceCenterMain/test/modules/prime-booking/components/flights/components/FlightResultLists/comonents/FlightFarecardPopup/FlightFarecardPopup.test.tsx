import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FlightFarecardPopup } from '@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecardPopup/FlightFarecardPopup'

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/comonents/FlightFarecardPopup/flightFarecardPopup.css', () => ({}))

type FlightOption = React.ComponentProps<typeof FlightFarecardPopup>['flightOption']

const segment = {
  flightNumber: 'AY123',
  airlineCode: 'AY',
  aircraft: 'Airbus A350',
  flightTime: '6h 30m',
  originAirport: 'JFK',
  departureTime: '10:00',
  destinationAirport: 'LAX',
  arrivalTime: '16:30',
  connectionTime: '1h 15m',
}
const sku = { basePrice: 200, taxes: 50, totalPrice: 250, fareClass: 'Economy' }
const flightOption = { segments: [segment], cabins: [{ flightSKUs: [sku] }] }

function renderPopup(option: unknown = flightOption, isOpen = true) {
  const onClose = jest.fn()
  const view = render(
    <FlightFarecardPopup flightOption={option as FlightOption} isOpen={isOpen} onClose={onClose} />,
  )
  return { ...view, onClose }
}

describe('FlightFarecardPopup', () => {
  it('renders nothing when closed', () => {
    const { container, onClose } = renderPopup(flightOption, false)
    expect(container).toBeEmptyDOMElement()
    expect(onClose).not.toHaveBeenCalled()
  })

  it.each(['Flight Details', 'Flight Information', 'Route Details', 'Pricing Details'])(
    'renders the %s heading when open', (heading) => {
      renderPopup()
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    },
  )

  it.each([
    ['Flight Number', 'AY123'],
    ['Airline', 'AY'],
    ['Aircraft Type', 'Airbus A350'],
    ['Duration', '6h 30m'],
    ['Departure', 'JFK - 10:00'],
    ['Arrival', 'LAX - 16:30'],
    ['Connection Time', '1h 15m'],
    ['Base Fare', '$200'],
    ['Taxes', '$50'],
    ['Total Fare', '$250'],
    ['Fare Class', 'Economy'],
  ])('displays %s from the flight option', (label, value) => {
    renderPopup()
    expect(screen.getByText(label).nextElementSibling).toHaveTextContent(value)
  })

  it.each([
    ['missing arrays', {}],
    ['empty arrays', { segments: [], cabins: [] }],
    ['missing segment fields and cabin SKUs', { segments: [{}], cabins: [{}] }],
    ['empty SKU array', { segments: [{}], cabins: [{ flightSKUs: [] }] }],
  ])('handles %s without rendering pricing', (_description, option) => {
    renderPopup(option)
    expect(screen.getAllByText('N/A')).toHaveLength(4)
    expect(screen.getByText('Direct')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pricing Details' })).not.toBeInTheDocument()
  })

  it.each(['flightNumber', 'airlineCode', 'aircraft', 'flightTime'])(
    'uses N/A for an empty %s', (field) => {
      renderPopup({ ...flightOption, segments: [{ ...segment, [field]: '' }] })
      expect(screen.getAllByText('N/A')).toHaveLength(1)
    },
  )

  it('uses Direct for an empty connection time', () => {
    renderPopup({ ...flightOption, segments: [{ ...segment, connectionTime: '' }] })
    expect(screen.getByText('Connection Time').nextElementSibling).toHaveTextContent('Direct')
  })

  it('displays zero prices without treating them as missing', () => {
    renderPopup({ segments: [segment], cabins: [{ flightSKUs: [{ ...sku, basePrice: 0, taxes: 0, totalPrice: 0 }] }] })
    expect(screen.getAllByText('$0')).toHaveLength(3)
  })

  it('uses only the first segment and first SKU in the first cabin', () => {
    renderPopup({
      segments: [segment, { ...segment, flightNumber: 'IGNORED' }],
      cabins: [
        { flightSKUs: [sku, { ...sku, fareClass: 'Ignored fare' }] },
        { flightSKUs: [{ ...sku, fareClass: 'Ignored cabin' }] },
      ],
    })
    expect(screen.getByText('AY123')).toBeInTheDocument()
    expect(screen.getByText('Economy')).toBeInTheDocument()
    expect(screen.queryByText(/ignored/i)).not.toBeInTheDocument()
  })

  it('closes when the close button is clicked without propagating to the overlay', () => {
    const { onClose } = renderPopup()
    fireEvent.click(screen.getByRole('button'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when the overlay is clicked', () => {
    const { container, onClose } = renderPopup()
    fireEvent.click(container.firstElementChild as HTMLElement)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not close when popup content is clicked', () => {
    const { onClose } = renderPopup()
    fireEvent.click(screen.getByRole('heading', { name: 'Flight Details' }))
    fireEvent.click(screen.getByText('AY123'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it.each(['{Enter}', ' '])('closes with the %s key', async (key) => {
    const user = userEvent.setup()
    const { onClose } = renderPopup()
    const button = screen.getByRole('button')
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard(key)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('responds to changes in the open state', () => {
    const { rerender, onClose } = renderPopup(flightOption, false)
    const option = flightOption as unknown as FlightOption
    rerender(<FlightFarecardPopup flightOption={option} isOpen onClose={onClose} />)
    expect(screen.getByRole('heading', { name: 'Flight Details' })).toBeInTheDocument()
    rerender(<FlightFarecardPopup flightOption={option} isOpen={false} onClose={onClose} />)
    expect(screen.queryByRole('heading', { name: 'Flight Details' })).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })
})