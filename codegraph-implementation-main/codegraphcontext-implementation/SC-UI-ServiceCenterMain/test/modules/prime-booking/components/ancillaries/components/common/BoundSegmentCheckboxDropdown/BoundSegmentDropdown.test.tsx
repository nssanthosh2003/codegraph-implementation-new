import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { BoundSegmentDropdown } from '@/modules/prime-booking/components/ancillaries/components/common/BoundSegmentCheckboxDropdown/BoundSegmentDropdown'

jest.mock('@mui/icons-material/Close', () => (props: any) => <button data-testid="close-icon" {...props}>x</button>)
jest.mock('@nevioservicecenter/design-system', () => ({
  DropdownIcon: ({ isOpen }: { isOpen: boolean }) => <span data-testid="dd-icon">{String(isOpen)}</span>,
}))

describe('BoundSegmentDropdown', () => {
  const options = [
    { label: 'F1', flightId: 'F1', boundIndex: 0 },
    { label: 'F2', flightId: 'F2', boundIndex: 0 },
  ] as any

  it('opens and toggles selection by click', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    fireEvent.click(screen.getByText('F1'))

    expect(onChange).toHaveBeenCalledWith([options[0]])
  })

  it('does not select disabled option when maxSelections reached', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[options[0]]}
        options={options}
        onChange={onChange}
        maxSelections={1}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    fireEvent.click(screen.getByText('F2'))

    expect(onChange).not.toHaveBeenCalled()
  })

  it('supports keyboard selection when dropdown is open', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    const input = screen.getByText('false').parentElement as Element
    fireEvent.mouseDown(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onChange).toHaveBeenCalled()
  })

  it('does not select unavailable option and shows unavailable marker', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, false]}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    fireEvent.click(screen.getByText('F2'))

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('clears all selected options from All Bounds chip close icon', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[options[0], options[1]]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    expect(screen.getByText('All Bounds')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('removes one selected option by bound index when level is Bound', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[options[0]]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('removes one selected option by flight id when level is Segment', () => {
    const onChange = jest.fn()

    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[options[0]]}
        options={options}
        onChange={onChange}
        level="Segment"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.click(screen.getByTestId('close-icon'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('does not open dropdown when disabled', () => {
    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={jest.fn()}
        disabled
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    expect(screen.queryByText('F1')).not.toBeInTheDocument()
  })

  it('closes dropdown on Escape and Tab keys', () => {
    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={jest.fn()}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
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

  it('handles Enter key on already selected option', () => {
    const onChange = jest.fn()
    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[options[0]]}
        options={options}
        onChange={onChange}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    const input = screen.getByText('false').parentElement as Element
    fireEvent.mouseDown(input)
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onChange).toHaveBeenCalled()
  })

  it('closes on outside click after ignoreNextOutsideClick reset', () => {
    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={jest.fn()}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
      />,
    )

    fireEvent.mouseDown(screen.getByTestId('dd-icon').parentElement as Element)
    expect(screen.getByText('true')).toBeInTheDocument()

    fireEvent.mouseDown(document.body)
    fireEvent.mouseDown(document.body)

    expect(screen.getByText('false')).toBeInTheDocument()
  })

  it('renders conditional error message from array error config', () => {
    render(
      <BoundSegmentDropdown
        label="Segment"
        placeholder="Select"
        value={[]}
        options={options}
        onChange={jest.fn()}
        level="Bound"
        serviceAvailabilityArray={[true, true]}
        error={[{ condition: false, message: 'skip' }, { condition: true, message: 'Segment error' }] as any}
      />,
    )

    expect(screen.getByText('Segment error')).toBeInTheDocument()
  })
})
