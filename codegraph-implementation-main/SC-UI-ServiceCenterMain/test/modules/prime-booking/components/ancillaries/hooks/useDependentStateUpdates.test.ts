import { renderHook } from '@testing-library/react'
import { useDependentStateUpdates } from '@/modules/prime-booking/components/ancillaries/hooks/useDependentStateUpdates'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillaryHeaders.utils', () => ({
  checkServiceAvailabilityForTheFlight: jest.fn(),
}))

import { checkServiceAvailabilityForTheFlight } from '@/modules/prime-booking/components/ancillaries/utils/ancillaryHeaders.utils'

const mockUseAncillaryStore = useAncillaryStore as jest.MockedFunction<typeof useAncillaryStore>
const mockCheckAvailability = checkServiceAvailabilityForTheFlight as jest.MockedFunction<typeof checkServiceAvailabilityForTheFlight>

describe('useDependentStateUpdates', () => {
  const storeState = {
    inEditMode: false,
    serviceCatalogue: {
      serviceTypeLevelMap: {
        Meals: 'Segment',
        Seats: 'Segment',
        Baggage: 'Bound',
      },
      serviceAvailabilityMap: {},
    },
    flightDetailsToLevelMap: {
      Segment: [
        { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
        { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
      ],
      Bound: [{ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }],
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockUseAncillaryStore.mockReturnValue(storeState as any)
    mockCheckAvailability.mockImplementation((_serviceType, _level, flight) =>
      flight.flightId === 'F1' || flight.flightId === '*',
    )
  })

  it('dispatches filtered flight details for non-seat service types', () => {
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: 'Meals',
        dispatch,
      }),
    )

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_SERVICE_LEVEL',
      payload: {
        serviceLevel: 'Segment',
        filters: {
          flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
        },
      },
    })
  })

  it('dispatches all flight details for Seats', () => {
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: 'Seats',
        dispatch,
      }),
    )

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_SERVICE_LEVEL',
      payload: {
        serviceLevel: 'Segment',
        filters: {
          flightDetails: storeState.flightDetailsToLevelMap.Segment,
        },
      },
    })
  })

  it('does not dispatch when disabled', () => {
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: 'Meals',
        dispatch,
        enabled: false,
      }),
    )

    expect(dispatch).not.toHaveBeenCalled()
  })

  it('skips when service type is empty', () => {
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: '',
        dispatch,
      }),
    )

    expect(dispatch).not.toHaveBeenCalled()
  })

  it('skips when the service level is missing', () => {
    mockUseAncillaryStore.mockReturnValue({
      ...storeState,
      serviceCatalogue: {
        ...storeState.serviceCatalogue,
        serviceTypeLevelMap: {},
      },
    } as any)
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: 'Meals',
        dispatch,
      }),
    )

    expect(dispatch).not.toHaveBeenCalled()
  })

  it('dispatches only service level on the first skipInitialRun pass', () => {
    const dispatch = jest.fn()

    renderHook(() =>
      useDependentStateUpdates({
        serviceType: 'Meals',
        dispatch,
        skipInitialRun: true,
      }),
    )

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_SERVICE_LEVEL',
      payload: { serviceLevel: 'Segment', filters: {} },
    })
    expect(dispatch).toHaveBeenCalledTimes(1)
  })

  it('dispatches full updates after the user changes away from the initial service type', () => {
    const dispatch = jest.fn()
    const { rerender } = renderHook(
      ({ serviceType }) =>
        useDependentStateUpdates({
          serviceType,
          dispatch,
          skipInitialRun: true,
        }),
      {
        initialProps: { serviceType: 'Meals' },
      },
    )

    rerender({ serviceType: 'Baggage' })

    expect(dispatch).toHaveBeenLastCalledWith({
      type: 'UPDATE_SERVICE_LEVEL',
      payload: {
        serviceLevel: 'Bound',
        filters: {
          flightDetails: [{ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }],
        },
      },
    })
  })
})