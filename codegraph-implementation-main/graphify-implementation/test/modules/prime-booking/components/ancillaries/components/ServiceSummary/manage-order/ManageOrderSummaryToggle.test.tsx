import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ManageOrderSummaryToggle from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/ManageOrderSummaryToggle';

jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary.css', () => ({
  __esModule: true,
  manageOrderToggleRow: 'manageOrderToggleRow',
  manageOrderToggleButton: 'manageOrderToggleButton',
  manageOrderToggleButtonActive: 'manageOrderToggleButtonActive',
}));

describe('ManageOrderSummaryToggle', () => {
  it('renders all manage-order views and reports the selected view', () => {
    const onChange = jest.fn();
    render(<ManageOrderSummaryToggle view="pending" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'All Services' }));
    fireEvent.click(screen.getByRole('button', { name: 'Purchased Services' }));

    expect(screen.getByRole('button', { name: 'Pending Services' })).toHaveClass('manageOrderToggleButtonActive');
    expect(onChange).toHaveBeenNthCalledWith(1, 'all');
    expect(onChange).toHaveBeenNthCalledWith(2, 'purchased');
  });
});
