import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { PassengerDropdown } from '@/modules/prime-booking/components/ancillaries/components/common/PassengerCheckboxDropdown/PassengerDropdown'

jest.mock('@mui/icons-material/Close', () => (props: any) => <button data-testid="close-icon" {...props}>x</button>)
jest.mock('@nevioservicecenter/design-system', () => ({
  DropdownIcon: ({ isOpen }: { isOpen: boolean }) => <span data-testid="dd-icon">{String(isOpen)}</span>,
}))

const options = [
  { id: 'P1', firstName: 'John', lastName: 'Doe', type: 'ADT', typeIndex: 1 },
  { id: 'P2', firstName: 'Jane', lastName: 'Roe', type: 'CHD', typeIndex: 1 },
  { id: 'P3', firstName: 'Alan', lastName: 'Doe', type: 'ADT', typeIndex: 2 },
] as any

describe('PassengerDropdown', () => {
  it('opens and selects passenger by click', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[]}
        options={options}
        placeholder="Select"
        onChange={onChange}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    fireEvent.click(screen.getByText('John Doe'))

    expect(onChange).toHaveBeenCalledWith([options[0]])
  })

  it('shows grouped summary labels when multiple selected', () => {
    render(
      <PassengerDropdown
        label="Passengers"
        value={[options[0], options[1]]}
        options={options}
        placeholder="Select"
        onChange={jest.fn()}
      />,
    )

    expect(screen.getByText('1 ADT')).toBeInTheDocument()
    expect(screen.getByText('1 CHD')).toBeInTheDocument()
  })

  it('handles keyboard selection flow', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[]}
        options={options}
        placeholder="Select"
        onChange={onChange}
      />,
    )

    const input = screen.getByText('false').parentElement as Element
    fireEvent.mouseDown(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onChange).toHaveBeenCalled()
  })

  it('shows placeholder when no value is selected', () => {
    render(
      <PassengerDropdown
        label="Passengers"
        value={[]}
        options={options}
        placeholder="Choose passengers"
        onChange={jest.fn()}
      />,
    )

    expect(screen.getByText('Choose passengers')).toBeInTheDocument()
  })

  it('does not open when disabled', () => {
    render(
      <PassengerDropdown
        label="Passengers"
        value={[]}
        options={options}
        placeholder="Select"
        onChange={jest.fn()}
        disabled
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('removes selected passenger by close icon when single value exists', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[options[0]]}
        options={options}
        placeholder="Select"
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('removes all selected values when all passengers chip close icon is clicked', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[options[0], options[1], options[2]]}
        options={options}
        placeholder="Select"
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('removes all passengers of a selected type from grouped chip close icon', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[options[0], options[2]]}
        options={options}
        placeholder="Select"
        onChange={onChange}
      />,
    )

    expect(screen.getByText('2 ADT')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('does not select additional option when maxSelections is reached', () => {
    const onChange = jest.fn()
    render(
      <PassengerDropdown
        label="Passengers"
        value={[options[0]]}
        options={options}
        placeholder="Select"
        onChange={onChange}
        maxSelections={1}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    fireEvent.click(screen.getByText('Jane Roe'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes the dropdown on Escape and Tab keys', () => {
    render(
      <PassengerDropdown
        label="Passengers"
        value={[]}
        options={options}
        placeholder="Select"
        onChange={jest.fn()}
      />,
    )

    const input = screen.getByText('false').parentElement as Element
    fireEvent.mouseDown(input)
    expect(screen.getByText('true')).toBeInTheDocument()

    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.getByText('false')).toBeInTheDocument()

    fireEvent.mouseDown(input)
    fireEvent.keyDown(input, { key: 'Tab' })
    expect(screen.getByText('false')).toBeInTheDocument()
  })
})
