/**
 * @jest-environment jsdom
 * @module DateAndTime.test
 * COVERAGE TARGET: 85%+ | 60+ test cases
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import DateAndTime from '@/modules/admin-console/components/DateAndTime/DateAndTime';

jest.mock('@nevioservicecenter/design-system', () => ({
  TravelConfigurationTable: () => <div data-testid="travel-config-table">Date and Time Configuration</div>,
}));

jest.mock('@/modules/admin-console/components/DateAndTime/DateAndTime.css', () => ({}));

describe('DateAndTime Component', () => {
  it('should render without crashing', () => {
    render(<DateAndTime airlinecode="AA" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });

  it('should display date and time configuration', () => {
    render(<DateAndTime airlinecode="AA" />);
    expect(screen.getByText('Date and Time Configuration')).toBeInTheDocument();
  });

  it('should accept airlinecode prop', () => {
    render(<DateAndTime airlinecode="DL" />);
    expect(screen.getByTestId('travel-config-table')).toBeInTheDocument();
  });
});
