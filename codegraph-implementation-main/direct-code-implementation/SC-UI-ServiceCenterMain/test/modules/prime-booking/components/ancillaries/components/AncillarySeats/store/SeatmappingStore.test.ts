import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore'

describe('SeatmappingStore', () => {
  beforeEach(() => {
    UseSeatMappingStore.getState().resetSeatMappingStore()
    UseSeatMappingStore.setState({ error: null, loading: false, selectedFlightLeg: 0 })
  })

  it('sets seat map data with raw and wrapped payloads', () => {
    UseSeatMappingStore.getState().setSeatMapData({ seatmaps: [] } as any)
    expect(UseSeatMappingStore.getState().SeatMappingData).toEqual({ data: { seatmaps: [] } })

    UseSeatMappingStore.getState().setSeatMapData({ data: { seatmaps: [{ id: 1 }] } } as any)
    expect(UseSeatMappingStore.getState().SeatMappingData).toEqual({ data: { seatmaps: [{ id: 1 }] } })
  })

  it('sets error when seat map payload is invalid', () => {
    UseSeatMappingStore.getState().setSeatMapData(null as any)

    expect(UseSeatMappingStore.getState().error).toBe('Seat map data missing')
    expect(UseSeatMappingStore.getState().loading).toBe(false)
  })

  it('adds and replaces selected seat per passenger per flight', () => {
    UseSeatMappingStore.getState().setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1A' }] }],
    } as any)

    UseSeatMappingStore.getState().setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '2A' }] }],
    } as any)

    const seat = UseSeatMappingStore.getState().getSelectedSeatByPassenger('P1', 'F1')
    expect(seat?.seatData?.[0]?.seatnumber).toBe('2A')
  })

  it('removes selected seat by passenger and by flight', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1A' }] }] } as any)
    store.setSelectedSeat({ selectedPassenger: 'P2', SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '1B' }] }] } as any)

    store.removeSelectedSeat('P1', 'F1')
    expect(store.getSelectedSeatByPassenger('P1', 'F1')).toBeNull()

    store.removeSelectedSeatByFlight('F1')
    expect(store.getSelectedSeatByPassenger('P2', 'F1')).toBeNull()
  })

  it('keeps other flight selections when removing one selected seat', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [
        { FlightId: 'F1', seatData: [{ seatnumber: '1A' }] },
        { FlightId: 'F2', seatData: [{ seatnumber: '2A' }] },
      ],
    } as any)

    store.removeSelectedSeat('P1', 'F1')

    expect(store.getSelectedSeatByPassenger('P1', 'F1')).toBeNull()
    expect(store.getSelectedSeatByPassenger('P1', 'F2')?.seatData?.[0]?.seatnumber).toBe('2A')
  })

  it('returns early when removing a selected seat for a passenger without selections', () => {
    const store = UseSeatMappingStore.getState()

    store.removeSelectedSeat('UNKNOWN', 'F1')

    expect(store.SelectedSeats).toEqual({})
  })

  it('preserves other flights when removing by flight', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [
        { FlightId: 'F1', seatData: [{ seatnumber: '1A' }] },
        { FlightId: 'F2', seatData: [{ seatnumber: '2B' }] },
      ],
    } as any)

    store.removeSelectedSeatByFlight('F1')

    expect(store.getSelectedSeatByPassenger('P1', 'F1')).toBeNull()
    expect(store.getSelectedSeatByPassenger('P1', 'F2')).toBeTruthy()
  })

  it('removes selected seat data by bundle id', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [
        {
          FlightId: 'F1',
          seatData: [
            { seatnumber: '1A', bundleId: 'B1' },
            { seatnumber: '1B', bundleId: 'B2' },
          ],
        },
      ],
    } as any)

    store.removeSelectedSeatByBundleId('B1')
    const seatsByFlight = store.getSelectedSeatsByFlight('F1')
    expect(seatsByFlight.P1.seatNumber).toBe('1B')
  })

  it('removes the passenger entirely when bundle deletion empties all seat data', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [
        {
          FlightId: 'F1',
          seatData: [{ seatnumber: '1A', bundleId: 'B1' }],
        },
      ],
    } as any)

    store.removeSelectedSeatByBundleId('B1')

    expect(store.getSelectedSeatByPassenger('P1', 'F1')).toBeNull()
  })

  it('tracks and clears updated selected seats', () => {
    const store = UseSeatMappingStore.getState()
    store.setUpdatedSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F2', seatData: [{ seatnumber: '4C' }] }] } as any)

    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat.P1.SelectionDetails).toHaveLength(1)

    store.removeUpdatedSelectedSeat('P1', 'F2')
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat.P1).toBeUndefined()

    store.setUpdatedSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F2', seatData: [{ seatnumber: '4C' }] }] } as any)
    store.clearUpdatedSelectedSeats()
    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat).toEqual({})
  })

  it('appends updated selections for a second flight on the same passenger', () => {
    const store = UseSeatMappingStore.getState()
    store.setUpdatedSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '3A' }] }] } as any)
    store.setUpdatedSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F2', seatData: [{ seatnumber: '4A' }] }] } as any)

    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat.P1.SelectionDetails).toHaveLength(2)
  })

  it('returns early when removing an updated seat for a passenger without selections', () => {
    const store = UseSeatMappingStore.getState()

    store.removeUpdatedSelectedSeat('UNKNOWN', 'F1')

    expect(store.UpdatedSelectedSeat).toEqual({})
  })

  it('keeps remaining updated seat selections for a passenger', () => {
    const store = UseSeatMappingStore.getState()
    store.setUpdatedSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [
        { FlightId: 'F1', seatData: [{ seatnumber: '3A' }] },
        { FlightId: 'F2', seatData: [{ seatnumber: '4A' }] },
      ],
    } as any)

    store.removeUpdatedSelectedSeat('P1', 'F1')

    expect(UseSeatMappingStore.getState().UpdatedSelectedSeat.P1.SelectionDetails).toEqual([
      expect.objectContaining({ FlightId: 'F2' }),
    ])
  })

  it('returns selected seats by flight map with bundle ids', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({ selectedPassenger: 'P1', SelectionDetails: [{ FlightId: 'F1', seatData: [{ seatnumber: '9A', bundleId: 'B9' }] }] } as any)

    const result = store.getSelectedSeatsByFlight('F1')
    expect(result.P1).toEqual({ seatNumber: '9A', passengerId: 'P1', bundleId: 'B9' })
  })

  it('ignores seat entries without a seat number when building the flight map', () => {
    const store = UseSeatMappingStore.getState()
    store.setSelectedSeat({
      selectedPassenger: 'P1',
      SelectionDetails: [{ FlightId: 'F1', seatData: [{ bundleId: 'B9' }] }],
    } as any)

    expect(store.getSelectedSeatsByFlight('F1')).toEqual({})
  })

  it('updates loading, error, and selected flight segment', () => {
    const store = UseSeatMappingStore.getState()
    store.setLoading(true)
    expect(UseSeatMappingStore.getState().loading).toBe(true)

    store.setError('err')
    expect(UseSeatMappingStore.getState().error).toBe('err')
    expect(UseSeatMappingStore.getState().loading).toBe(false)

    store.setSelectedFlightSegment(2)
    expect(UseSeatMappingStore.getState().selectedFlightLeg).toBe(2)
  })
})
