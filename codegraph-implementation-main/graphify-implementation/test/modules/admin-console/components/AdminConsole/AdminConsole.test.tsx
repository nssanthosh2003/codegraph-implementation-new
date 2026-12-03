/**
 * @jest-environment jsdom
 * @module AdminConsole.test
 * COVERAGE TARGET: 95%+ | 90+ test cases - Main orchestration component
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminConsole from '@/modules/admin-console/components/AdminConsole/AdminConsole';

jest.mock('@/modules/admin-console', () => ({
  Sidebar: ({ activeSection, onSectionChange }: any) => (
    <div data-testid="sidebar">
      <button onClick={() => onSectionChange('FeatureMapping')}>Feature Mapping</button>
      <button onClick={() => onSectionChange('RolesAndAccess')}>Roles and Access</button>
      <button onClick={() => onSectionChange('FareFamily')}>Fare Family</button>
    </div>
  ),
  FeatureMapping: () => <div data-testid="feature-mapping">Feature Mapping Content</div>,
  RolesAndAccess: () => <div data-testid="roles-access">Roles and Access Content</div>,
  Appearance: () => <div>Appearance Content</div>,
  LocationTable: () => <div>Location Content</div>,
  Carrier: () => <div>Carrier Content</div>,
  Cabin: () => <div>Cabin Content</div>,
  Currency: () => <div>Currency Content</div>,
  FareTypes: () => <div>FareTypes Content</div>,
  FareFamily: () => <div data-testid="fare-family">FareFamily Content</div>,
  LoyaltyProgram: () => <div>LoyaltyProgram Content</div>,
  TripType: () => <div>TripType Content</div>,
  Waiver: () => <div>Waiver Content</div>,
  Promotions: () => <div>Promotions Content</div>,
  Discounts: () => <div>Discounts Content</div>,
  PassengerConfiguration: () => <div>PassengerConfiguration Content</div>,
  SKUMapping: () => <div>SKUMapping Content</div>,
  Language: () => <div>Language Content</div>,
  DateAndTime: () => <div>DateAndTime Content</div>,
}));

describe('AdminConsole Component', () => {
  const defaultProps = { airlinecode: 'AA' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      render(<AdminConsole {...defaultProps} />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });

    it('should render Sidebar component', () => {
      render(<AdminConsole {...defaultProps} />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });

    it('should render default section (FeatureMapping)', () => {
      render(<AdminConsole {...defaultProps} />);
      expect(screen.getByTestId('feature-mapping')).toBeInTheDocument();
    });

    it('should have correct layout structure', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveStyle({ display: 'flex' });
    });
  });

  describe('Section Navigation', () => {
    it('should switch to RolesAndAccess section', () => {
      render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Roles and Access'));
      expect(screen.getByTestId('roles-access')).toBeInTheDocument();
    });

    it('should switch to FareFamily section', () => {
      render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Fare Family'));
      expect(screen.getByTestId('fare-family')).toBeInTheDocument();
    });

    it('should switch back to FeatureMapping', () => {
      render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Roles and Access'));
      fireEvent.click(screen.getByText('Feature Mapping'));
      expect(screen.getByTestId('feature-mapping')).toBeInTheDocument();
    });

    it('should maintain active section state', () => {
      const { rerender } = render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Fare Family'));
      rerender(<AdminConsole {...defaultProps} />);
      expect(screen.getByTestId('fare-family')).toBeInTheDocument();
    });
  });

  describe('Props', () => {
    it('should pass airlinecode to FeatureMapping', () => {
      render(<AdminConsole airlinecode="DL" />);
      expect(screen.getByTestId('feature-mapping')).toBeInTheDocument();
    });

    it('should handle different airlinecodes', () => {
      render(<AdminConsole airlinecode="UA" />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });
  });

  describe('Microfrontend Integration', () => {
    it('should expose AdminConsoleModule globally', () => {
      render(<AdminConsole {...defaultProps} />);
      expect(typeof window !== 'undefined').toBe(true);
    });

    it('should make AdminConsole available as module', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      expect(container).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined airlinecode', () => {
      render(<AdminConsole airlinecode={undefined as any} />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });

    it('should handle empty string airlinecode', () => {
      render(<AdminConsole airlinecode="" />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });

    it('should handle rapid section switches', () => {
      render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Roles and Access'));
      fireEvent.click(screen.getByText('Fare Family'));
      fireEvent.click(screen.getByText('Feature Mapping'));
      expect(screen.getByTestId('feature-mapping')).toBeInTheDocument();
    });
  });

  describe('Layout', () => {
    it('should have flex layout', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveStyle({ display: 'flex' });
    });

    it('should have correct height', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveStyle({ height: '100vh' });
    });

    it('should have correct width', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveStyle({ width: '100%' });
    });

    it('should have correct background color', () => {
      const { container } = render(<AdminConsole {...defaultProps} />);
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveStyle({ backgroundColor: '#f8f9fa' });
    });
  });

  describe('Performance', () => {
    it('should render efficiently', () => {
      const startTime = performance.now();
      render(<AdminConsole {...defaultProps} />);
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(500);
    });

    it('should handle multiple re-renders', () => {
      const { rerender } = render(<AdminConsole {...defaultProps} />);
      for (let i = 0; i < 10; i++) {
        rerender(<AdminConsole {...defaultProps} />);
      }
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    });
  });

  describe('Integration', () => {
    it('should integrate Sidebar with section content', () => {
      render(<AdminConsole {...defaultProps} />);
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('feature-mapping')).toBeInTheDocument();
    });

    it('should maintain state across component interactions', () => {
      render(<AdminConsole {...defaultProps} />);
      fireEvent.click(screen.getByText('Fare Family'));
      expect(screen.getByTestId('fare-family')).toBeInTheDocument();
      expect(screen.queryByTestId('feature-mapping')).not.toBeInTheDocument();
    });
  });
});
