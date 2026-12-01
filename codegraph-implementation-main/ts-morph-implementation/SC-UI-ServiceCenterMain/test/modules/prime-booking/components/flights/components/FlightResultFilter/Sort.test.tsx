import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { Sort } from '@/modules/prime-booking/components/flights/components/FlightResultFilter/Sort'

jest.mock('@nevioservicecenter/design-system', () => ({
  FilterDropdown: ({ value, options, onChange, disabled }: any) => <select aria-label="Sort" disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option: any) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>,
  Icon: () => null,
}))

describe('Sort', () => {
  it('shows the active non-default direction and toggles it when reselected', () => {
    const onChange = jest.fn()
    render(<Sort sortState={{ field: 'totalprice', direction: 'asc' } as any} onChange={onChange} />)
    expect(screen.getByRole('option', { name: /Total Price.*↑/ })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'totalprice' } })
    expect(onChange).toHaveBeenCalledWith({ field: 'totalprice', direction: 'desc' })
  })

  it('starts ascending for a new field and respects disabled state', () => {
    const onChange = jest.fn()
    const { rerender } = render(<Sort sortState={{ field: 'totalprice', direction: 'desc' } as any} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'duration' } })
    expect(onChange).toHaveBeenCalledWith({ field: 'duration', direction: 'asc' })
    rerender(<Sort sortState={{ field: 'bestmatch', direction: 'asc' } as any} onChange={onChange} disabled />)
    expect(screen.getByLabelText('Sort')).toBeDisabled()
  })

  it('selects best match without changing its direction', () => {
    const onChange = jest.fn()
    render(<Sort sortState={{ field: 'departure', direction: 'desc' } as any} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'bestmatch' } })
    expect(onChange).toHaveBeenCalledWith({ field: 'bestmatch', direction: 'asc' })
  })

  it('shows descending labels for the active field', () => {
    render(<Sort sortState={{ field: 'duration', direction: 'desc' } as any} onChange={jest.fn()} />)
    expect(screen.getByRole('option', { name: /Duration.*↓/ })).toBeInTheDocument()
  })

  it('does not add a direction marker to best match', () => {
    render(<Sort sortState={{ field: 'bestmatch', direction: 'asc' } as any} onChange={jest.fn()} />)
    expect(screen.getByRole('option', { name: 'Best Match' })).toBeInTheDocument()
  })

  it('defaults the dropdown value to best match when no field is selected', () => {
    render(<Sort sortState={{ field: undefined, direction: 'asc' } as any} onChange={jest.fn()} />)
    expect(screen.getByLabelText('Sort')).toHaveValue('bestmatch')
  })

  it('toggles an active field from descending to ascending', () => {
    const onChange = jest.fn()
    render(<Sort sortState={{ field: 'totalprice', direction: 'desc' } as any} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'totalprice' } })
    expect(onChange).toHaveBeenCalledWith({ field: 'totalprice', direction: 'asc' })
  })
})