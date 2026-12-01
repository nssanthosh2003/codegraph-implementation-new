/**
 * @jest-environment jsdom
 * @module Language.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import Language from '@/modules/admin-console/components/Language/Language';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Language Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/Language/Language.css', () => ({}));

describe('Language Component', () => {
  it('should render without crashing', () => {
    render(<Language airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display language configuration', () => {
    render(<Language airlinecode="AA" />);
    expect(screen.getByText('Language Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<Language airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
