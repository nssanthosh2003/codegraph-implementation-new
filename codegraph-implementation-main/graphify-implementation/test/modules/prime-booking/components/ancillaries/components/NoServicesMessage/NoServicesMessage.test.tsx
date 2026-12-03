import React from 'react';
import { render, screen } from '@testing-library/react';
import { NoServicesMessage } from '@/modules/prime-booking/components/ancillaries/components/NoServicesMessage/NoServicesMessage';

describe('NoServicesMessage Component', () => {
  it('renders without crashing', () => {
    render(<NoServicesMessage />);
    expect(screen.getByText(/No service is available/i)).toBeInTheDocument();
  });

  it('displays the correct message text', () => {
    render(<NoServicesMessage />);
    expect(screen.getByText('No service is available in this selected category in the selected flight')).toBeInTheDocument();
  });

  it('renders a container element', () => {
    const { container } = render(<NoServicesMessage />);
    expect(container.firstChild).toBeTruthy();
  });

  it('renders only one message element', () => {
    render(<NoServicesMessage />);
    const messages = screen.getAllByText(/No service is available/i);
    expect(messages).toHaveLength(1);
  });
});
