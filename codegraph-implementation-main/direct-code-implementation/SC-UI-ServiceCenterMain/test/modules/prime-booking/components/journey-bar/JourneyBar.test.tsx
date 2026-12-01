import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { JourneyBar } from '@/modules/prime-booking/components/journey-bar/JourneyBar'
import type { JourneyStep } from '@/modules/prime-booking/components/journey-bar/JourneyBar'

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, width, height, ...props }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} {...props} />
  ),
}))

const makeStep = (overrides: Partial<JourneyStep> = {}): JourneyStep => ({
  key: 'step1',
  label: 'Step One',
  enabled: true,
  completed: false,
  ...overrides,
})

describe('JourneyBar', () => {
  const onStepClick = jest.fn()

  beforeEach(() => {
    onStepClick.mockClear()
  })

  describe('rendering', () => {
    it('renders a nav with aria-label "Booking journey"', () => {
      render(<JourneyBar steps={[makeStep()]} activeStep="step1" onStepClick={onStepClick} />)
      expect(screen.getByRole('navigation', { name: 'Booking journey' })).toBeInTheDocument()
    })

    it('renders all step labels', () => {
      const steps = [
        makeStep({ key: 'a', label: 'Flights' }),
        makeStep({ key: 'b', label: 'Passengers' }),
        makeStep({ key: 'c', label: 'Payment' }),
      ]
      render(<JourneyBar steps={steps} activeStep="a" onStepClick={onStepClick} />)
      expect(screen.getByText('Flights')).toBeInTheDocument()
      expect(screen.getByText('Passengers')).toBeInTheDocument()
      expect(screen.getByText('Payment')).toBeInTheDocument()
    })

    it('renders connector spans (aria-hidden) between steps but not after the last', () => {
      // The nav contains: button, span(connector), button, span(connector), button
      // Connector spans are aria-hidden="true" siblings between buttons
      const steps = [
        makeStep({ key: 'a', label: 'A' }),
        makeStep({ key: 'b', label: 'B' }),
        makeStep({ key: 'c', label: 'C' }),
      ]
      const { container } = render(<JourneyBar steps={steps} activeStep="a" onStepClick={onStepClick} />)
      const nav = container.querySelector('nav')!
      // Direct children of nav: button, span, button, span, button  (3 buttons + 2 connectors)
      const directChildren = Array.from(nav.children)
      const connectors = directChildren.filter(
        (el) => el.tagName === 'SPAN' && el.getAttribute('aria-hidden') === 'true'
      )
      expect(connectors).toHaveLength(2)
    })

    it('renders no connector spans for a single step', () => {
      const { container } = render(<JourneyBar steps={[makeStep()]} activeStep="step1" onStepClick={onStepClick} />)
      const nav = container.querySelector('nav')!
      const directSpans = Array.from(nav.children).filter((el) => el.tagName === 'SPAN')
      expect(directSpans).toHaveLength(0)
    })

    it('renders without crashing for empty steps', () => {
      const { container } = render(<JourneyBar steps={[]} activeStep="" onStepClick={onStepClick} />)
      expect(container.querySelector('nav')).toBeInTheDocument()
    })
  })

  describe('step states — circle vs tick image', () => {
    it('renders a circle span (not tick image) for an active step', () => {
      render(<JourneyBar steps={[makeStep({ key: 'go', label: 'Go' })]} activeStep="go" onStepClick={onStepClick} />)
      // No completed image
      expect(screen.queryByAltText('Completed')).not.toBeInTheDocument()
      // The button contains an aria-hidden span (the circle)
      const btn = screen.getByRole('button', { name: 'Go' })
      const circle = btn.querySelector('span[aria-hidden="true"]')
      expect(circle).toBeInTheDocument()
    })

    it('renders tick image for a completed non-active step', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'done', completed: true, label: 'Done' })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      expect(screen.getByAltText('Completed')).toBeInTheDocument()
    })

    it('renders a circle span for an enabled non-active non-completed step', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'go', enabled: true, completed: false, label: 'Go' })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      expect(screen.queryByAltText('Completed')).not.toBeInTheDocument()
      const btn = screen.getByRole('button', { name: 'Go' })
      expect(btn.querySelector('span[aria-hidden="true"]')).toBeInTheDocument()
    })

    it('renders a circle span for a disabled step', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'go', enabled: false, completed: false, label: 'Go' })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      expect(screen.queryByAltText('Completed')).not.toBeInTheDocument()
      const btn = screen.getByRole('button', { name: 'Go' })
      expect(btn.querySelector('span[aria-hidden="true"]')).toBeInTheDocument()
    })

    it('renders circle (not tick) when step is both completed and active', () => {
      // active takes precedence: completed && !activeStep === step.key is false, so Image is NOT rendered
      render(
        <JourneyBar
          steps={[makeStep({ key: 'go', completed: true, label: 'Go' })]}
          activeStep="go"
          onStepClick={onStepClick}
        />
      )
      expect(screen.queryByAltText('Completed')).not.toBeInTheDocument()
      const btn = screen.getByRole('button', { name: 'Go' })
      expect(btn.querySelector('span[aria-hidden="true"]')).toBeInTheDocument()
    })
  })

  describe('button attributes', () => {
    it('sets aria-current="step" on active step button', () => {
      render(
        <JourneyBar steps={[makeStep({ key: 'flights', label: 'Flights' })]} activeStep="flights" onStepClick={onStepClick} />
      )
      expect(screen.getByRole('button', { name: 'Flights' })).toHaveAttribute('aria-current', 'step')
    })

    it('does not set aria-current on inactive step button', () => {
      render(
        <JourneyBar steps={[makeStep({ key: 'flights', label: 'Flights' })]} activeStep="other" onStepClick={onStepClick} />
      )
      expect(screen.getByRole('button', { name: 'Flights' })).not.toHaveAttribute('aria-current')
    })

    it('disables button when step is not enabled', () => {
      render(
        <JourneyBar steps={[makeStep({ key: 'flights', enabled: false, label: 'Flights' })]} activeStep="other" onStepClick={onStepClick} />
      )
      expect(screen.getByRole('button', { name: 'Flights' })).toBeDisabled()
    })

    it('does not disable button when step is enabled', () => {
      render(
        <JourneyBar steps={[makeStep({ key: 'flights', enabled: true, label: 'Flights' })]} activeStep="other" onStepClick={onStepClick} />
      )
      expect(screen.getByRole('button', { name: 'Flights' })).not.toBeDisabled()
    })

    it('sets aria-label to the step label', () => {
      render(<JourneyBar steps={[makeStep({ label: 'My Step' })]} activeStep="step1" onStepClick={onStepClick} />)
      expect(screen.getByRole('button', { name: 'My Step' })).toBeInTheDocument()
    })
  })

  describe('click interactions', () => {
    it('calls onStepClick with step key when enabled step is clicked', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'flights', label: 'Flights', enabled: true })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'Flights' }))
      expect(onStepClick).toHaveBeenCalledWith('flights')
    })

    it('does not call onStepClick when disabled step is clicked', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'flights', label: 'Flights', enabled: false })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'Flights' }))
      expect(onStepClick).not.toHaveBeenCalled()
    })

    it('calls onStepClick with the correct key for the clicked step', () => {
      const steps = [
        makeStep({ key: 'step-a', label: 'A', enabled: true }),
        makeStep({ key: 'step-b', label: 'B', enabled: true }),
      ]
      render(<JourneyBar steps={steps} activeStep="step-a" onStepClick={onStepClick} />)
      fireEvent.click(screen.getByRole('button', { name: 'B' }))
      expect(onStepClick).toHaveBeenCalledWith('step-b')
      expect(onStepClick).not.toHaveBeenCalledWith('step-a')
    })

    it('calls onStepClick once per click', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'x', label: 'X', enabled: true })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      fireEvent.click(screen.getByRole('button', { name: 'X' }))
      fireEvent.click(screen.getByRole('button', { name: 'X' }))
      expect(onStepClick).toHaveBeenCalledTimes(2)
    })
  })

  describe('completed step image', () => {
    it('renders Green tick image with correct src and dimensions', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'done', completed: true, label: 'Done' })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      const img = screen.getByAltText('Completed')
      expect(img).toHaveAttribute('src', '/icons/Green tick.svg')
      expect(img).toHaveAttribute('width', '14')
      expect(img).toHaveAttribute('height', '14')
    })

    it('tick image has aria-hidden="true"', () => {
      render(
        <JourneyBar
          steps={[makeStep({ key: 'done', completed: true })]}
          activeStep="other"
          onStepClick={onStepClick}
        />
      )
      expect(screen.getByAltText('Completed')).toHaveAttribute('aria-hidden', 'true')
    })
  })
})
