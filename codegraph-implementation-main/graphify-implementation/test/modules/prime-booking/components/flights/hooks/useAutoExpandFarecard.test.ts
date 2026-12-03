import { renderHook } from '@testing-library/react';
import { useAutoExpandFarecard } from '@/modules/prime-booking/components/flights/hooks/useAutoExpandFarecard';

const mockGetCabinColumns = jest.fn();

jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getCabinColumns: (...args: any[]) => mockGetCabinColumns(...args),
}));

const mockSetExpandedRow = jest.fn();
const mockSetExpandedColumn = jest.fn();
const mockSetSelectionPerConnection = jest.fn();

describe('useAutoExpandFarecard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCabinColumns.mockReturnValue(['Economy', 'Business', 'First']);
  });

  const buildConnection = (selectedFlightId: any[], response: any[] = []) => ({
    origin: 'JFK',
    destination: 'LAX',
    selectedFlightId,
    response,
  });

  const invoke = (
    connections: any[],
    expandedRow: number | null = null,
    expandedColumn: number | null = null,
  ) =>
    renderHook(() =>
      useAutoExpandFarecard(
        connections as any,
        0,
        expandedRow,
        expandedColumn,
        mockSetExpandedRow,
        mockSetExpandedColumn,
        mockSetSelectionPerConnection,
      )
    );

  it('should clear expanded state when connection has no selectedFlightId', () => {
    invoke([buildConnection([])]);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(null);
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(null);
  });

  it('should clear expanded state even when previously expanded', () => {
    invoke([buildConnection([])], 1, 2);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(null);
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(null);
  });

  it('should do nothing when no connection at activeIndex', () => {
    invoke([]);

    expect(mockSetExpandedRow).not.toHaveBeenCalled();
    expect(mockSetExpandedColumn).not.toHaveBeenCalled();
  });

  it('should do nothing when selectedFlightId entry has no FlightIdSlected', () => {
    invoke([buildConnection([{}])]);

    expect(mockSetExpandedRow).not.toHaveBeenCalled();
  });

  it('should expand when matching SKU found in Economy cabin', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'Economy', flightSKUs: [{ SKUId: 'SKU123' }] }],
    };
    invoke([buildConnection([{ FlightIdSlected: 'SKU123' }], [mockFlight])]);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(0);
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(0); // 'Economy' at index 0
    expect(mockSetSelectionPerConnection).toHaveBeenCalled();
  });

  it('should expand with correct column for Business cabin', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'Business', flightSKUs: [{ SKUId: 'SKU_BIZ' }] }],
    };
    invoke([buildConnection([{ FlightIdSlected: 'SKU_BIZ' }], [mockFlight])]);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(0);
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(1); // 'Business' at index 1
  });

  it('should use the last entry in selectedFlightId array', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'Business', flightSKUs: [{ SKUId: 'SKU_LAST' }] }],
    };
    invoke([buildConnection(
      [{ FlightIdSlected: 'SKU_FIRST' }, { FlightIdSlected: 'SKU_LAST' }],
      [mockFlight]
    )]);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(0);
    expect(mockSetExpandedColumn).toHaveBeenCalledWith(1);
  });

  it('should not call row/column setters when SKU is not found in response', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'Economy', flightSKUs: [{ SKUId: 'OTHER_SKU' }] }],
    };
    invoke([buildConnection([{ FlightIdSlected: 'MISSING_SKU' }], [mockFlight])]);

    expect(mockSetExpandedRow).not.toHaveBeenCalled();
    expect(mockSetExpandedColumn).not.toHaveBeenCalled();
  });

  it('should not update row/column if already at correct expanded state', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'Economy', flightSKUs: [{ SKUId: 'SKU123' }] }],
    };
    // expandedRow=0, expandedColumn=0 already matches Economy index 0
    invoke([buildConnection([{ FlightIdSlected: 'SKU123' }], [mockFlight])], 0, 0);

    expect(mockSetExpandedRow).not.toHaveBeenCalled();
    expect(mockSetExpandedColumn).not.toHaveBeenCalled();
    expect(mockSetSelectionPerConnection).toHaveBeenCalled();
  });

  it('should set selectionPerConnection with correct shape', () => {
    const mockFlight = {
      cabins: [{ cabinClass: 'First', flightSKUs: [{ SKUId: 'SKU_F' }] }],
    };
    invoke([buildConnection([{ FlightIdSlected: 'SKU_F' }], [mockFlight])]);

    expect(mockSetSelectionPerConnection).toHaveBeenCalledWith(expect.any(Function));
    const updater = mockSetSelectionPerConnection.mock.calls[0][0];
    const result = updater({});
    expect(result[0]).toEqual({ skuId: 'SKU_F', row: 0, column: 2 }); // 'First' at index 2
  });

  it('should handle flight with multiple cabins and find correct one', () => {
    const mockFlight = {
      cabins: [
        { cabinClass: 'Economy', flightSKUs: [{ SKUId: 'ECO' }] },
        { cabinClass: 'Business', flightSKUs: [{ SKUId: 'BIZ' }] },
      ],
    };
    invoke([buildConnection([{ FlightIdSlected: 'BIZ' }], [mockFlight])]);

    expect(mockSetExpandedColumn).toHaveBeenCalledWith(1); // Business index
  });

  it('should handle multiple flights and find correct row index', () => {
    const flight0 = {
      cabins: [{ cabinClass: 'Economy', flightSKUs: [{ SKUId: 'ECO_0' }] }],
    };
    const flight1 = {
      cabins: [{ cabinClass: 'Economy', flightSKUs: [{ SKUId: 'ECO_1' }] }],
    };
    invoke([buildConnection([{ FlightIdSlected: 'ECO_1' }], [flight0, flight1])]);

    expect(mockSetExpandedRow).toHaveBeenCalledWith(1); // second flight
  });
});
