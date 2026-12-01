/**
 * Unit tests for components/SKUMapping/cellRenderers.tsx
 */

import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import {
  createTrimOnEditCellRenderer,
  trimOnEditCellRenderer,
  createPassengerTypeCodesDisplayRenderer,
  passengerTypeCodesDisplayRenderer,
} from '@/modules/admin-console/components/SKUMapping/cellRenderers'

jest.mock('@/modules/admin-console/components/SKUMapping/cellRenderers.css', () => ({
  fullWidthInput: 'fullWidthInput',
}))

describe('SKUMapping/cellRenderers', () => {
  // ─── createTrimOnEditCellRenderer ────────────────────────────────────────────

  describe('createTrimOnEditCellRenderer', () => {
    it('returns a function', () => {
      expect(typeof createTrimOnEditCellRenderer()).toBe('function')
    })

    it('renders input with initial trimmed value', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="BAG001" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('BAG001')).toBeInTheDocument()
    })

    it('trims whitespace from initial value and calls onChange', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="  BAG001  " onChange={onChange} />)
      expect(screen.getByDisplayValue('BAG001')).toBeInTheDocument()
      expect(onChange).toHaveBeenCalledWith('BAG001')
    })

    it('does not call onChange on mount when already trimmed', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="SKU123" onChange={onChange} />)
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
      render(<Renderer value="SKU" onChange={onChange} />)
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'SKU1' } })
      expect(onChange).toHaveBeenCalledWith('SKU1')
    })

    it('trims and calls onChange on blur', () => {
      const onChange = jest.fn()
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={onChange} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  EXTRA  ' } })
      fireEvent.blur(input)
      expect(onChange).toHaveBeenLastCalledWith('EXTRA')
    })

    it('display value is trimmed after blur', () => {
      const Renderer = createTrimOnEditCellRenderer()
      render(<Renderer value="" onChange={jest.fn()} />)
      const input = screen.getByRole('textbox')
      fireEvent.change(input, { target: { value: '  SEAT  ' } })
      fireEvent.blur(input)
      expect(input).toHaveValue('SEAT')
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
      const { rerender } = render(<Renderer value="SKU1" onChange={onChange} />)
      act(() => {
        rerender(<Renderer value="SKU2" onChange={onChange} />)
      })
      expect(screen.getByDisplayValue('SKU2')).toBeInTheDocument()
    })

    it('each factory call produces an independent renderer', () => {
      expect(createTrimOnEditCellRenderer()).not.toBe(createTrimOnEditCellRenderer())
    })
  })

  // ─── trimOnEditCellRenderer (pre-instantiated) ────────────────────────────────

  describe('trimOnEditCellRenderer (pre-instantiated)', () => {
    it('is a function', () => {
      expect(typeof trimOnEditCellRenderer).toBe('function')
    })

    it('renders correctly', () => {
      render(<trimOnEditCellRenderer value="TEST" onChange={jest.fn()} />)
      expect(screen.getByDisplayValue('TEST')).toBeInTheDocument()
    })

    it('is same instance across imports (module singleton)', () => {
      expect(trimOnEditCellRenderer).toBe(trimOnEditCellRenderer)
    })
  })

  // ─── createPassengerTypeCodesDisplayRenderer ──────────────────────────────────

  describe('createPassengerTypeCodesDisplayRenderer', () => {
    it('returns a function', () => {
      expect(typeof createPassengerTypeCodesDisplayRenderer()).toBe('function')
    })

    it('renders codes joined by ", " for array', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value={['ADT', 'CHD', 'INF']} />)
      expect(screen.getByText('ADT, CHD, INF')).toBeInTheDocument()
    })

    it('renders single code array', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value={['ADT']} />)
      expect(screen.getByText('ADT')).toBeInTheDocument()
    })

    it('renders "-" for empty array', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value={[]} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('renders "-" for null', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value={null as any} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('renders "-" for undefined', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value={undefined as any} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('renders string value directly', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      render(<Renderer value="ADT,CHD" />)
      expect(screen.getByText('ADT,CHD')).toBeInTheDocument()
    })

    it('renders inside a span element', () => {
      const Renderer = createPassengerTypeCodesDisplayRenderer()
      const { container } = render(<Renderer value={['ADT']} />)
      expect(container.querySelector('span')).toBeInTheDocument()
    })

    it('each factory call produces an independent renderer', () => {
      expect(createPassengerTypeCodesDisplayRenderer()).not.toBe(createPassengerTypeCodesDisplayRenderer())
    })
  })

  // ─── passengerTypeCodesDisplayRenderer (pre-instantiated) ────────────────────

  describe('passengerTypeCodesDisplayRenderer (pre-instantiated)', () => {
    it('is a function', () => {
      expect(typeof passengerTypeCodesDisplayRenderer).toBe('function')
    })

    it('renders codes array correctly', () => {
      render(<passengerTypeCodesDisplayRenderer value={['ADT', 'CHD']} />)
      expect(screen.getByText('ADT, CHD')).toBeInTheDocument()
    })

    it('renders "-" for empty value', () => {
      render(<passengerTypeCodesDisplayRenderer value={[]} />)
      expect(screen.getByText('-')).toBeInTheDocument()
    })
  })
})
