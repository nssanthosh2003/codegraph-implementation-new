import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import { OrderStatistics } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OrderStatistics';

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
}));

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection.css', () => ({
  orderStats: 'orderStats',
  statItem: 'statItem',
  statText: 'statText',
  orderStatsActions: 'orderStatsActions',
  modifyInArdButton: 'modifyInArdButton',
  cancelRefundButton: 'cancelRefundButton',
}));

const orderStats = {
  travelers: 1,
  bounds: 1,
  flights: 2,
  seats: 1,
  services: 3,
};

describe('OrderStatistics', () => {
  it.each(['refunded', ' REFUNDED ', 'ReFuNdEd'])(
    'hides manage-order actions when payment status is %s',
    (paymentStatus) => {
      render(
        <OrderStatistics
          isManageOrderFlow
          navbarTab="Overview"
          onTabChange={jest.fn()}
          orderId="ORDER123"
          orderStats={orderStats}
          paymentStatus={paymentStatus}
        />
      );

      expect(screen.queryByRole('link', { name: 'Modify in ARD Web' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Cancel and Refund' })).not.toBeInTheDocument();
    }
  );

  it('shows manage-order actions for a paid order', () => {
    render(
      <OrderStatistics
        isManageOrderFlow
        navbarTab="Overview"
        onTabChange={jest.fn()}
        orderId="ORDER123"
        orderStats={orderStats}
        paymentStatus="Paid"
      />
    );

    expect(screen.getByRole('link', { name: 'Modify in ARD Web' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel and Refund' })).toBeEnabled();
  });

  it('opens the refund tab from the cancel and refund action', () => {
    const onTabChange = jest.fn();
    render(
      <OrderStatistics
        isManageOrderFlow
        navbarTab="Overview"
        onTabChange={onTabChange}
        orderId="ORDER123"
        orderStats={orderStats}
        paymentStatus="Paid"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cancel and Refund' }));

    expect(onTabChange).toHaveBeenCalledWith('Refund');
  });

  it('does not render statistics or actions on the payment tab', () => {
    const { container } = render(
      <OrderStatistics
        isManageOrderFlow
        navbarTab="Payment"
        onTabChange={jest.fn()}
        orderId="ORDER123"
        orderStats={orderStats}
        paymentStatus="Paid"
      />
    );

    expect(container).toBeEmptyDOMElement();
  });
});