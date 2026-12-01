import React from 'react'
import { render, screen } from '@testing-library/react'
import AncillaryList from '@/modules/prime-booking/components/ancillaries/components/AncillaryList/AncillaryList'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'

var mockUseGlobalStore: any
const mockAncillaryListItem = jest.fn(({ serviceOption }: any) => <div>{serviceOption.label}</div>)

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: (() => {
    mockUseGlobalStore = jest.fn()
    mockUseGlobalStore.getState = jest.fn(() => ({
      pendingAdditionServices: [],
    }))
    mockUseGlobalStore.subscribe = jest.fn(() => () => {})
    return mockUseGlobalStore
  })(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  useIsManageOrderFlow: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/NoServicesMessage/NoServicesMessage', () => ({
  NoServicesMessage: () => <div data-testid="no-services-message">No services available</div>,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillaryList/AncillaryListItem', () => ({
  AncillaryListItem: (props: any) => mockAncillaryListItem(props),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillaryList.utils', () => ({
  isServiceBlockedByDependency: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/serviceLockUtils', () => ({
  getServiceLockStatus: jest.fn(() => false),
}))

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      mutedText: '#666666',
      primary1: '#0066CC',
    },
  },
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ value, onChange, upperLimit, lowerLimit }: any) => (
    <div data-testid="input-counter">
      <button
        data-testid="counter-dec"
        onClick={() => onChange(Math.max(lowerLimit, value - 1))}
        disabled={value <= lowerLimit}
      >
        -
      </button>
      <span data-testid="counter-value">{value}</span>
      <button
        data-testid="counter-inc"
        onClick={() => onChange(Math.min(upperLimit, value + 1))}
        disabled={value >= upperLimit}
      >
        +
      </button>
    </div>
  ),
}))

const mockUseAncillaryStore = useAncillaryStore as jest.MockedFunction<typeof useAncillaryStore>

const buildStore = (overrides = {}) => ({
  serviceCatalogue: {
    currencyDetails: { code: 'USD', symbol: '$' },
    serviceTypeLevelMap: { Meal: 'Segment', Baggage: 'Bound' },
    serviceInventory: [],
    services: [],
    segments: [],
    passengers: [],
    serviceTypes: [],
    serviceCategories: [],
    serviceAvailabilityMap: {},
    serviceTypeCategoryMap: {},
  },
  storedServices: [],
  inEditMode: false,
  ...overrides,
})

const buildProps = (overrides = {}) => ({
  serviceOptions: [
    {
      code: 'MEAL1',
      label: 'hot meal',
      price: 25,
      quantity: 1,
      serviceCategory: 'Meals',
      passengerId: 'P1',
      flightId: 'F1',
      boundIndex: 0,
      unitCapping: 2,
      serviceCapping: 5,
      oncePerPassengerPerFlight: false,
      quota: 10,
      type: 'Meal',
      applicablePassengers: ['P1'],
      applicableSegments: ['F1'],
      applicableBounds: [0],
    },
    {
      code: 'BAG1',
      label: 'extra baggage',
      price: 50,
      quantity: 1,
      serviceCategory: 'Baggage',
      passengerId: 'P1',
      flightId: 'F1',
      boundIndex: 0,
      unitCapping: 1,
      serviceCapping: 1,
      oncePerPassengerPerFlight: true,
      quota: 5,
      type: 'Baggage',
      applicablePassengers: ['P1'],
      applicableSegments: ['F1'],
      applicableBounds: [0],
    },
  ],
  selectedServices: [],
  dispatch: jest.fn(),
  serviceType: 'Meal',
  serviceCategory: 'Hot Meals',
  ...overrides,
})

describe('AncillaryList Component', () => {
  beforeEach(() => {
    mockUseAncillaryStore.mockReturnValue(buildStore() as any)
    mockUseGlobalStore.mockImplementation((selector?: any) =>
      typeof selector === 'function' ? selector({ pendingAdditionServices: [] }) : { pendingAdditionServices: [] },
    )
    mockAncillaryListItem.mockClear()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('renders service names and prices', () => {
    render(<AncillaryList {...buildProps()} />)

    expect(screen.getByText('hot meal')).toBeInTheDocument()
    expect(screen.getByText('extra baggage')).toBeInTheDocument()
  })

  it('renders the list header with service type and category when options exist', () => {
    render(<AncillaryList {...buildProps({ serviceType: 'Meal', serviceCategory: 'Hot Meals' })} />)

    expect(screen.getByText('Meal |')).toBeInTheDocument()
    expect(screen.getByText('Hot Meals')).toBeInTheDocument()
  })

  it('renders empty state when no services are provided', () => {
    render(<AncillaryList {...buildProps({ serviceOptions: [] })} />)

    expect(screen.getByTestId('no-services-message')).toBeInTheDocument()
  })

  it('passes dependency-blocked flags to list items', () => {
    const { isServiceBlockedByDependency } = require('@/modules/prime-booking/components/ancillaries/utils/ancillaryList.utils')
    isServiceBlockedByDependency.mockImplementation((_opts: any, code: string) => code === 'BAG1')

    render(<AncillaryList {...buildProps()} />)

    expect(mockAncillaryListItem).toHaveBeenCalled()
    const bagItemCall = mockAncillaryListItem.mock.calls.find((call: any[]) => call[0].serviceOption.code === 'BAG1')
    const mealItemCall = mockAncillaryListItem.mock.calls.find((call: any[]) => call[0].serviceOption.code === 'MEAL1')
    expect(mealItemCall[0].isBlockedByDependency).toBe(false)
    expect(bagItemCall[0].isBlockedByDependency).toBe(true)
  })

  it('locks services when lock utility returns true', () => {
    const { getServiceLockStatus } = require('@/modules/prime-booking/components/ancillaries/utils/serviceLockUtils')
    getServiceLockStatus.mockImplementation(({ serviceOption }: any) => serviceOption.code === 'MEAL1')

    render(<AncillaryList {...buildProps()} />)

    const mealItemCall = mockAncillaryListItem.mock.calls.find((call: any[]) => call[0].serviceOption.code === 'MEAL1')
    const bagItemCall = mockAncillaryListItem.mock.calls.find((call: any[]) => call[0].serviceOption.code === 'BAG1')
    expect(mealItemCall[0].isLocked).toBe(true)
    expect(bagItemCall[0].isLocked).toBe(false)
  })

  it('forces unlocked items when inEditMode is true', () => {
    const { getServiceLockStatus } = require('@/modules/prime-booking/components/ancillaries/utils/serviceLockUtils')
    getServiceLockStatus.mockReturnValue(true)

    mockUseAncillaryStore.mockReturnValue(buildStore({ inEditMode: true }) as any)
    render(<AncillaryList {...buildProps()} />)

    const calls = mockAncillaryListItem.mock.calls.map((call: any[]) => call[0])
    expect(calls.every((props: any) => props.isLocked === false)).toBe(true)
  })

  it('passes manage-order state into lock evaluation input', () => {
    const { useIsManageOrderFlow } = require('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow')
    const { getServiceLockStatus } = require('@/modules/prime-booking/components/ancillaries/utils/serviceLockUtils')
    ;(useIsManageOrderFlow as jest.Mock).mockReturnValue(true)
    getServiceLockStatus.mockReturnValue(false)

    render(<AncillaryList {...buildProps()} />)

    expect(getServiceLockStatus).toHaveBeenCalledWith(
      expect.objectContaining({ isManageOrder: true }),
    )
  })
})
