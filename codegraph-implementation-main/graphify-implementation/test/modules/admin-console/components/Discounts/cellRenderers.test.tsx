/**
 * Unit tests for components/Discounts/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
  createReadOnlyCell,
  createStatusFilterRenderer,
} from '@/modules/admin-console/components/Discounts/cellRenderers'

jest.mock('@/modules/admin-console/components/Discounts/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
  fullWidthSelect: 'fullWidthSelect',
}))

describe('Discounts/cellRenderers', () => {
  // ─── createTrimOnEditCellRenderer ────────────────────────────────────────────

  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with given value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="hello" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('hello')).toBeInTheDocument()
    })

    it('renders empty input for empty string', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('renders empty input for null value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value={null} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('renders empty input for undefined value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value={undefined} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('calls onChange when user types', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="abc" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abc updated' } })
      expect(onChange).toHaveBeenCalledWith('abc updated')
    })

    it('trims value on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  hello  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('hello')
    })

    it('does not call onChange on blur if value has no leading/trailing whitespace', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="clean" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: 'clean' } })
      onChange.mockClear()
      fireEvent.blur(input)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('renders input type="text"', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="x" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')
    })

    it('applies fullWidthInput class', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="x" onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveClass('fullWidthInput')
    })

    it('each factory call produces independent renderer instances', () => {
      const R1 = createTrimOnEditCellRenderer()
      const R2 = createTrimOnEditCellRenderer()
      expect(R1).not.toBe(R2)
    })
  })

  // ─── createReadOnlyCell ───────────────────────────────────────────────────────

  describe('createReadOnlyCell', () => {
    it('returns a function', () => {
      expect(typeof createReadOnlyCell()).toBe('function')
    })

    it('renders value as text inside a span', () => {
      const Renderer = createReadOnlyCell()
      render(<>{Renderer('Active')}</>)
      expect(screen.getByText('Active')).toBeInTheDocument()
    })

    it('renders numeric values', () => {
      const Renderer = createReadOnlyCell()
      render(<>{Renderer(42)}</>)
      expect(screen.getByText('42')).toBeInTheDocument()
    })

    it('renders null gracefully', () => {
      const Renderer = createReadOnlyCell()
      const { container } = render(<>{Renderer(null)}</>)
      expect(container.querySelector('span')).toBeInTheDocument()
    })

    it('renders undefined gracefully', () => {
      const Renderer = createReadOnlyCell()
      const { container } = render(<>{Renderer(undefined)}</>)
      expect(container.querySelector('span')).toBeInTheDocument()
    })

    it('renders boolean true', () => {
      const Renderer = createReadOnlyCell()
      render(<>{Renderer(true)}</>)
      expect(screen.getByText('true')).toBeInTheDocument()
    })

    it('renders long strings without truncation', () => {
      const Renderer = createReadOnlyCell()
      const longStr = 'A'.repeat(200)
      render(<>{Renderer(longStr)}</>)
      expect(screen.getByText(longStr)).toBeInTheDocument()
    })

    it('each factory call produces independent renderer', () => {
      const R1 = createReadOnlyCell()
      const R2 = createReadOnlyCell()
      expect(R1).not.toBe(R2)
    })
  })

  // ─── createStatusFilterRenderer ──────────────────────────────────────────────

  describe('createStatusFilterRenderer', () => {
    it('returns a function', () => {
      expect(typeof createStatusFilterRenderer()).toBe('function')
    })

    it('renders a select element', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('renders All Status, Active, Inactive options', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('option', { name: 'All Status' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Active' })).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Inactive' })).toBeInTheDocument()
    })

    it('shows "true" option selected when value is true', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value={true} onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toHaveValue('true')
    })

    it('shows "false" option selected when value is false', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value={false} onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toHaveValue('false')
    })

    it('shows empty option selected when value is undefined', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value={undefined} onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toHaveValue('')
    })

    it('calls onChange with true when "true" selected', () => {
      const onChange = jest.fn()
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'true' } })
      expect(onChange).toHaveBeenCalledWith(true)
    })

    it('calls onChange with false when "false" selected', () => {
      const onChange = jest.fn()
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'false' } })
      expect(onChange).toHaveBeenCalledWith(false)
    })

    it('calls onChange with undefined when empty option selected', () => {
      const onChange = jest.fn()
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="true" onChange={onChange} />)
      fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } })
      expect(onChange).toHaveBeenCalledWith(undefined)
    })

    it('applies fullWidthSelect class', () => {
      const Renderer = createStatusFilterRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      expect(screen.getByRole('combobox')).toHaveClass('fullWidthSelect')
    })
  })
})
