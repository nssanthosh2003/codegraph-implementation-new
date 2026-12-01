import { fireEvent, render, screen } from '@testing-library/react'
import { Counter } from '@/modules/prime-booking/components/ancillaries/components/common/Counter/Counter'

jest.mock('identity-obj-proxy', () => ({
  container: () => 'container',
  button: 'button',
  valueText: 'valueText',
}))
jest.mock('@mui/icons-material/Add', () => () => <span data-testid="add-icon" />)
jest.mock('@mui/icons-material/Remove', () => () => <span data-testid="remove-icon" />)

describe('Counter', () => {
  it('renders the current value', () => {
    render(
      <Counter
        value={2}
        lowerLimit={0}
        upperLimit={5}
        onChange={jest.fn()}
      />,
    )

    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('decrements when above the lower limit', () => {
    const onChange = jest.fn()
    render(
      <Counter
        value={2}
        lowerLimit={0}
        upperLimit={5}
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'decrement' }))

    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('does not decrement below the lower limit', () => {
    const onChange = jest.fn()
    render(
      <Counter
        value={0}
        lowerLimit={0}
        upperLimit={5}
        onChange={onChange}
      />,
    )

    expect(screen.getByRole('button', { name: 'decrement' })).toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('increments when below the upper limit', () => {
    const onChange = jest.fn()
    render(
      <Counter
        value={2}
        lowerLimit={0}
        upperLimit={5}
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'increment' }))

    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('does not increment above the upper limit', () => {
    const onChange = jest.fn()
    render(
      <Counter
        value={5}
        lowerLimit={0}
        upperLimit={5}
        onChange={onChange}
      />,
    )

    expect(screen.getByRole('button', { name: 'increment' })).toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
  })
})