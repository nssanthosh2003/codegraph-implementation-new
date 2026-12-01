import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FlightResultFilter } from '@/modules/prime-booking/components/flights/components/FlightResultFilter/FlightResultFilter';

// Mock dependencies
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, variant, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} data-variant={variant} {...props}>
      {children}
    </button>
  ),
  Accordion: ({ children, title, isOpen, onToggle, ...props }: any) => (
    <div data-testid="accordion" data-is-open={isOpen} {...props}>
      <button onClick={onToggle} data-testid="accordion-toggle">
        {title}
      </button>
      {isOpen && <div data-testid="accordion-content">{children}</div>}
    </div>
  ),
  Slider: ({ value, onChange, min, max, step, label, ...props }: any) => (
    <div data-testid="slider" {...props}>
      <label>{label}</label>
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        data-testid="slider-input"
      />
      <span data-testid="slider-value">{value}</span>
    </div>
  ),
  Checkbox: ({ checked, onChange, label, value, ...props }: any) => (
    <label data-testid="checkbox" {...props}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked, value)}
      />
      {label}
    </label>
  ),
  RangeSlider: ({ values, onChange, min, max, label, ...props }: any) => (
    <div data-testid="range-slider" {...props}>
      <label>{label}</label>
      <input
        data-testid="range-min"
        type="range"
        value={values[0]}
        onChange={(e) => onChange([Number(e.target.value), values[1]])}
        min={min}
        max={max}
      />
      <input
        data-testid="range-max"
        type="range"
        value={values[1]}
        onChange={(e) => onChange([values[0], Number(e.target.value)])}
        min={min}
        max={max}
      />
    </div>
  )
}));

jest.mock('@/modules/prime-booking/components/flights/utils/filter-utils', () => ({
  getAvailableAirlines: jest.fn(),
  getPriceRange: jest.fn(),
  getAvailableAircraft: jest.fn(),
  getDurationRange: jest.fn(),
  getTimeRanges: jest.fn()
}));

describe('FlightResultFilter Component', () => {
  const mockFlights = [
    {
      id: 'flight1',
      airline: 'American Airlines',
      airlineCode: 'AA',
      price: 456.78,
      duration: 360, // 6 hours
      stops: 0,
      departureTime: '10:00',
      arrivalTime: '16:00',
      aircraft: 'Boeing 737'
    },
    {
      id: 'flight2',
      airline: 'Delta Air Lines',
      airlineCode: 'DL',
      price: 523.45,
      duration: 380,
      stops: 1,
      departureTime: '14:00',
      arrivalTime: '21:30',
      aircraft: 'Airbus A320'
    },
    {
      id: 'flight3',
      airline: 'United Airlines',
      airlineCode: 'UA',
      price: 399.99,
      duration: 340,
      stops: 2,
      departureTime: '08:00',
      arrivalTime: '16:45',
      aircraft: 'Boeing 757'
    }
  ];

  const mockConnections = [
    {
      origin: 'JFK',
      destination: 'LAX',
      response: [],
      filters: {},
      selectedFlightId: []
    }
  ];

  const defaultProps = {
    flights: mockFlights,
    connections: mockConnections,
    activeConnectionIndex: 0,
    flightUpdate: 0,
    onConnectionChange: jest.fn(),
    onFilterChange: jest.fn(),
    onFiltersChange: jest.fn(),
    currentFilters: {},
    isLoading: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    const filterUtils = require('@/modules/prime-booking/components/flights/utils/filter-utils');
    filterUtils.getAvailableAirlines.mockReturnValue([
      { code: 'AA', name: 'American Airlines', count: 1 },
      { code: 'DL', name: 'Delta Air Lines', count: 1 },
      { code: 'UA', name: 'United Airlines', count: 1 }
    ]);
    filterUtils.getPriceRange.mockReturnValue({ min: 399.99, max: 523.45 });
    filterUtils.getDurationRange.mockReturnValue({ min: 340, max: 380 });
    filterUtils.getAvailableAircraft.mockReturnValue(['Boeing 737', 'Airbus A320', 'Boeing 757']);
    filterUtils.getTimeRanges.mockReturnValue({
      departure: { earliest: '08:00', latest: '14:00' },
      arrival: { earliest: '16:00', latest: '21:30' }
    });
  });

  describe('Basic Rendering', () => {
    it('should render filter component correctly', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Filter Results/i)).toBeInTheDocument();
      expect(screen.getByText(/Price Range/i)).toBeInTheDocument();
      expect(screen.getByText(/Airlines/i)).toBeInTheDocument();
      expect(screen.getByText(/Stops/i)).toBeInTheDocument();
    });

    it('should show active filter count', () => {
      const propsWithFilters = {
        ...defaultProps,
        currentFilters: {
          priceRange: { min: 400, max: 500 },
          airlines: ['AA', 'DL']
        }
      };
      
      render(<FlightResultFilter {...propsWithFilters} />);
      
      expect(screen.getByText(/2 active filters/i)).toBeInTheDocument();
    });

    it('should display clear all filters button when filters exist', () => {
      const propsWithFilters = {
        ...defaultProps,
        currentFilters: {
          airlines: ['AA']
        }
      };
      
      render(<FlightResultFilter {...propsWithFilters} />);
      
      expect(screen.getByText(/Clear All/i)).toBeInTheDocument();
    });
  });

  describe('Price Range Filter', () => {
    it('should render price range slider', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByTestId('range-slider')).toBeInTheDocument();
      expect(screen.getByText(/Price Range/i)).toBeInTheDocument();
    });

    it('should handle price range changes', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const minSlider = screen.getByTestId('range-min');
      fireEvent.change(minSlider, { target: { value: '450' } });
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          priceRange: expect.objectContaining({
            min: 450
          })
        })
      );
    });

    it('should display current price range values', () => {
      const propsWithPriceFilter = {
        ...defaultProps,
        currentFilters: {
          priceRange: { min: 400, max: 500 }
        }
      };
      
      render(<FlightResultFilter {...propsWithPriceFilter} />);
      
      expect(screen.getByText(/\$400 - \$500/)).toBeInTheDocument();
    });

    it('should validate price range boundaries', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const maxSlider = screen.getByTestId('range-max');
      fireEvent.change(maxSlider, { target: { value: '350' } }); // Below minimum
      
      // Should not allow max to be below min
      expect(defaultProps.onFiltersChange).not.toHaveBeenCalledWith(
        expect.objectContaining({
          priceRange: expect.objectContaining({
            max: 350
          })
        })
      );
    });
  });

  describe('Airlines Filter', () => {
    it('should render airline checkboxes', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText('American Airlines')).toBeInTheDocument();
      expect(screen.getByText('Delta Air Lines')).toBeInTheDocument();
      expect(screen.getByText('United Airlines')).toBeInTheDocument();
    });

    it('should handle airline selection', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          airlines: ['AA']
        })
      );
    });

    it('should handle multiple airline selections', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      const dlCheckbox = screen.getByLabelText(/Delta Air Lines/i);
      
      fireEvent.click(aaCheckbox);
      fireEvent.click(dlCheckbox);
      
      expect(defaultProps.onFiltersChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          airlines: expect.arrayContaining(['AA', 'DL'])
        })
      );
    });

    it('should show flight count per airline', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getAllByText(/\(1\)/)).toHaveLength(3); // Each airline has 1 flight
    });

    it('should deselect airline when clicked again', () => {
      const propsWithSelectedAirline = {
        ...defaultProps,
        currentFilters: {
          airlines: ['AA']
        }
      };
      
      render(<FlightResultFilter {...propsWithSelectedAirline} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          airlines: []
        })
      );
    });
  });

  describe('Stops Filter', () => {
    it('should render stops options', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Direct.*0 stops/i)).toBeInTheDocument();
      expect(screen.getByText(/1 stop/i)).toBeInTheDocument();
      expect(screen.getByText(/2\+ stops/i)).toBeInTheDocument();
    });

    it('should handle stops selection', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const directFlights = screen.getByLabelText(/Direct/i);
      fireEvent.click(directFlights);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
        expect.objectContaining({
          stops: [0]
        })
      );
    });

    it('should allow multiple stops selection', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const directFlights = screen.getByLabelText(/Direct/i);
      const oneStop = screen.getByLabelText(/1 stop/i);
      
      fireEvent.click(directFlights);
      fireEvent.click(oneStop);
      
      expect(defaultProps.onFiltersChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          stops: expect.arrayContaining([0, 1])
        })
      );
    });

    it('should show flight count per stop category', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Direct.*\(1\)/i)).toBeInTheDocument();
      expect(screen.getByText(/1 stop.*\(1\)/i)).toBeInTheDocument();
      expect(screen.getByText(/2\+ stops.*\(1\)/i)).toBeInTheDocument();
    });
  });

  describe('Duration Filter', () => {
    it('should render duration slider', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Duration/i)).toBeInTheDocument();
      expect(screen.getByTestId('range-slider')).toBeInTheDocument();
    });

    it('should handle duration range changes', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const durationSliders = screen.getAllByTestId('range-slider');
      const durationSlider = durationSliders.find(slider => 
        slider.textContent?.includes('Duration')
      );
      
      if (durationSlider) {
        const minInput = durationSlider.querySelector('[data-testid="range-min"]');
        fireEvent.change(minInput!, { target: { value: '350' } });
        
        expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
          expect.objectContaining({
            duration: expect.objectContaining({
              min: 350
            })
          })
        );
      }
    });

    it('should display duration in hours and minutes', () => {
      const propsWithDurationFilter = {
        ...defaultProps,
        currentFilters: {
          duration: { min: 340, max: 380 } // 5h 40m to 6h 20m
        }
      };
      
      render(<FlightResultFilter {...propsWithDurationFilter} />);
      
      expect(screen.getByText(/5h 40m - 6h 20m/)).toBeInTheDocument();
    });
  });

  describe('Time Range Filters', () => {
    it('should render departure time filter', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Departure Time/i)).toBeInTheDocument();
    });

    it('should render arrival time filter', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByText(/Arrival Time/i)).toBeInTheDocument();
    });

    it('should handle departure time changes', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const timeSliders = screen.getAllByTestId('range-slider');
      const departureSlider = timeSliders.find(slider => 
        slider.textContent?.includes('Departure Time')
      );
      
      if (departureSlider) {
        const minInput = departureSlider.querySelector('[data-testid="range-min"]');
        fireEvent.change(minInput!, { target: { value: '540' } }); // 09:00
        
        expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
          expect.objectContaining({
            departureTime: expect.objectContaining({
              earliest: 540
            })
          })
        );
      }
    });

    it('should format time display correctly', () => {
      const propsWithTimeFilter = {
        ...defaultProps,
        currentFilters: {
          departureTime: { earliest: 480, latest: 840 } // 08:00 to 14:00
        }
      };
      
      render(<FlightResultFilter {...propsWithTimeFilter} />);
      
      expect(screen.getByText(/08:00 - 14:00/)).toBeInTheDocument();
    });
  });

  describe('Aircraft Filter', () => {
    it('should render aircraft filter when expanded', async () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const moreFiltersButton = screen.getByText(/More Filters/i);
      fireEvent.click(moreFiltersButton);
      
      await waitFor(() => {
        expect(screen.getByText(/Aircraft Type/i)).toBeInTheDocument();
      });
    });

    it('should handle aircraft selection', async () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const moreFiltersButton = screen.getByText(/More Filters/i);
      fireEvent.click(moreFiltersButton);
      
      await waitFor(() => {
        const boeing737 = screen.getByLabelText(/Boeing 737/i);
        fireEvent.click(boeing737);
        
        expect(defaultProps.onFiltersChange).toHaveBeenCalledWith(
          expect.objectContaining({
            aircraft: ['Boeing 737']
          })
        );
      });
    });
  });

  describe('Filter Actions', () => {
    it('should clear all filters when clear all button is clicked', () => {
      const propsWithFilters = {
        ...defaultProps,
        currentFilters: {
          priceRange: { min: 400, max: 500 },
          airlines: ['AA'],
          stops: [0]
        }
      };
      
      render(<FlightResultFilter {...propsWithFilters} />);
      
      const clearAllButton = screen.getByText(/Clear All/i);
      fireEvent.click(clearAllButton);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith({});
    });

    it('should apply filters when apply button is clicked', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      // Make some filter selections
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      const applyButton = screen.getByText(/Apply Filters/i);
      fireEvent.click(applyButton);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalled();
    });

    it('should reset filters to previous state when cancel is clicked', () => {
      const propsWithFilters = {
        ...defaultProps,
        currentFilters: {
          airlines: ['AA']
        }
      };
      
      render(<FlightResultFilter {...propsWithFilters} />);
      
      // Make additional selections
      const dlCheckbox = screen.getByLabelText(/Delta Air Lines/i);
      fireEvent.click(dlCheckbox);
      
      const cancelButton = screen.getByText(/Cancel/i);
      fireEvent.click(cancelButton);
      
      expect(defaultProps.onFiltersChange).toHaveBeenCalledWith({
        airlines: ['AA']
      });
    });
  });

  describe('Filter Persistence', () => {
    it('should maintain filter state between renders', () => {
      const { rerender } = render(<FlightResultFilter {...defaultProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      const propsWithFilters = {
        ...defaultProps,
        currentFilters: {
          airlines: ['AA']
        }
      };
      
      rerender(<FlightResultFilter {...propsWithFilters} />);
      
      expect(screen.getByLabelText(/American Airlines/i)).toBeChecked();
    });

    it('should save filter preferences to localStorage', () => {
      const localStorageSpy = jest.spyOn(Storage.prototype, 'setItem');
      
      render(<FlightResultFilter {...defaultProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      expect(localStorageSpy).toHaveBeenCalledWith(
        'flightFilters',
        expect.stringContaining('AA')
      );
      
      localStorageSpy.mockRestore();
    });

    it('should load filter preferences from localStorage', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem');
      getItemSpy.mockReturnValue(JSON.stringify({
        airlines: ['DL'],
        stops: [1]
      }));
      
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByLabelText(/Delta Air Lines/i)).toBeChecked();
      expect(screen.getByLabelText(/1 stop/i)).toBeChecked();
      
      getItemSpy.mockRestore();
    });
  });

  describe('Loading States', () => {
    it('should show loading state when filters are being applied', () => {
      const loadingProps = {
        ...defaultProps,
        isLoading: true
      };
      
      render(<FlightResultFilter {...loadingProps} />);
      
      expect(screen.getByText(/Applying filters.../i)).toBeInTheDocument();
      expect(screen.getByText(/Apply Filters/i)).toBeDisabled();
    });

    it('should disable filter controls during loading', () => {
      const loadingProps = {
        ...defaultProps,
        isLoading: true
      };
      
      render(<FlightResultFilter {...loadingProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      expect(aaCheckbox).toBeDisabled();
    });
  });

  describe('Responsive Behavior', () => {
    it('should collapse filter sections on mobile', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      
      render(<FlightResultFilter {...defaultProps} />);
      
      const filterComponent = screen.getByTestId('flight-filter');
      expect(filterComponent).toHaveClass('mobile-collapsed');
    });

    it('should show filter drawer on mobile', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      
      render(<FlightResultFilter {...defaultProps} />);
      
      const filterButton = screen.getByText(/Filters/i);
      fireEvent.click(filterButton);
      
      expect(screen.getByTestId('filter-drawer')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      expect(screen.getByRole('region', { name: /flight filters/i })).toBeInTheDocument();
      expect(screen.getByRole('group', { name: /airlines/i })).toBeInTheDocument();
    });

    it('should support keyboard navigation', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const firstCheckbox = screen.getAllByRole('checkbox')[0];
      firstCheckbox.focus();
      
      expect(document.activeElement).toBe(firstCheckbox);
      
      fireEvent.keyDown(firstCheckbox, { key: 'Tab' });
      expect(document.activeElement).not.toBe(firstCheckbox);
    });

    it('should announce filter changes to screen readers', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const aaCheckbox = screen.getByLabelText(/American Airlines/i);
      fireEvent.click(aaCheckbox);
      
      expect(screen.getByRole('status')).toHaveTextContent(/American Airlines filter applied/i);
    });

    it('should provide clear focus indicators', () => {
      render(<FlightResultFilter {...defaultProps} />);
      
      const checkboxes = screen.getAllByRole('checkbox');
      checkboxes.forEach(checkbox => {
        expect(checkbox).toHaveAttribute('tabindex', '0');
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle empty flight data gracefully', () => {
      const emptyProps = {
        ...defaultProps,
        flights: []
      };
      
      expect(() => {
        render(<FlightResultFilter {...emptyProps} />);
      }).not.toThrow();
      
      expect(screen.getByText(/No filters available/i)).toBeInTheDocument();
    });

    it('should handle malformed flight data', () => {
      const malformedProps = {
        ...defaultProps,
        flights: [
          null,
          undefined,
          { id: 'valid', price: 100 },
          'invalid-data'
        ]
      };
      
      expect(() => {
        render(<FlightResultFilter {...malformedProps as any} />);
      }).not.toThrow();
    });

    it('should display error message for filter application failures', () => {
      const errorProps = {
        ...defaultProps,
        error: 'Failed to apply filters'
      };
      
      render(<FlightResultFilter {...errorProps} />);
      
      expect(screen.getByText(/Failed to apply filters/i)).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should not re-render unnecessarily', () => {
      const renderSpy = jest.fn();
      
      const TestWrapper = (props: any) => {
        renderSpy();
        return <FlightResultFilter {...props} />;
      };
      
      const { rerender } = render(<TestWrapper {...defaultProps} />);
      expect(renderSpy).toHaveBeenCalledTimes(1);
      
      // Re-render with same props
      rerender(<TestWrapper {...defaultProps} />);
      expect(renderSpy).toHaveBeenCalledTimes(1); // Should still be 1 due to memoization
    });

    it('should handle large numbers of filter options efficiently', () => {
      const manyAirlines = Array.from({ length: 100 }, (_, i) => ({
        code: `AL${i}`,
        name: `Airline ${i}`,
        count: 1
      }));
      
      const filterUtils = require('@/modules/prime-booking/components/flights/utils/filter-utils');
      filterUtils.getAvailableAirlines.mockReturnValue(manyAirlines);
      
      const start = performance.now();
      render(<FlightResultFilter {...defaultProps} />);
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100); // Should render quickly
    });
  });
});