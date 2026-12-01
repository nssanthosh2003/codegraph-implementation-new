import { renderHook } from '@testing-library/react';
import { useSeatsLeftPanelData } from '@/modules/prime-booking/components/ancillaries/hooks/useSeatsLeftPanelData';

const mockGetSelectedSeatsByFlight = jest.fn();
const mockSeatMappingData = { data: { seatmaps: [], services: {} } };

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore',
  () => ({
    UseSeatMappingStore: jest.fn(),
  })
);

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel',
  () => ({
    buildSeatsLeftPanelModel: jest.fn(),
  })
);

import { UseSeatMappingStore } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore';
import { buildSeatsLeftPanelModel } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/buildSeatsLeftPanelModel';
import { Flightsegments } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/segmentTab.types';
import { Passenger } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model';

const mockUseSeatMappingStore = UseSeatMappingStore as jest.MockedFunction<typeof UseSeatMappingStore>;
const mockBuildSeatsLeftPanelModel = buildSeatsLeftPanelModel as jest.MockedFunction<typeof buildSeatsLeftPanelModel>;


const mockFlightDetail: Flightsegments = {
  flightId: 'flight-001',
  origin: 'JFK',
  destination: 'LAX',
  label: 'JFK → LAX',
  operatingAirlineCode: 'AA',
  operatingAirline: 'American Airlines',
};

const mockPassengers: Passenger[] = [
  { id: 'pax-1', title: 'Mr', firstName: 'John', lastName: 'Doe', type: 'ADT', typeIndex: 1 },
  { id: 'pax-2', title: 'Ms', firstName: 'Jane', lastName: 'Smith', type: 'ADT', typeIndex: 2 },
];

const mockSelectedSeats = {
  'pax-1': { seatNumber: '12A', passengerId: 'pax-1' },
  'pax-2': { seatNumber: '12B', passengerId: 'pax-2' },
};

const mockBuiltModel = {
  routeLabel: 'JFK → LAX',
  flightId: 'flight-001',
  seatsWithBundlesCount: 0,
  totalSelectedSeatsCount: 2,
  passengers: [],
};

const buildStoreState = (overrides: Partial<ReturnType<typeof UseSeatMappingStore>> = {}) => ({
  SeatMappingData: mockSeatMappingData,
  SelectedSeats: {},
  getSelectedSeatsByFlight: mockGetSelectedSeatsByFlight,
  ...overrides,
} as any);

describe('useSeatsLeftPanelData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSeatMappingStore.mockReturnValue(buildStoreState());
    mockGetSelectedSeatsByFlight.mockReturnValue(mockSelectedSeats);
    mockBuildSeatsLeftPanelModel.mockReturnValue(mockBuiltModel);
  });


  describe('returns undefined when', () => {
    it('flightDetails is undefined', () => {
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: undefined as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toBeUndefined();
    });

    it('flightDetails has no flightId', () => {
      const noIdFlight = { ...mockFlightDetail, flightId: '' };
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: noIdFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toBeUndefined();
    });

    it('flightId is the wildcard "*"', () => {
      const wildcardFlight = { ...mockFlightDetail, flightId: '*' };
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: wildcardFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toBeUndefined();
    });

    it('getSelectedSeatsByFlight returns an empty object', () => {
      mockGetSelectedSeatsByFlight.mockReturnValue({});
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toBeUndefined();
    });

    it('does NOT call buildSeatsLeftPanelModel when flightId is missing', () => {
      const noIdFlight = { ...mockFlightDetail, flightId: '' };
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: noIdFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).not.toHaveBeenCalled();
    });

    it('does NOT call buildSeatsLeftPanelModel when selected seats are empty', () => {
      mockGetSelectedSeatsByFlight.mockReturnValue({});
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).not.toHaveBeenCalled();
    });
  });


  describe('happy path', () => {
    it('returns the result of buildSeatsLeftPanelModel', () => {
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toEqual(mockBuiltModel);
    });

    it('calls getSelectedSeatsByFlight with the correct flightId', () => {
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockGetSelectedSeatsByFlight).toHaveBeenCalledWith('flight-001');
    });

    it('calls buildSeatsLeftPanelModel with correct arguments', () => {
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith({
        routeLabel: 'JFK → LAX',
        flightId: 'flight-001',
        selectedSeatsByPassenger: mockSelectedSeats,
        passengers: mockPassengers,
        seatMapData: mockSeatMappingData.data,
      });
    });

    it('uses empty string as routeLabel when flightDetails.label is falsy', () => {
      const noLabelFlight = { ...mockFlightDetail, label: '' };
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: noLabelFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ routeLabel: '' })
      );
    });

    it('passes passengers array to buildSeatsLeftPanelModel', () => {
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ passengers: mockPassengers })
      );
    });

    it('passes seatMapData from SeatMappingData.data', () => {
      const customSeatMap = { data: { seatmaps: [{ id: 'sm1' }] } };
      mockUseSeatMappingStore.mockReturnValue(
        buildStoreState({ SeatMappingData: customSeatMap as any })
      );
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ seatMapData: customSeatMap.data })
      );
    });

    it('passes undefined seatMapData when SeatMappingData is null', () => {
      mockUseSeatMappingStore.mockReturnValue(
        buildStoreState({ SeatMappingData: null as any })
      );
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ seatMapData: undefined })
      );
    });
  });

  describe('memoization', () => {
    it('does not recompute when inputs are unchanged on rerender', () => {
      const { rerender } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      rerender();
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledTimes(1);
    });

    it('recomputes when flightDetails changes', () => {
      let flight = mockFlightDetail as any;
      const { rerender } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: flight,
          passengers: mockPassengers,
        })
      );

      flight = { ...mockFlightDetail, flightId: 'flight-002', label: 'LAX → ORD' };
      mockGetSelectedSeatsByFlight.mockReturnValue({
        'pax-1': { seatNumber: '5C', passengerId: 'pax-1' },
      });
      rerender();

      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledTimes(2);
    });

    it('recomputes when passengers array changes', () => {
      let pax = mockPassengers;
      const { rerender } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: pax,
        })
      );

      pax = [
        ...mockPassengers,
        { id: 'pax-3', title: 'Dr', firstName: 'Bob', lastName: 'Brown', type: 'ADT', typeIndex: 3 },
      ];
      rerender();

      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledTimes(2);
    });

    it('recomputes when SeatMappingData changes', () => {
      const { rerender } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );

      mockUseSeatMappingStore.mockReturnValue(
        buildStoreState({ SeatMappingData: { data: { seatmaps: [{}] } } as any })
      );
      rerender();

      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledTimes(2);
    });

    it('recomputes when SelectedSeats changes', () => {
      const { rerender } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );

      mockUseSeatMappingStore.mockReturnValue(
        buildStoreState({ SelectedSeats: { 'pax-1': {} } as any })
      );
      rerender();

      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledTimes(2);
    });
  });

  describe('edge cases', () => {
    it('handles single-passenger selected seats', () => {
      mockGetSelectedSeatsByFlight.mockReturnValue({
        'pax-1': { seatNumber: '3F', passengerId: 'pax-1' },
      });
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toEqual(mockBuiltModel);
    });

    it('handles empty passengers array', () => {
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: [],
        })
      );
      expect(result.current).toEqual(mockBuiltModel);
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ passengers: [] })
      );
    });

    it('handles flightDetails with only flightId set', () => {
      const minimalFlight = { flightId: 'flight-001' } as Flightsegments;
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: minimalFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(mockBuildSeatsLeftPanelModel).toHaveBeenCalledWith(
        expect.objectContaining({ routeLabel: '', flightId: 'flight-001' })
      );
    });

    it('returns whatever buildSeatsLeftPanelModel returns (null)', () => {
      mockBuildSeatsLeftPanelModel.mockReturnValue(null as any);
      const { result } = renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: mockFlightDetail as any,
          passengers: mockPassengers,
        })
      );
      expect(result.current).toBeNull();
    });

    it('flightId consisting only of whitespace is treated as truthy and not caught by early-exit guard', () => {
      const whitespaceFlight = { ...mockFlightDetail, flightId: '   ' };
      renderHook(() =>
        useSeatsLeftPanelData({
          flightDetails: whitespaceFlight as any,
          passengers: mockPassengers,
        })
      );
      expect(mockGetSelectedSeatsByFlight).toHaveBeenCalledWith('   ');
    });
  });
});
