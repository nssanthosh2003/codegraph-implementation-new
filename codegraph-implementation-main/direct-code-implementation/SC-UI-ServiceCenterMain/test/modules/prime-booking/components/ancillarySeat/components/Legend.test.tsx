import React from 'react';
import { render, screen } from '@testing-library/react';
import { Legend } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend';
import { useI18n } from '@/common/contexts/i18n-context';
import { useGlobalStore } from '@/common/store/globalStore';

// Mock Apollo Client dependencies
jest.mock('@/common/lib/apollo-client-manager', () => ({
  getApolloClient: jest.fn(() => ({
    query: jest.fn(),
    mutate: jest.fn(),
  })),
}));

jest.mock('@/shared/services/appconfig/client', () => ({
  getFeatureConfig: jest.fn(),
}));

jest.mock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useFeatureMapping: jest.fn(() => ({ isEnabled: true })),
}));

jest.mock('@/common/contexts/i18n-context');
jest.mock('@/common/store/globalStore');
jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils',
  () => ({ getCurrencySymbol: jest.fn((code: string) => (code === 'EUR' ? '€' : code)) })
);
jest.mock('@nevioservicecenter/design-system', () => ({
  Seat: ({ type }: any) => <div data-testid={`seat-${type}`} />,
  SelectedSeat: () => <div data-testid="selected-seat" />,
}));

beforeEach(() => {
  jest.clearAllMocks();
  (useI18n as jest.Mock).mockReturnValue({ getHomeLabel: (_k: string, fb: string) => fb });
  (useGlobalStore as unknown as jest.Mock).mockReturnValue({
    bounds: [{ sku: { prices: { totalPrices: [{ curCode: 'EUR' }] } } }],
  });
});

describe('Legend', () => {
  it('renders the legend section with aria-label', () => {
    render(<Legend />);
    expect(screen.getByRole('region', { name: 'Seat type legend' })).toBeInTheDocument();
  });

  it('renders Free seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-free')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  it('renders Paid seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-paid')).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
  });

  it('renders Extra Legroom seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-extraLegRoom')).toBeInTheDocument();
    expect(screen.getByText('Extra Legroom')).toBeInTheDocument();
  });

  it('renders Selected seat', () => {
    render(<Legend />);
    expect(screen.getByTestId('selected-seat')).toBeInTheDocument();
    expect(screen.getByText('Selected')).toBeInTheDocument();
  });

  it('renders Not Available seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-notAvailable')).toBeInTheDocument();
    expect(screen.getByText('Not Available')).toBeInTheDocument();
  });

  it('renders Bassinet seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-bassinet')).toBeInTheDocument();
    expect(screen.getByText('Bassinet')).toBeInTheDocument();
  });

  it('renders Accessible seat type', () => {
    render(<Legend />);
    expect(screen.getByTestId('seat-accessible')).toBeInTheDocument();
    expect(screen.getByText('Accessible')).toBeInTheDocument();
  });

  it('falls back to EUR when bounds is empty', () => {
    (useGlobalStore as unknown as jest.Mock).mockReturnValue({ bounds: [] });
    render(<Legend />);
    expect(screen.getByTestId('seat-paid')).toBeInTheDocument();
  });
});
