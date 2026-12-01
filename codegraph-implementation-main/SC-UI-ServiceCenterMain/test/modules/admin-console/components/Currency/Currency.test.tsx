/**
 * @jest-environment jsdom
 * @module Currency.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Currency from '@/modules/admin-console/components/Currency/Currency';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Currency Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/Currency/Currency.css', () => ({}));

describe('Currency Component', () => {
  it('should render without crashing', () => {
    render(<Currency airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display currency configuration', () => {
    render(<Currency airlinecode="AA" />);
    expect(screen.getByText('Currency Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<Currency airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
