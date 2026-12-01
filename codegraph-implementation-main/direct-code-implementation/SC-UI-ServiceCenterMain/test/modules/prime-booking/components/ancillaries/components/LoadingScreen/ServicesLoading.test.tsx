import React from 'react';
import { render, screen } from '@testing-library/react';
import { ServicesLoading } from '@/modules/prime-booking/components/ancillaries/components/LoadingScreen/ServicesLoading';

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_key: string, fallback: string) => fallback }),
}));

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: ({ text }: { text: string }) => <div data-testid="loading-spinner">{text}</div>,
}));

describe('ServicesLoading Component', () => {
  it('renders without crashing', () => {
    render(<ServicesLoading />);
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('displays loading text', () => {
    render(<ServicesLoading />);
    expect(screen.getByText('Loading Services...')).toBeInTheDocument();
  });

  it('renders a wrapper container', () => {
    const { container } = render(<ServicesLoading />);
    expect(container.firstChild).toBeTruthy();
  });
});
