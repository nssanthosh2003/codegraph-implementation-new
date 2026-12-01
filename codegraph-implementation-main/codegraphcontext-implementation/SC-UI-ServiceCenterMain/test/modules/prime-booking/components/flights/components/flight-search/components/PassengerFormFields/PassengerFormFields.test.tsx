import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import PassengerFormFields from '@/modules/prime-booking/components/flights/components/flight-search/components/PassengerFormFields/PassengerFormFields'
import { fieldMiddleWare } from '@/shared/services/middleware/feature-mapping/field.middleware'
import { getAvailableDiscountCodes, getAvailableLoyaltyPrograms } from '@/modules/prime-booking/components/flights/components/flight-search/utils'

const mockInputProps: Record<string, any> = {}

jest.mock('@/common/contexts/i18n-context', () => ({ useI18n: () => ({ getHomeLabel: (_: string, fallback: string) => fallback }) }))
jest.mock('@/shared/services/middleware/feature-mapping/field.middleware', () => ({ fieldMiddleWare: { isRequired: jest.fn(() => false) } }))
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({ ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</> }))
jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary3: 'red' } } }))
jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils', () => ({
  getFilteredPassengerTypes: jest.fn(() => [{ name: 'Adult' }]),
  getAvailableDiscountCodes: jest.fn(() => [{ code: 'DISC' }]),
  getAvailableLoyaltyPrograms: jest.fn(() => [{ code: 'SKY', name: 'Sky Miles' }]),
  getPassengerCount: jest.fn(() => 9),
  validatePassenger: jest.fn(() => undefined),
  validatePassengerCount: jest.fn(() => undefined),
}))
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: (props: any) => {
    const { label, value, onChange, disabled, testId, type } = props
    mockInputProps[testId] = props
    return (
    <label>
      {label}
      <input aria-label={label} data-testid={testId} value={value} disabled={disabled} onChange={(event) => onChange(type === 'counter' ? Number(event.target.value) : event.target.value)} />
    </label>
    )
  },
}))

describe('PassengerFormFields', () => {
  const onPassengerChange = jest.fn()
  const passenger = { guestType: 'Adult', count: 1, discountCode: '', loyaltyProgram: '', memberId: '' }
  const props = { passenger, searchPanelData: {}, flightSearch: { count: 1, guestType: 'Adult' }, additionalPassengers: [], onPassengerChange, disabled: false, featureUI_ID: 'feature' } as any

  beforeEach(() => {
    jest.clearAllMocks()
    Object.keys(mockInputProps).forEach((key) => delete mockInputProps[key])
    ;(fieldMiddleWare.isRequired as jest.Mock).mockReturnValue(false)
    ;(getAvailableDiscountCodes as jest.Mock).mockReturnValue([{ code: 'DISC' }, { code: 'DEAL' }])
    ;(getAvailableLoyaltyPrograms as jest.Mock).mockReturnValue([
      { code: 'SKY', name: 'Sky Miles' },
      { code: 'SK2', name: 'Sky Rewards' },
      { code: 'AIR', name: 'Air Club' },
    ])
  })

  it('renders fields and propagates changes using the main test-id suffix', () => {
    render(<PassengerFormFields {...props} />)
    expect(screen.getByTestId('passenger-guestType-main')).toHaveValue('Adult')
    fireEvent.change(screen.getByTestId('passenger-count-main'), { target: { value: '2' } })
    fireEvent.change(screen.getByTestId('passenger-discountCode-main'), { target: { value: 'DISC' } })
    expect(onPassengerChange).toHaveBeenCalledWith('count', 2)
    expect(onPassengerChange).toHaveBeenCalledWith('discountCode', 'DISC')
  })

  it('maps an entered loyalty program display name to its code and clears it', () => {
    render(<PassengerFormFields {...props} />)
    const loyalty = screen.getByTestId('passenger-loyaltyProgram-main')
    fireEvent.change(loyalty, { target: { value: 'Sky Miles' } })
    expect(onPassengerChange).toHaveBeenCalledWith('loyaltyProgram', 'SKY')

    fireEvent.change(loyalty, { target: { value: '' } })
    expect(onPassengerChange).toHaveBeenCalledWith('loyaltyProgram', '')
  })

  it('uses the additional passenger suffix and pluralizes passenger types', () => {
    render(<PassengerFormFields {...props} index={0} passenger={{ ...passenger, guestType: 'Child (CHD)', count: 2 }} />)
    expect(screen.getByTestId('passenger-guestType-1')).toHaveValue('Children (CHD)')
  })

  it('disables loyalty and member id fields for infant passengers', () => {
    render(<PassengerFormFields {...props} passenger={{ ...passenger, guestType: 'Infant', loyaltyProgram: 'SKY' }} />)
    expect(screen.getByTestId('passenger-loyaltyProgram-main')).toBeDisabled()
    expect(screen.getByTestId('passenger-memberId-main')).toBeDisabled()
  })

  it('propagates guest type and member ID changes', () => {
    render(<PassengerFormFields {...props} />)

    fireEvent.change(screen.getByTestId('passenger-guestType-main'), { target: { value: 'Child' } })
    fireEvent.change(screen.getByTestId('passenger-memberId-main'), { target: { value: '12345' } })

    expect(onPassengerChange).toHaveBeenCalledWith('guestType', 'Child')
    expect(onPassengerChange).toHaveBeenCalledWith('memberId', '12345')
  })

  it('pluralizes adult and unknown passenger names', () => {
    const { rerender } = render(
      <PassengerFormFields {...props} passenger={{ ...passenger, guestType: 'Adult (ADT)', count: 2 }} />,
    )
    expect(screen.getByTestId('passenger-guestType-main')).toHaveValue('Adults (ADT)')

    rerender(<PassengerFormFields {...props} passenger={{ ...passenger, guestType: 'Youth', count: 3 }} />)
    expect(screen.getByTestId('passenger-guestType-main')).toHaveValue('Youths')
  })

  it('filters discount codes case-insensitively and exposes invalid-code validation', () => {
    render(<PassengerFormFields {...props} passenger={{ ...passenger, discountCode: 'BAD' }} />)

    expect(mockInputProps['passenger-discountCode-main'].filterFunction('de'))
      .toEqual([{ code: 'DEAL' }])
    expect(mockInputProps['passenger-discountCode-main'].error[0].condition).toBe(true)
  })

  it('filters and sorts loyalty programs by exact and prefix matches', () => {
    render(<PassengerFormFields {...props} />)
    const filter = mockInputProps['passenger-loyaltyProgram-main'].filterFunction

    expect(filter('sky').map((item: any) => item.code)).toEqual(['SKY', 'SK2'])
    expect(filter('AIR')[0].code).toBe('AIR')
  })

  it('auto-selects the first loyalty match on Tab', () => {
    render(<PassengerFormFields {...props} />)
    const loyalty = screen.getByTestId('passenger-loyaltyProgram-main')
    fireEvent.change(loyalty, { target: { value: 'sky' } })

    fireEvent.keyDown(loyalty.closest('label')?.parentElement as Element, { key: 'Tab' })

    expect(onPassengerChange).toHaveBeenCalledWith('loyaltyProgram', 'SKY')
    expect(loyalty).toHaveValue('Sky Miles')
  })

  it('does not auto-select loyalty for non-Tab keys or an exact display value', () => {
    render(<PassengerFormFields {...props} passenger={{ ...passenger, loyaltyProgram: 'SKY' }} />)
    const loyalty = screen.getByTestId('passenger-loyaltyProgram-main')
    onPassengerChange.mockClear()

    fireEvent.keyDown(loyalty.closest('label')?.parentElement as Element, { key: 'Enter' })
    fireEvent.keyDown(loyalty.closest('label')?.parentElement as Element, { key: 'Tab' })

    expect(onPassengerChange).not.toHaveBeenCalled()
  })

  it('keeps raw unknown loyalty codes and marks them invalid', () => {
    render(<PassengerFormFields {...props} passenger={{ ...passenger, loyaltyProgram: 'UNKNOWN' }} />)

    expect(screen.getByTestId('passenger-loyaltyProgram-main')).toHaveValue('UNKNOWN')
    expect(mockInputProps['passenger-loyaltyProgram-main'].error[0].condition).toBe(true)
  })

  it('updates the loyalty display when the controlled passenger changes', () => {
    const { rerender } = render(<PassengerFormFields {...props} />)

    rerender(<PassengerFormFields {...props} passenger={{ ...passenger, loyaltyProgram: 'SKY' }} />)
    expect(screen.getByTestId('passenger-loyaltyProgram-main')).toHaveValue('Sky Miles')

    rerender(<PassengerFormFields {...props} passenger={{ ...passenger, loyaltyProgram: '' }} />)
    expect(screen.getByTestId('passenger-loyaltyProgram-main')).toHaveValue('')
  })

  it('applies middleware-required states to adults but suppresses them for infants', () => {
    ;(fieldMiddleWare.isRequired as jest.Mock).mockReturnValue(true)
    const { rerender } = render(<PassengerFormFields {...props} />)

    expect(mockInputProps['passenger-discountCode-main'].required).toBe(true)
    expect(mockInputProps['passenger-loyaltyProgram-main'].required).toBe(true)
    expect(mockInputProps['passenger-memberId-main'].required).toBe(true)

    rerender(<PassengerFormFields {...props} passenger={{ ...passenger, guestType: 'Infant' }} />)
    expect(mockInputProps['passenger-discountCode-main'].required).toBe(false)
    expect(mockInputProps['passenger-loyaltyProgram-main'].required).toBe(false)
    expect(mockInputProps['passenger-memberId-main'].required).toBe(false)
  })

  it('exposes paired loyalty and member ID validation conditions', () => {
    const { rerender } = render(
      <PassengerFormFields {...props} passenger={{ ...passenger, loyaltyProgram: 'SKY' }} />,
    )
    expect(mockInputProps['passenger-memberId-main'].error[0].condition).toBe(true)

    rerender(<PassengerFormFields {...props} passenger={{ ...passenger, memberId: '123' }} />)
    expect(mockInputProps['passenger-memberId-main'].error[1].condition).toBe(true)
  })
})