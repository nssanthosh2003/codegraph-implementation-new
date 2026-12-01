/**
 * Unit tests for components/FareFamily/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
} from '@/modules/admin-console/components/FareFamily/cellRenderers'

jest.mock('@/modules/admin-console/components/FareFamily/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
}))

describe('FareFamily/cellRenderers', () => {
  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with initial trimmed value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="hello" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('hello')).toBeInTheDocument()
    })

    it('trims whitespace from initial value on mount', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="  padded  " onChange={onChange} />)
      expect(screen.getByDisplayValue('padded')).toBeInTheDocument()
      expect(onChange).toHaveBeenCalledWith('padded')
    })

    it('does not call onChange on mount when value is already trimmed', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="clean" onChange={onChange} />)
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
      render(<Renderer value="abc" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abcd' } })
      expect(onChange).toHaveBeenCalledWith('abcd')
    })

    it('trims and calls onChange on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  spaced  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('spaced')
    })

    it('display value updates after blur to trimmed value', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  test  ' } })
      fireEvent.blur(input)
      expect(input).toHaveValue('test')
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

    it('handles non-string value (number) as empty', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value={123 as any} onChange={jest.fn()} />)
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('updates display when value prop changes', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      const { rerender } = render(<Renderer value="first" onChange={onChange} />)
      expect(screen.getByDisplayValue('first')).toBeInTheDocument()
      act(() => {
        rerender(<Renderer value="second" onChange={onChange} />)
      })
      expect(screen.getByDisplayValue('second')).toBeInTheDocument()
    })

    it('each factory call returns a new independent renderer', () => {
      const R1 = createTrimOnEditCellRenderer()
      const R2 = createTrimOnEditCellRenderer()
      expect(R1).not.toBe(R2)
    })
  })
})
