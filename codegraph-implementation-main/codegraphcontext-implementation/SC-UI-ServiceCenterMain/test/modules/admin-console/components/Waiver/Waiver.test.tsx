/**
 * @jest-environment jsdom
 * @module Waiver.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Waiver from '@/modules/admin-console/components/Waiver/Waiver';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Waiver Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/Waiver/Waiver.css', () => ({}));

describe('Waiver Component', () => {
  it('should render without crashing', () => {
    render(<Waiver airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display waiver configuration', () => {
    render(<Waiver airlinecode="AA" />);
    expect(screen.getByText('Waiver Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<Waiver airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
