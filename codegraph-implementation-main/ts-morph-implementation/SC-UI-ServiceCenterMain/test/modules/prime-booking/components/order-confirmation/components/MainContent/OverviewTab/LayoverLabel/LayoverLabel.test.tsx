import React from 'react';
import { render, screen } from '@testing-library/react';
import { LayoverLabel } from '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/LayoverLabel/LayoverLabel';

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`} />,
  theme: {},
}));

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/LayoverLabel/LayoverLabel.css',
  () => ({
    layoverContainer: 'layoverContainer',
    layoverBadge: 'layoverBadge',
  }),
  { virtual: true }
);

describe('LayoverLabel', () => {
  it('renders layover display text', () => {
    render(<LayoverLabel layoverDisplay="1h 30m layover at JFK" />);
    expect(screen.getByText('1h 30m layover at JFK')).toBeInTheDocument();
  });

  it('renders timer icon', () => {
    render(<LayoverLabel layoverDisplay="2h layover" />);
    expect(screen.getByTestId('icon-timer')).toBeInTheDocument();
  });

  it('returns null when layoverDisplay is empty string', () => {
    const { container } = render(<LayoverLabel layoverDisplay="" />);
    expect(container.firstChild).toBeNull();
  });

  it('returns null when layoverDisplay is undefined', () => {
    const { container } = render(<LayoverLabel layoverDisplay={undefined as any} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders when layover has long descriptive text', () => {
    const display = '3h 45m layover at London Heathrow Airport';
    render(<LayoverLabel layoverDisplay={display} />);
    expect(screen.getByText(display)).toBeInTheDocument();
  });

  it('renders badge container when layover exists', () => {
    const { container } = render(<LayoverLabel layoverDisplay="1h layover" />);
    expect(container.firstChild).not.toBeNull();
  });
});
