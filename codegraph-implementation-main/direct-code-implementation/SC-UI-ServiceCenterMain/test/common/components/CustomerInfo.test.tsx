import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import CustomerInfo from '@/common/components/CustomerInfo/CustomerInfo'

const mockUser = {
  name: 'Steeve Smith',
  id: 'AY362532E3',
  phone: '*****3456',
  email: 'stee****.com',
  points: 500,
}

const mockWriteText = jest.fn()

Object.defineProperty(global.navigator, 'clipboard', {
  value: { writeText: mockWriteText },
  configurable: true,
})

jest.mock('@/store', () => ({
  useStore: jest.fn(),
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn(),
}))

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  MailIcon: () => <svg data-testid="mail-icon" />,
  CopyIcon: () => <svg data-testid="copy-icon" />,
  PersonIcon: () => <svg data-testid="person-icon" />,
  PhoneCallIcon: () => <svg data-testid="phone-icon" />,
  StarIcon: () => <svg data-testid="star-icon" />,
  DiamondIcon: () => <svg data-testid="diamond-icon" />,
}))

import { useStore } from '@/store'
import { useI18n } from '@/common/contexts/i18n-context'

const mockUseStore = useStore as jest.Mock
const mockUseI18n = useI18n as jest.Mock

beforeEach(() => {
  mockWriteText.mockClear()
  mockUseStore.mockReturnValue({ user: mockUser })
  mockUseI18n.mockReturnValue({
    getHomeLabel: (_key: string, fallback?: string) => fallback ?? _key,
  })
})

describe('CustomerInfo — structure', () => {
  it('renders the aside landmark with correct aria-label', () => {
    render(<CustomerInfo />)
    expect(
      screen.getByRole('complementary', { name: 'Customer information and call status' })
    ).toBeInTheDocument()
  })

  it('renders "In Call" status text', () => {
    render(<CustomerInfo />)
    expect(screen.getByText('In Call')).toBeInTheDocument()
  })

  it('renders the green indicator div inside call status', () => {
    render(<CustomerInfo />)
    const callStatusDiv = screen.getByText('In Call').closest('div')
    expect(callStatusDiv!.firstChild).toBeInTheDocument()
  })

  it('renders the vertical separator "|"', () => {
    render(<CustomerInfo />)
    expect(screen.getByText('|')).toBeInTheDocument()
  })

  it('renders the StarIcon inside the Avios button', () => {
    render(<CustomerInfo />)
    expect(screen.getByTestId('star-icon')).toBeInTheDocument()
  })
})

describe('CustomerInfo — user data', () => {
  it('displays user name', () => {
    render(<CustomerInfo />)
    expect(screen.getByText(mockUser.name)).toBeInTheDocument()
  })

  it('displays user id', () => {
    render(<CustomerInfo />)
    expect(screen.getByText(mockUser.id)).toBeInTheDocument()
  })

  it('displays user phone', () => {
    render(<CustomerInfo />)
    expect(screen.getByText(mockUser.phone)).toBeInTheDocument()
  })

  it('displays user email', () => {
    render(<CustomerInfo />)
    expect(screen.getByText(mockUser.email)).toBeInTheDocument()
  })

  it('displays Avios points with i18n label', () => {
    render(<CustomerInfo />)
    expect(screen.getByText('500 Avios')).toBeInTheDocument()
  })

  it('displays 0 points when user has no points', () => {
    mockUseStore.mockReturnValue({ user: { ...mockUser, points: 0 } })
    render(<CustomerInfo />)
    expect(screen.getByText('0 Avios')).toBeInTheDocument()
  })

  it('uses label returned by getHomeLabel', () => {
    mockUseI18n.mockReturnValue({ getHomeLabel: () => 'Miles' })
    render(<CustomerInfo />)
    expect(screen.getByText('500 Miles')).toBeInTheDocument()
  })
})

describe('CustomerInfo — Avios button', () => {
  it('renders button with correct aria-label', () => {
    render(<CustomerInfo />)
    expect(
      screen.getByRole('button', { name: 'View Avios points details' })
    ).toBeInTheDocument()
  })

  it('button contains points text and star icon', () => {
    render(<CustomerInfo />)
    const button = screen.getByRole('button', { name: 'View Avios points details' })
    expect(button).toHaveTextContent('500 Avios')
    expect(button.querySelector('[data-testid="star-icon"]')).toBeInTheDocument()
  })
})

describe('CustomerInfo — handleCopy', () => {
  it('copies phone number to clipboard when copy-phone button is clicked', () => {
    render(<CustomerInfo />)
    fireEvent.click(screen.getByTestId('copy-phone'))
    expect(mockWriteText).toHaveBeenCalledWith(mockUser.phone)
  })

  it('copies email to clipboard when copy-email button is clicked', () => {
    render(<CustomerInfo />)
    fireEvent.click(screen.getByTestId('copy-email'))
    expect(mockWriteText).toHaveBeenCalledWith(mockUser.email)
  })

  it('copy buttons are present in the DOM', () => {
    render(<CustomerInfo />)
    expect(screen.getByTestId('copy-phone')).toBeInTheDocument()
    expect(screen.getByTestId('copy-email')).toBeInTheDocument()
  })
})
