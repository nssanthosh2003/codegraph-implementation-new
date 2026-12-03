import React from 'react'
import { render, screen } from '@testing-library/react'
import { LoadingSpinner } from '@/common/components/ui/loading-spinner'

describe('LoadingSpinner', () => {
  it('renders with default text', () => {
    render(<LoadingSpinner />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('renders with custom text', () => {
    render(<LoadingSpinner text="Please wait" />)
    expect(screen.getByText('Please wait')).toBeInTheDocument()
  })

  it('does not render text when text is empty string', () => {
    render(<LoadingSpinner text="" />)
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('applies sm size class', () => {
    const { container } = render(<LoadingSpinner size="sm" />)
    expect(container.querySelector('.w-4')).toBeInTheDocument()
  })

  it('applies md size class by default', () => {
    const { container } = render(<LoadingSpinner />)
    expect(container.querySelector('.w-6')).toBeInTheDocument()
  })

  it('applies lg size class', () => {
    const { container } = render(<LoadingSpinner size="lg" />)
    expect(container.querySelector('.w-8')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(<LoadingSpinner className="my-custom-class" />)
    expect(container.firstChild).toHaveClass('my-custom-class')
  })
})
