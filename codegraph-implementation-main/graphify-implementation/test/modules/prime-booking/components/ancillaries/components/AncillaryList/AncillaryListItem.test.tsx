import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { AncillaryListItem } from '@/modules/prime-booking/components/ancillaries/components/AncillaryList/AncillaryListItem'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { calculateUnitCapping } from '@/modules/prime-booking/components/ancillaries/utils/ancillaryCapping.utils'

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(() => ({
    serviceCatalogue: {
      serviceInventory: [
        {
          type: 'Meal',
          code: 'M1',
          passengerId: 'P1',
          flightId: 'F1',
          boundIndex: 0,
          quantity: 1,
        },
      ],
      serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
    },
  })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillaryCapping.utils', () => ({
  calculateUnitCapping: jest.fn(() => ({ isDisabled: false, upperLimit: 3, remainingUnits: 2 })),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillary.utils', () => ({
  degroupDisplayServices: jest.fn(() => [{ id: 'S1' }]),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillaryList.utils', () => ({
  resolveCascadeServicesToRemove: jest.fn(() => [{ id: 'CASCADE' }]),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/common/Counter/Counter', () => ({
  Counter: ({ value, onChange }: any) => (
    <div>
      <button onClick={() => onChange(value + 1)}>inc</button>
      <button onClick={() => onChange(0)}>zero</button>
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/common/PriceDisplay/PriceDisplay', () => ({
  __esModule: true,
  default: () => <span>Price</span>,
}))

describe('AncillaryListItem', () => {
  const dispatch = jest.fn()
  const mockUseAncillaryStore = useAncillaryStore as jest.Mock
  const mockCalculateUnitCapping = calculateUnitCapping as jest.Mock

  const buildOption = (overrides = {}) => ({
    serviceInventoryIndex: [0],
    serviceCapping: 1,
    quantity: 1,
    isSelected: false,
    hasConflict: false,
    name: 'hot meal',
    price: { total: 10 },
    ...overrides,
  })

  beforeEach(() => {
    jest.clearAllMocks()
    mockUseAncillaryStore.mockReturnValue({
      serviceCatalogue: {
        serviceInventory: [
          {
            type: 'Meal',
            code: 'M1',
            passengerId: 'P1',
            flightId: 'F1',
            boundIndex: 0,
            quantity: 1,
          },
        ],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
      },
    })
    mockCalculateUnitCapping.mockReturnValue({ isDisabled: false, upperLimit: 3, remainingUnits: 2 })
  })

  it('renders checkbox flow and dispatches add', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption() as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    fireEvent.click(screen.getByRole('checkbox'))
    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_SERVICES', payload: [{ id: 'S1' }] })
  })

  it('dispatches remove when checkbox is unchecked for selected service', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption({ isSelected: true }) as any}
        selectedServices={[{ id: 'S1', type: 'Meal' }] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement
    fireEvent.click(checkbox)
    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_SERVICES', payload: [{ id: 'S1' }] })
  })

  it('renders counter flow and handles quantity changes', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption({ serviceCapping: 2 }) as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    fireEvent.click(screen.getByText('inc'))
    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_SERVICES', payload: [{ id: 'S1' }] })

    fireEvent.click(screen.getByText('zero'))
    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_SERVICES', payload: [{ id: 'S1' }] })
  })

  it('disables checkbox when blocked by dependency', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption() as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={true}
      />,
    )

    expect(screen.getByRole('checkbox')).toBeDisabled()
  })

  it('prevents deselection when service is locked', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption({ isSelected: true }) as any}
        selectedServices={[{ id: 'S1', type: 'Meal' }] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
        isLocked={true}
      />,
    )

    const checkbox = screen.getByRole('checkbox')
    expect(checkbox).toBeDisabled()
    fireEvent.click(checkbox)
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('includes cascade removals for baggage deselection', () => {
    mockUseAncillaryStore.mockReturnValue({
      serviceCatalogue: {
        serviceInventory: [
          {
            type: 'Baggage',
            code: 'B1',
            passengerId: 'P1',
            flightId: 'F1',
            boundIndex: 0,
            quantity: 1,
          },
        ],
        serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
      },
    })

    render(
      <AncillaryListItem
        serviceOption={buildOption({ isSelected: true }) as any}
        selectedServices={[{ id: 'S1', type: 'Baggage' }] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    fireEvent.click(screen.getByRole('checkbox'))

    expect(dispatch).toHaveBeenCalledWith({
      type: 'REMOVE_SERVICES',
      payload: [{ id: 'S1' }, { id: 'CASCADE' }],
    })
  })

  it('does not dispatch counter updates when service is locked', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption({ serviceCapping: 3 }) as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
        isLocked={true}
      />,
    )

    fireEvent.click(screen.getByText('inc'))
    fireEvent.click(screen.getByText('zero'))
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('renders conflict warning when serviceOption hasConflict is true', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption({ hasConflict: true }) as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    expect(screen.getByText(/Service selections or quantities differs/i)).toBeInTheDocument()
  })

  it('renders meal ingredients button for meal type', () => {
    render(
      <AncillaryListItem
        serviceOption={buildOption() as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    expect(screen.getByText('See Ingredients')).toBeInTheDocument()
  })

  it('applies calculateUnitCapping disabled branch to checkbox state', () => {
    mockCalculateUnitCapping.mockReturnValueOnce({ isDisabled: true, upperLimit: 0, remainingUnits: 0 })

    render(
      <AncillaryListItem
        serviceOption={buildOption() as any}
        selectedServices={[] as any}
        dispatch={dispatch}
        isBlockedByDependency={false}
      />,
    )

    expect(screen.getByRole('checkbox')).toBeDisabled()
  })
})
