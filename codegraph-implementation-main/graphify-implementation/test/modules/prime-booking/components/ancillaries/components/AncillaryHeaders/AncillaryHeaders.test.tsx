import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AncillaryHeaders from '@/modules/prime-booking/components/ancillaries/components/AncillaryHeaders/AncillaryHeaders';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store');
jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      mutedText: '#666666',
      primary1: '#0066CC',
    },
  },
}));
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: ({ onChange, value, options, label }: any) => (
    <select
      data-testid={`input-${label || value}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options?.map((o: any) => (
        <option key={o.value} value={o.label}>{o.label}</option>
      ))}
    </select>
  ),
}));

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock('@/modules/prime-booking/components/ancillaries/components/common/PassengerCheckboxDropdown/PassengerDropdown', () => ({
  PassengerDropdown: ({ options, onChange }: any) => (
    <select
      data-testid="passenger-dropdown"
      onChange={(e) => {
        const selected = options.find((option: any) => option.value === e.target.value)
        onChange(selected ? [selected] : [])
      }}
    >
      {options.map((option: any) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}))

jest.mock('@/modules/prime-booking/components/ancillaries/components/common/BoundSegmentCheckboxDropdown/BoundSegmentDropdown', () => ({
  BoundSegmentDropdown: ({ options, onChange }: any) => (
    <select
      data-testid="segment-dropdown"
      onChange={(e) => {
        const selected = options.find((option: any) => option.label === e.target.value)
        onChange(selected ? [selected] : [])
      }}
    >
      {options.map((option: any) => (
        <option key={`${option.flightId}-${option.boundIndex}`} value={option.label}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}))

const mockUseAncillaryStore = useAncillaryStore as jest.MockedFunction<typeof useAncillaryStore>;

const buildStore = (overrides = {}) => ({
  serviceCatalogue: {
    serviceTypeLevelMap: { Meals: 'Segment', Baggage: 'Bound', Seats: 'Segment' },
    serviceTypeCategoryMap: { Meals: ['Hot Meals'], Baggage: ['Extra Baggage'], Seats: ['Seat'] },
    serviceAvailabilityMap: {
      0: { Meals: true, Baggage: true, Seats: true },
    },
    flightLabelDetailsMap: {
      Segment: [
        { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
        { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
      ],
      Bound: [
        { flightId: '*', boundIndex: 0, label: 'NYC-SFO' },
      ],
    },
  },
  passengers: [
    { id: 'P1', firstName: 'John', lastName: 'Doe', type: 'ADT' },
    { id: 'P2', firstName: 'Jane', lastName: 'Doe', type: 'ADT' },
  ],
  flightDetailsToLevelMap: {
    Segment: [
      { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
      { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
    ],
    Bound: [
      { flightId: '*', boundIndex: 0, label: 'NYC-SFO' },
    ],
  },
  ...overrides,
});

const buildProps = (overrides = {}) => ({
  filters: {
    serviceType: 'Meals',
    passengerId: 'P1',
    flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
    serviceCategory: 'Hot Meals',
  },
  dispatch: jest.fn(),
  serviceLevel: 'Segment',
  passengerOptions: [
    { label: 'John Doe', value: 'P1' },
    { label: 'Jane Doe', value: 'P2' },
  ],
  flightOptions: [
    { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
    { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
  ],
  serviceOptions: [
    { label: 'Meals', value: 'Meals' },
    { label: 'Baggage', value: 'Baggage' },
  ],
  ...overrides,
});

describe('AncillaryHeaders', () => {
  beforeEach(() => {
    mockUseAncillaryStore.mockReturnValue(buildStore() as any);
  });
  afterEach(() => jest.clearAllMocks());

  it('renders Service, Passenger and segment sections', () => {
    render(<AncillaryHeaders {...buildProps()} />);
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Passenger')).toBeInTheDocument();
  });

  it('renders promo code input (hidden)', () => {
    render(<AncillaryHeaders {...buildProps()} />);
    expect(screen.getByText('Apply Promo Code')).toBeInTheDocument();
  });

  it('dispatches service type and first category when service dropdown changes', () => {
    const dispatch = jest.fn();
    render(<AncillaryHeaders {...buildProps({ dispatch })} />);

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'Meals' } });

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: { serviceType: 'Meals', serviceCategory: 'Hot Meals' },
    });
  });

  it('selects all passengers when passenger checkbox is checked', () => {
    const dispatch = jest.fn();
    render(<AncillaryHeaders {...buildProps({ dispatch })} />);

    const passengerSelectAll = screen.getAllByRole('checkbox')[0];
    fireEvent.click(passengerSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        passengers: buildProps().passengerOptions,
      },
    });
  });

  it('keeps first passenger when passenger select all is unchecked', () => {
    const dispatch = jest.fn();
    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          filters: {
            ...buildProps().filters,
            passengers: buildStore().passengers,
          },
        })}
      />,
    );

    const passengerSelectAll = screen.getAllByRole('checkbox')[0];
    fireEvent.click(passengerSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        passengers: [buildProps().passengerOptions[0]],
      },
    });
  });

  it('dispatches selected passenger from passenger dropdown', () => {
    const dispatch = jest.fn();
    render(<AncillaryHeaders {...buildProps({ dispatch })} />);

    fireEvent.change(screen.getByTestId('passenger-dropdown'), {
      target: { value: 'P2' },
    });

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        passengers: [
          { label: 'Jane Doe', value: 'P2' },
        ],
      },
    });
  });

  it('dispatches selected segment from bound/segment dropdown', () => {
    const dispatch = jest.fn();
    render(<AncillaryHeaders {...buildProps({ dispatch })} />);

    fireEvent.change(screen.getByTestId('segment-dropdown'), {
      target: { value: 'LAX-SFO' },
    });

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        flightDetails: [{ flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' }],
      },
    });
  });

  it('selects only available segments when segment select all is checked', () => {
    const dispatch = jest.fn();
    const store = buildStore({
      serviceCatalogue: {
        ...buildStore().serviceCatalogue,
        serviceAvailabilityMap: {
          F1: { Meals: true, Baggage: true, Seats: true },
          F2: { Meals: false, Baggage: true, Seats: true },
        },
      },
      flightDetailsToLevelMap: {
        Segment: [
          { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
          { flightId: 'F2', boundIndex: 1, label: 'LAX-SFO' },
        ],
        Bound: [{ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }],
      },
    });

    mockUseAncillaryStore.mockReturnValue(store as any);

    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          flightOptions: store.flightDetailsToLevelMap.Segment,
          filters: {
            ...buildProps().filters,
            flightDetails: [],
          },
        })}
      />,
    );

    const segmentSelectAll = screen.getAllByRole('checkbox')[1];
    fireEvent.click(segmentSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        flightDetails: [{ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }],
      },
    });
  });

  it('selects all segments for Seats service type regardless of availability map', () => {
    const dispatch = jest.fn();
    const store = buildStore({
      serviceCatalogue: {
        ...buildStore().serviceCatalogue,
        serviceAvailabilityMap: {
          F1: { Seats: false },
          F2: { Seats: false },
        },
      },
    });
    mockUseAncillaryStore.mockReturnValue(store as any);

    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          filters: {
            ...buildProps().filters,
            serviceType: 'Seats',
            flightDetails: [],
          },
        })}
      />,
    );

    const segmentSelectAll = screen.getAllByRole('checkbox')[1];
    fireEvent.click(segmentSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        flightDetails: buildProps().flightOptions,
      },
    });
  });

  it('dispatches undefined category when selected service type has no category map', () => {
    const dispatch = jest.fn();
    const store = buildStore({
      serviceCatalogue: {
        ...buildStore().serviceCatalogue,
        serviceTypeCategoryMap: {
          Meals: ['Hot Meals'],
        },
      },
    });
    mockUseAncillaryStore.mockReturnValue(store as any);

    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          serviceOptions: [{ label: 'Unknown', value: 'Unknown' }],
          filters: {
            ...buildProps().filters,
            serviceType: 'Unknown',
          },
        })}
      />,
    );

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'Unknown' } });

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: { serviceType: 'Unknown', serviceCategory: undefined },
    });
  });

  it('de-duplicates repeated segment options before select-all dispatch', () => {
    const dispatch = jest.fn();
    const duplicateSegments = [
      { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
      { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
      { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
    ];
    const store = buildStore({
      flightDetailsToLevelMap: {
        Segment: duplicateSegments,
        Bound: [{ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }],
      },
      serviceCatalogue: {
        ...buildStore().serviceCatalogue,
        serviceAvailabilityMap: {
          F1: { Meals: true },
          F2: { Meals: true },
        },
      },
    });
    mockUseAncillaryStore.mockReturnValue(store as any);

    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          filters: {
            ...buildProps().filters,
            flightDetails: [],
          },
        })}
      />,
    );

    const segmentSelectAll = screen.getAllByRole('checkbox')[1];
    fireEvent.click(segmentSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        flightDetails: [
          { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
          { flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' },
        ],
      },
    });
  });

  it('falls back to flightOptions when flightDetailsToLevelMap for level is missing', () => {
    const dispatch = jest.fn();
    const store = buildStore({
      flightDetailsToLevelMap: {
        Bound: [{ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }],
      },
      serviceCatalogue: {
        ...buildStore().serviceCatalogue,
        serviceAvailabilityMap: {
          F1: { Meals: true },
          F2: { Meals: true },
        },
      },
    });
    mockUseAncillaryStore.mockReturnValue(store as any);

    render(
      <AncillaryHeaders
        {...buildProps({
          dispatch,
          serviceLevel: 'Segment',
          filters: {
            ...buildProps().filters,
            flightDetails: [],
          },
        })}
      />,
    );

    const segmentSelectAll = screen.getAllByRole('checkbox')[1];
    fireEvent.click(segmentSelectAll);

    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: {
        flightDetails: buildProps().flightOptions,
      },
    });
  });

});
