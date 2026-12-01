import { renderHook } from '@testing-library/react'
import { useManageOrderServiceSync } from '@/modules/prime-booking/components/ancillaries/manage-order/useManageOrderServiceSync'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { useGlobalStore } from '@/common/store/store/globalStore'

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    setState: jest.fn(),
  },
}))

describe('useManageOrderServiceSync', () => {
  const dispatch = jest.fn()
  const setInEditMode = jest.fn()

  const baseProps = {
    renderImmediately: true,
    inEditMode: true,
    ancillaryInitialState: { filters: { serviceType: 'Meals' } },
    state: {
      filters: {
        serviceType: 'Meals',
        passengers: [{ id: 'P1' }],
        flightDetails: [{ flightId: 'F1', boundIndex: 0 }],
      },
      selectedServices: [{ id: 'LOCAL', passengerId: 'P9', flightId: 'F9', type: 'Meals' }],
    },
    dispatch,
    setInEditMode,
    serviceCatalogue: {
      serviceTypeLevelMap: {
        Meals: 'Segment',
        Baggage: 'Bound',
      },
    },
    storedServices: [
      { id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
      { id: 'S2', passengerId: 'P1', flightId: '*', boundIndex: 0, type: 'Baggage' },
    ],
    pendingAdditionServices: [
      { id: 'PEND1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
    ],
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useAncillaryStore.getState as jest.Mock).mockReturnValue({
      ancillaryInitialState: {
        filters: {
          serviceType: 'Meals',
          passengers: [{ id: 'P1' }],
          flightDetails: [{ flightId: 'F1', boundIndex: 0 }],
        },
      },
    })
  })

  it('syncs filters from the latest ancillary store state while editing', () => {
    renderHook(() => useManageOrderServiceSync(baseProps as any))

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        serviceType: 'Meals',
        passengers: [{ id: 'P1' }],
        flightDetails: [{ flightId: 'F1', boundIndex: 0 }],
      },
    })
  })

  it('clears edit mode when the selected service type changes away from the edit context', () => {
    const { rerender } = renderHook((props) => useManageOrderServiceSync(props as any), {
      initialProps: baseProps,
    })

    rerender({
      ...baseProps,
      state: {
        ...baseProps.state,
        filters: {
          ...baseProps.state.filters,
          serviceType: 'Baggage',
          flightDetails: [{ flightId: '*', boundIndex: 0 }],
        },
      },
    })

    expect(setInEditMode).toHaveBeenCalledWith(false)
    expect(useGlobalStore.setState).toHaveBeenCalledWith({ UpdateSeatFlightId: null })
  })

  it('sets selected services from matching stored and pending services while preserving local non-store selections', () => {
    renderHook(() => useManageOrderServiceSync(baseProps as any))

    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_SELECTED_SERVICES',
      payload: [
        { id: 'LOCAL', passengerId: 'P9', flightId: 'F9', type: 'Meals' },
        { id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
        { id: 'PEND1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
      ],
    })
  })

  it('does nothing when renderImmediately is false', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        renderImmediately: false,
      } as any),
    )

    expect(dispatch).not.toHaveBeenCalled()
    expect(setInEditMode).not.toHaveBeenCalled()
  })

  it('does not sync filters when not in edit mode', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        inEditMode: false,
      } as any),
    )

    expect(dispatch).toHaveBeenCalledTimes(1)
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'UPDATE_FILTERS' }))
  })

  it('does not clear edit mode when the filter service type is empty', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        state: {
          ...baseProps.state,
          filters: {
            ...baseProps.state.filters,
            serviceType: '',
          },
        },
      } as any),
    )

    expect(setInEditMode).not.toHaveBeenCalled()
    expect(useGlobalStore.setState).not.toHaveBeenCalled()
  })

  it('does not set selected services when required filters are incomplete', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        state: {
          ...baseProps.state,
          filters: {
            serviceType: 'Meals',
            passengers: [],
            flightDetails: [{ flightId: 'F1', boundIndex: 0 }],
          },
        },
      } as any),
    )

    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'SET_SELECTED_SERVICES' }))
  })

  it('matches bound-level services when the service type is mapped to Bound', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        state: {
          ...baseProps.state,
          filters: {
            serviceType: 'Baggage',
            passengers: [{ id: 'P1' }],
            flightDetails: [{ flightId: 'IGNORED', boundIndex: 0 }],
          },
          selectedServices: [],
        },
        storedServices: [
          { id: 'S2', passengerId: 'P1', flightId: '*', boundIndex: 0, type: 'Baggage' },
        ],
        pendingAdditionServices: [
          { id: 'P2', passengerId: 'P1', flightId: '*', boundIndex: 0, type: 'Baggage' },
        ],
      } as any),
    )

    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_SELECTED_SERVICES',
      payload: [
        { id: 'S2', passengerId: 'P1', flightId: '*', boundIndex: 0, type: 'Baggage' },
        { id: 'P2', passengerId: 'P1', flightId: '*', boundIndex: 0, type: 'Baggage' },
      ],
    })
  })

  it('removes previously pending services when they disappear from the pending list', () => {
    const { rerender } = renderHook((props) => useManageOrderServiceSync(props as any), {
      initialProps: {
        ...baseProps,
        state: {
          ...baseProps.state,
          selectedServices: [
            { id: 'PEND1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
            { id: 'LOCAL', passengerId: 'P9', flightId: 'F9', type: 'Meals' },
          ],
        },
      },
    })

    rerender({
      ...baseProps,
      state: {
        ...baseProps.state,
        selectedServices: [
          { id: 'PEND1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
          { id: 'LOCAL', passengerId: 'P9', flightId: 'F9', type: 'Meals' },
        ],
      },
      pendingAdditionServices: [],
    })

    expect(dispatch).toHaveBeenLastCalledWith({
      type: 'SET_SELECTED_SERVICES',
      payload: [
        { id: 'LOCAL', passengerId: 'P9', flightId: 'F9', type: 'Meals' },
        { id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
      ],
    })
  })

  it('dedupes matching services by composite key', () => {
    renderHook(() =>
      useManageOrderServiceSync({
        ...baseProps,
        storedServices: [
          { id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
        ],
        pendingAdditionServices: [
          { id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' },
        ],
        state: {
          ...baseProps.state,
          selectedServices: [],
        },
      } as any),
    )

    expect(dispatch).toHaveBeenLastCalledWith({
      type: 'SET_SELECTED_SERVICES',
      payload: [{ id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0, type: 'Meals' }],
    })
  })
})