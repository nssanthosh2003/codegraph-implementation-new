import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

const mockSetCartSummaryFilterType = jest.fn()

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({ setCartSummaryFilterType: mockSetCartSummaryFilterType })),
  },
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'feature-id'),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  FilterDropdown: ({ label, value, options, onChange, multiple }: any) => (
    <label>
      {label}
      <select
        aria-label={label}
        value={Array.isArray(value) ? value[0] ?? '' : value}
        onChange={(event) => onChange(multiple ? [event.target.value] : event.target.value)}
      >
        {options.map((option: any) => (
          <option key={option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  ),
  Button: ({ children, testId, ...props }: any) => (
    <button {...props} data-testid={testId}>{children}</button>
  ),
}))

import SummaryFilter from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/SummaryFilter'
import type { DisplayRow } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils'

const makeRow = (overrides: Partial<DisplayRow> = {}): DisplayRow => ({
  id: "row-meal",
  passengerName: "John Doe",
  passengerType: "ADT",
  serviceCategory: "Meals",
  serviceName: "Hot Meal",
  code: "MEAL-CODE",
  type: "MEAL",
  boundSegment: "LHR-HEL",
  flight: "AY237",
  price: 50,
  quantity: 1,
  currency: 'EUR',
  rowType: 'service',
  flightId: 'FLT001',
  passengerId: 'PAX001',
  type: 'Meals',
  ...overrides,
});

const rows: DisplayRow[] = [
  makeRow({ id: 'r1', passengerName: 'John Doe', serviceCategory: 'Meals', serviceName: 'Hot Meal', code: 'MEAL', boundSegment: 'LHR-HEL', flight: 'AY237' }),
  makeRow({ id: 'r2', passengerName: 'Jane Smith', serviceCategory: 'Baggage', serviceName: 'Extra Bag', code: 'ABAG', boundSegment: 'HEL-ZRH', flight: 'AY238', passengerId: 'PAX002', type: 'Baggage' }),
]

function renderFilter(
  onFilteredRowsChange: jest.Mock,
  externalTypeFilter?: string | null,
) {
  return render(
    <table>
      <thead>
        <SummaryFilter
          rows={rows}
          onFilteredRowsChange={onFilteredRowsChange}
          externalTypeFilter={externalTypeFilter}
        />
      </thead>
    </table>,
  );
}

function getLastFilteredRows(onFilteredRowsChange: jest.Mock): DisplayRow[] {
  const calls = onFilteredRowsChange.mock.calls;
  return calls[calls.length - 1][0] as DisplayRow[];
}

describe("SummaryFilter Type filter", () => {
  beforeEach(() => {
    onFilteredRowsChange = jest.fn()
    mockSetCartSummaryFilterType.mockReset()
  })

  it("offers values from row.type rather than serviceCategory", () => {
    renderFilter(jest.fn());

  it('renders the filter controls', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Service')).toBeInTheDocument()
    expect(screen.getByLabelText('Type')).toBeInTheDocument()
    expect(screen.getByLabelText('Bound/Segment')).toBeInTheDocument()
    expect(screen.getByLabelText('Flight')).toBeInTheDocument()
  })

  it('calls onFilteredRowsChange with all rows on initial render', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    expect(onFilteredRowsChange).toHaveBeenCalledWith(rows)
  })

  it('filters by passenger name', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'John Doe' } })

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(1)
    expect(lastCall[0].passengerName).toBe('John Doe')
  })

  it('filters by service', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Service'), { target: { value: 'Extra Bag' } })

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(1)
    expect(lastCall[0].serviceName).toBe('Extra Bag')
  })

  it('filters by bound segment', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Bound/Segment'), { target: { value: 'HEL-ZRH' } })

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(1)
    expect(lastCall[0].boundSegment).toBe('HEL-ZRH')
  })

  it('filters by type', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'Baggage' } })

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(1)
    expect(lastCall[0].type).toBe('Baggage')
  })

  it('filters by flight', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Flight'), { target: { value: 'AY238' } })

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(1)
    expect(lastCall[0].flight).toBe('AY238')
  })

  it('respects external service filters', () => {
    const { rerender } = render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} externalServiceFilter={null} /></thead></table>)

    rerender(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} externalServiceFilter={['Meals']} /></thead></table>)

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall.every((row) => row.serviceCategory === 'Meals')).toBe(true)
  })

  it('resets service filter to empty when externalServiceFilter becomes null', () => {
    const { rerender } = render(
      <table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} externalServiceFilter={['Extra Bag']} /></thead></table>,
    )

    rerender(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} externalServiceFilter={null} /></thead></table>)

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(2)
  })

  it('clears all active filters when clear-filters button is clicked', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'John Doe' } })
    fireEvent.change(screen.getByLabelText('Bound/Segment'), { target: { value: 'LHR-HEL' } })

    fireEvent.click(screen.getByTestId('clear-filters-btn'))

    const lastCall = onFilteredRowsChange.mock.calls.at(-1)?.[0] as DisplayRow[]
    expect(lastCall).toHaveLength(2)
  })

  it('resets cart summary filter when service dropdown changes', () => {
    render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} /></thead></table>)

    fireEvent.change(screen.getByLabelText('Service'), { target: { value: 'Extra Bag' } })

    expect(mockSetCartSummaryFilterType).toHaveBeenCalledWith(null)
  })

  it('renders the optional action column', () => {
    const { container } = render(<table><thead><SummaryFilter rows={rows} onFilteredRowsChange={onFilteredRowsChange} showActions /></thead></table>)

    expect(container.querySelectorAll('th')).toHaveLength(8)
  })
})
