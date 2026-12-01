import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ManageOrderArdScreen from '@/modules/prime-booking/components/ancillaries/manage-order/ManageOrderArdScreen';

const mockWrapper = jest.fn(({ children }) => <>{children}</>);
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Icon: () => null,
}));
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({ ComponentVisibilityWrapper: (props: any) => mockWrapper(props) }));
jest.mock('@/modules/prime-booking/components/ancillaries/Ancillary.css', () => ({
  __esModule: true,
  pssContainer: 'pssContainer',
  pssHeading: 'pssHeading',
  pssDescription: 'pssDescription',
  pssButton: 'pssButton',
}));

describe('ManageOrderArdScreen', () => {
  it('renders the ARD action and opens an order-specific URL', () => {
    const open = jest.spyOn(window, 'open').mockImplementation(() => null);
    render(<ManageOrderArdScreen orderId="ORD-1" featureUIID="manage-order" isManageOrderFlow />);

    fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(open).toHaveBeenCalledWith(expect.stringContaining('REC_LOC=ORD-1'), '_blank', 'noopener,noreferrer');
    expect(mockWrapper).toHaveBeenCalledWith(expect.objectContaining({ featureUI_ID: 'manage-order' }));
    open.mockRestore();
  });
});
