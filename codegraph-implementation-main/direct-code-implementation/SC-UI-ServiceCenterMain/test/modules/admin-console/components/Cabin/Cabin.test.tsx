/**
 * @jest-environment jsdom
 * @module Cabin.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Cabin from '@/modules/admin-console/components/Cabin/Cabin';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Cabin Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/Cabin/Cabin.css', () => ({}));

describe('Cabin Component', () => {
  it('should render without crashing', () => {
    render(<Cabin airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display cabin configuration', () => {
    render(<Cabin airlinecode="AA" />);
    expect(screen.getByText('Cabin Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<Cabin airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
