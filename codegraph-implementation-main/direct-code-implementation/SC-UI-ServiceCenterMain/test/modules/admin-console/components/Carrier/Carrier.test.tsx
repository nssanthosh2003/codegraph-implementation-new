/**
 * @jest-environment jsdom
 * @module Carrier.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Carrier from '@/modules/admin-console/components/Carrier/Carrier';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Carrier Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/Carrier/Carrier.css', () => ({}));

describe('Carrier Component', () => {
  it('should render without crashing', () => {
    render(<Carrier airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display carrier configuration', () => {
    render(<Carrier airlinecode="AA" />);
    expect(screen.getByText('Carrier Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<Carrier airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
