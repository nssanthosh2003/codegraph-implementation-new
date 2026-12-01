/**
 * Unit tests for components/LocationTable/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
} from '@/modules/admin-console/components/LocationTable/cellRenderers'

jest.mock('@/modules/admin-console/components/LocationTable/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
}))

describe('LocationTable/cellRenderers', () => {
  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with initial trimmed value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="Paris" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('Paris')).toBeInTheDocument()
    })

    it('trims whitespace from initial value and calls onChange', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="  Paris  " onChange={onChange} />)
      expect(screen.getByDisplayValue('Paris')).toBeInTheDocument()
      expect(onChange).toHaveBeenCalledWith('Paris')
    })

    it('does not call onChange on mount when value is already trimmed', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="CDG" onChange={onChange} />)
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
      render(<Renderer value="LHR" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'LHRX' } })
      expect(onChange).toHaveBeenCalledWith('LHRX')
    })

    it('trims and calls onChange on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  NYC  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('NYC')
    })

    it('display value updates to trimmed after blur', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  JFK  ' } })
      fireEvent.blur(input)
      expect(input).toHaveValue('JFK')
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

    it('handles non-string value as empty string', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value={null as any} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('updates display when value prop changes', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      const { rerender } = render(<Renderer value="CDG" onChange={onChange} />)
      act(() => {
        rerender(<Renderer value="LHR" onChange={onChange} />)
      })
      expect(screen.getByDisplayValue('LHR')).toBeInTheDocument()
    })

    it('each factory call produces an independent renderer', () => {
      const R1 = createTrimOnEditCellRenderer()
      const R2 = createTrimOnEditCellRenderer()
      expect(R1).not.toBe(R2)
    })
  })
})
