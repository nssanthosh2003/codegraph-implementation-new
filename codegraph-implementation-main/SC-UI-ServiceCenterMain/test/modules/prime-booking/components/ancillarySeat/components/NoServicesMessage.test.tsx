import React from 'react';
import { render, screen } from '@testing-library/react';
import { NoServicesMessage } from '@/modules/prime-booking/components/ancillaries/components/NoServicesMessage/NoServicesMessage';

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/NoServicesMessage/NoServicesMessage.css',
  () => ({ container: 'container', message: 'message', mainText: 'mainText' }),
  { virtual: true }
);

describe('NoServicesMessage', () => {
  it('renders the no-service message text', () => {
    render(<NoServicesMessage />);
    expect(
      screen.getByText(
        'No service is available in this selected category in the selected flight'
      )
    ).toBeInTheDocument();
  });

  it('renders a single root element', () => {
    const { container } = render(<NoServicesMessage />);
    expect(container.firstChild).not.toBeNull();
  });
});
