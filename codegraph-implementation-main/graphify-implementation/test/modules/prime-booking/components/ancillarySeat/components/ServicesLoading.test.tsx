import React from 'react';
import { render, screen } from '@testing-library/react';
import { ServicesLoading } from '@/modules/prime-booking/components/ancillaries/components/LoadingScreen/ServicesLoading';

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn(() => ({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  })),
}));

jest.mock('@/common/components/ui/loading-spinner', () => ({
  LoadingSpinner: ({ text }: { text: string }) => (
    <div data-testid="loading-spinner">{text}</div>
  ),
}));

describe('ServicesLoading', () => {
  it('renders LoadingSpinner with correct text', () => {
    render(<ServicesLoading />);
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Loading Services...')).toBeInTheDocument();
  });

  it('calls getHomeLabel with correct parameters', () => {
    const mockGetHomeLabel = jest.fn((_key: string, fallback: string) => fallback);
    jest.requireMock('@/common/contexts/i18n-context').useI18n.mockReturnValue({
      getHomeLabel: mockGetHomeLabel,
    });
    render(<ServicesLoading />);
    expect(mockGetHomeLabel).toHaveBeenCalledWith('loading_services', 'Loading Services...');
  });
});
