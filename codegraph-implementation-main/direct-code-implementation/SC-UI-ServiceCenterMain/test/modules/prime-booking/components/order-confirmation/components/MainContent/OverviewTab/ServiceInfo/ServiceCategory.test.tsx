import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ServiceCategory } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceCategory';
import type { ServiceData } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/serviceInfoUtils';

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
  theme: {},
}));

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/ServiceInfo/ServiceInfo.css',
  () => ({
    categorySection: 'categorySection',
    categoryHeader: 'categoryHeader',
    categoryTitle: 'categoryTitle',
    categoryContent: 'categoryContent',
    serviceItemsWrapper: 'serviceItemsWrapper',
    serviceItem: 'serviceItem',
    serviceInfo: 'serviceInfo',
    serviceDetails: 'serviceDetails',
    serviceDescription: 'serviceDescription',
    serviceStatusIncluded: 'serviceStatusIncluded',
    serviceStatusConfirmed: 'serviceStatusConfirmed',
    unpaidService: 'unpaidService',
    changeLink: 'changeLink',
    addLink: 'addLink',
  }),
  { virtual: true }
);

const defaultProps = {
  title: 'Baggage',
  iconVariant: 'luggage1',
  services: [] as ServiceData[],
  addActionLabel: 'Add Baggage',
  currencyCode: 'EUR',
  locale: 'en',
};

const makeService = (overrides: Partial<ServiceData> = {}): ServiceData => ({
  serviceName: 'Extra Baggage 23kg',
  count: 1,
  status: 'Confirmed',
  statusCode: 'KK',
  price: 50,
  ...overrides,
});

describe('ServiceCategory', () => {
  describe('rendering', () => {
    it('renders category title', () => {
      render(<ServiceCategory {...defaultProps} />);
      expect(screen.getByText('Baggage')).toBeInTheDocument();
    });

    it('renders add action label', () => {
      render(<ServiceCategory {...defaultProps} />);
      expect(screen.getByText('Add Baggage')).toBeInTheDocument();
    });

    it('renders "Add Meals" for meals category', () => {
      render(<ServiceCategory {...defaultProps} title="Meals" addActionLabel="Add Meals" />);
      expect(screen.getByText('Add Meals')).toBeInTheDocument();
    });
  });

  describe('empty services', () => {
    it('does not render any service items when services is empty', () => {
      render(<ServiceCategory {...defaultProps} />);
      expect(screen.queryByRole('link', { name: /Change in ARD/ })).not.toBeInTheDocument();
    });

    it('still renders the add link for empty services', () => {
      render(<ServiceCategory {...defaultProps} />);
      expect(screen.getByText('Add Baggage')).toBeInTheDocument();
    });

    it('calls onAddClick when the add link is clicked', () => {
      const onAddClick = jest.fn();
      render(<ServiceCategory {...defaultProps} onAddClick={onAddClick} />);

      fireEvent.click(screen.getByText('Add Baggage'));

      expect(onAddClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('with services', () => {
    it('renders service name', () => {
      const services = [makeService()];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/Extra Baggage 23kg/)).toBeInTheDocument();
    });

    it('renders service count', () => {
      const services = [makeService({ count: 2, serviceName: 'Baggage 23kg' })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/2x Baggage 23kg/)).toBeInTheDocument();
    });

    it('renders icon for service', () => {
      const services = [makeService()];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByTestId('icon-luggage1')).toBeInTheDocument();
    });

    it('renders multiple services', () => {
      const services = [
        makeService({ serviceName: 'Baggage 23kg' }),
        makeService({ serviceName: 'Baggage 32kg' }),
      ];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/Baggage 23kg/)).toBeInTheDocument();
      expect(screen.getByText(/Baggage 32kg/)).toBeInTheDocument();
    });

    it('does not render legacy change link for non-included service', () => {
      const services = [makeService({ price: 50, status: 'Confirmed', statusCode: 'KK' })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.queryByText(/Change in ARD/)).not.toBeInTheDocument();
    });

    it('does not render legacy change link for included service rows', () => {
      const services = [makeService({ price: 0 })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.queryByText(/Change in ARD/)).not.toBeInTheDocument();
    });

    it('renders "Included in Fare" status for zero-price service', () => {
      const services = [makeService({ price: 0 })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/Included in Fare/)).toBeInTheDocument();
    });

    it('renders confirmed status text for confirmed service', () => {
      const services = [makeService({ statusCode: 'KK', status: 'Confirmed', price: 50 })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/• Confirmed/)).toBeInTheDocument();
    });

    it('renders pending status for unconfirmed service', () => {
      const services = [makeService({ status: 'Pending', price: 100 })];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/• Pending/)).toBeInTheDocument();
    });

    it('renders service name from name property as fallback', () => {
      const services = [{ name: 'Meal Chicken', count: 1, status: 'Confirmed', price: 30, statusCode: 'KK' } as ServiceData];
      render(<ServiceCategory {...defaultProps} services={services} />);
      expect(screen.getByText(/Meal Chicken/)).toBeInTheDocument();
    });
  });

  describe('icon variants', () => {
    it('renders food icon for meals category', () => {
      const services = [makeService()];
      render(<ServiceCategory {...defaultProps} iconVariant="food" services={services} />);
      expect(screen.getByTestId('icon-food')).toBeInTheDocument();
    });

    it('renders extras icon for travel extras category', () => {
      const services = [makeService()];
      render(<ServiceCategory {...defaultProps} iconVariant="extras" services={services} />);
      expect(screen.getByTestId('icon-extras')).toBeInTheDocument();
    });
  });
});
