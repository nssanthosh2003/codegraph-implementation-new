/**
 * Unit tests for components/Promotions/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
} from '@/modules/admin-console/components/Promotions/cellRenderers'

jest.mock('@/modules/admin-console/components/Promotions/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
}))

describe('Promotions/cellRenderers', () => {
  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with initial trimmed value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="PROMO10" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('PROMO10')).toBeInTheDocument()
    })

    it('trims whitespace from initial value and calls onChange', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="  PROMO10  " onChange={onChange} />)
      expect(screen.getByDisplayValue('PROMO10')).toBeInTheDocument()
      expect(onChange).toHaveBeenCalledWith('PROMO10')
    })

    it('does not call onChange on mount when already trimmed', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="SUMMER" onChange={onChange} />)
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
      render(<Renderer value="SALE" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'SALE20' } })
      expect(onChange).toHaveBeenCalledWith('SALE20')
    })

    it('trims and calls onChange on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  WINTER  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('WINTER')
    })

    it('display value is trimmed after blur', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  DEAL  ' } })
      fireEvent.blur(input)
      expect(input).toHaveValue('DEAL')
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
      render(<Renderer value={undefined as any} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('updates display when value prop changes', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      const { rerender } = render(<Renderer value="PROMO1" onChange={onChange} />)
      act(() => {
        rerender(<Renderer value="PROMO2" onChange={onChange} />)
      })
      expect(screen.getByDisplayValue('PROMO2')).toBeInTheDocument()
    })

    it('each factory call produces an independent renderer', () => {
      const R1 = createTrimOnEditCellRenderer()
      const R2 = createTrimOnEditCellRenderer()
      expect(R1).not.toBe(R2)
    })
  })
})
