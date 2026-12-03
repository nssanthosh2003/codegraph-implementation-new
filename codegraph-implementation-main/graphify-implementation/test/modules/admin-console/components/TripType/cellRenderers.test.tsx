/**
 * Unit tests for components/TripType/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
  createTripTypeColumns,
} from '@/modules/admin-console/components/TripType/cellRenderers'

jest.mock('@/modules/admin-console/components/TripType/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
  fullWidthSelect: 'fullWidthSelect',
}))

describe('TripType/cellRenderers', () => {
  // ─── createTrimOnEditCellRenderer ────────────────────────────────────────────

  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with initial trimmed value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="DOMESTIC" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('DOMESTIC')).toBeInTheDocument()
    })

    it('trims whitespace from initial value and calls onChange', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="  DOM  " onChange={onChange} />)
      expect(screen.getByDisplayValue('DOM')).toBeInTheDocument()
      expect(onChange).toHaveBeenCalledWith('DOM')
    })

    it('does not call onChange on mount when already trimmed', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="INTL" onChange={onChange} />)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('renders empty input for empty string', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('calls onChange on every keystroke', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="DOM" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'DOME' } })
      expect(onChange).toHaveBeenCalledWith('DOME')
    })

    it('trims and calls onChange on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  ROUND  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('ROUND')
    })

    it('display value is trimmed after blur', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  OW  ' } })
      fireEvent.blur(input)
      expect(input).toHaveValue('OW')
    })

    it('renders with type="text"', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="x" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')
    })

    it('applies fullWidthInput class', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="x" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveClass('fullWidthInput')
    })

    it('handles non-string value as empty', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value={null as any} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('updates display when value prop changes', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      const { rerender } = render(<Renderer value="DOM" onChange={onChange} />)
      act(() => {
        rerender(<Renderer value="INTL" onChange={onChange} />)
      })
      expect(screen.getByDisplayValue('INTL')).toBeInTheDocument()
    })

    it('each factory call produces an independent renderer', () => {
      expect(createTrimOnEditCellRenderer()).not.toBe(createTrimOnEditCellRenderer())
    })
  })

  // ─── createTripTypeColumns ────────────────────────────────────────────────────

  describe('createTripTypeColumns', () => {
    it('returns an array of columns', () => {
      const columns = createTripTypeColumns()
      expect(Array.isArray(columns)).toBe(true)
    })

    it('returns 3 columns', () => {
      expect(createTripTypeColumns()).toHaveLength(3)
    })

    it('first column is "code"', () => {
      const [code] = createTripTypeColumns()
      expect(code.key).toBe('code')
      expect(code.label).toBe('Code')
    })

    it('code column is editable and required', () => {
      const [code] = createTripTypeColumns()
      expect(code.editable).toBe(true)
      expect(code.required).toBe(true)
    })

    it('second column is "name"', () => {
      const [, name] = createTripTypeColumns()
      expect(name.key).toBe('name')
      expect(name.label).toBe('Name')
    })

    it('name column is editable and required', () => {
      const [, name] = createTripTypeColumns()
      expect(name.editable).toBe(true)
      expect(name.required).toBe(true)
    })

    it('third column is "isactive" status', () => {
      const [,, status] = createTripTypeColumns()
      expect(status.key).toBe('isactive')
      expect(status.label).toBe('Status')
    })

    it('status column is filterable but not required', () => {
      const [,, status] = createTripTypeColumns()
      expect(status.filterable).toBe(true)
      expect(status.required).toBe(false)
    })

    it('code and name columns have a cellRenderer function', () => {
      const [code, name] = createTripTypeColumns()
      expect(typeof code.cellRenderer).toBe('function')
      expect(typeof name.cellRenderer).toBe('function')
    })

    it('status column has a filterRenderer function', () => {
      const [,, status] = createTripTypeColumns()
      expect(typeof status.filterRenderer).toBe('function')
    })

    it('status filterRenderer renders select with correct options', () => {
      const [,, status] = createTripTypeColumns()
      render(<status.filterRenderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('option', { name: 'All Status' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Active' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Inactive' })).toBeInTheDocument()
    })

    it('status filterRenderer calls onChange with true for "true" selection', () => {
      const onChange = jest.fn()
      const [,, status] = createTripTypeColumns()
      render(<status.filterRenderer value="" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'true' } })
      expect(onChange).toHaveBeenCalledWith(true)
    })

    it('status filterRenderer calls onChange with false for "false" selection', () => {
      const onChange = jest.fn()
      const [,, status] = createTripTypeColumns()
      render(<status.filterRenderer value="" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'false' } })
      expect(onChange).toHaveBeenCalledWith(false)
    })

    it('status filterRenderer calls onChange with undefined for empty selection', () => {
      const onChange = jest.fn()
      const [,, status] = createTripTypeColumns()
      render(<status.filterRenderer value="true" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } })
      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('status filterRenderer applies fullWidthSelect class', () => {
      const [,, status] = createTripTypeColumns()
      render(<status.filterRenderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toHaveClass('fullWidthSelect')
    })

    it('each call to createTripTypeColumns returns a new array instance', () => {
      expect(createTripTypeColumns()).not.toBe(createTripTypeColumns())
    })
  })
})
