import React from 'react'
import { render, screen } from '@testing-library/react'
import Communication from '@/modules/prime-booking/components/order-confirmation/components/MainContent/Communication/Communication'

jest.mock('@nevioservicecenter/design-system', () => ({
  FilterDropdown: ({ label, options, value, onChange, multiple, size }: any) => (
    <div data-testid="filter-dropdown" data-size={size} data-multiple={multiple}>
      <span data-testid="filter-label">{label}</span>
      {options?.map((opt: any) => (
        <span key={opt.value} data-testid={`option-${opt.value}`}>{opt.label}</span>
      ))}
    </div>
  ),
  Toaster: ({ variant, content, showToaster, persistent, layout }: any) => (
    <div
      data-testid="toaster"
      data-variant={variant}
      data-persistent={persistent}
      data-layout={layout}
      data-show={showToaster}
    >
      {content}
    </div>
  ),
}))

jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/MainContent/Communication/communication.css',
  () => ({
    container: 'container',
    leftPanel: 'leftPanel',
    rightPanel: 'rightPanel',
    docTypeTextRow: 'docTypeTextRow',
    docTypeText: 'docTypeText',
    filterDropdownWrapper: 'filterDropdownWrapper',
    viewByRow: 'viewByRow',
    viewByLabelBold: 'viewByLabelBold',
    radioOption: 'radioOption',
    radioInput: 'radioInput',
    documentGroup: 'documentGroup',
    groupHeader: 'groupHeader',
    groupCount: 'groupCount',
    checkboxRow: 'checkboxRow',
    checkboxInput: 'checkboxInput',
    checkboxLabel: 'checkboxLabel',
    docDetails: 'docDetails',
    docId: 'docId',
    docPassenger: 'docPassenger',
    recipientHeader: 'recipientHeader',
    recipientRow: 'recipientRow',
    recipientDetails: 'recipientDetails',
    recipientName: 'recipientName',
    recipientEmail: 'recipientEmail',
    toasterWrapper: 'toasterWrapper',
  }),
  { virtual: true }
)

describe('Communication', () => {
  it('renders without crashing', () => {
    render(<Communication />)
    expect(screen.getByText('Document Type')).toBeInTheDocument()
  })

  it('renders the FilterDropdown component', () => {
    render(<Communication />)
    expect(screen.getByTestId('filter-dropdown')).toBeInTheDocument()
  })

  it('renders E-Ticket option in FilterDropdown', () => {
    render(<Communication />)
    expect(screen.getByTestId('option-e-ticket')).toBeInTheDocument()
  })

  it('renders Service Receipt option in FilterDropdown', () => {
    render(<Communication />)
    expect(screen.getByTestId('option-service-receipt')).toBeInTheDocument()
  })

  it('renders View By label', () => {
    render(<Communication />)
    expect(screen.getByText('View By:')).toBeInTheDocument()
  })

  it('renders Document radio button', () => {
    render(<Communication />)
    const radioButtons = screen.getAllByRole('radio')
    expect(radioButtons.length).toBeGreaterThanOrEqual(2)
  })

  it('renders Document radio checked by default', () => {
    render(<Communication />)
    const radioButtons = screen.getAllByRole('radio')
    expect(radioButtons[0]).toBeChecked()
  })

  it('renders Passenger radio button', () => {
    render(<Communication />)
    const radioButtons = screen.getAllByRole('radio')
    expect(radioButtons[1]).toBeInTheDocument()
  })

  it('renders E-Tickets section header', () => {
    render(<Communication />)
    expect(screen.getByText(/E-Tickets/)).toBeInTheDocument()
  })

  it('renders document count for E-Tickets', () => {
    render(<Communication />)
    expect(screen.getAllByText(/3 Documents/)).toHaveLength(2)
  })

  it('renders Select all checkbox for E-Tickets', () => {
    render(<Communication />)
    expect(screen.getAllByText(/Select all/)[0]).toBeInTheDocument()
  })

  it('renders passenger document entries', () => {
    render(<Communication />)
    const steeve = screen.getAllByText(/Steeve Smith/)
    expect(steeve.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Jenny Smith | ADT 2')).toBeInTheDocument()
    expect(screen.getByText('Alan Smith | CHD 1')).toBeInTheDocument()
  })

  it('renders ticket document IDs', () => {
    render(<Communication />)
    expect(screen.getByText('1052550013148')).toBeInTheDocument()
    expect(screen.getByText('1052550013154')).toBeInTheDocument()
    expect(screen.getByText('1052550013158')).toBeInTheDocument()
  })

  it('renders Service Receipt section header', () => {
    render(<Communication />)
    const matches = screen.getAllByText(/Service Receipt/)
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders service receipt document entry', () => {
    render(<Communication />)
    const matches = screen.getAllByText('1053550013148')
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders Select Recipient header in right panel', () => {
    render(<Communication />)
    expect(screen.getByText('Select Recipient')).toBeInTheDocument()
  })

  it('renders Toaster in right panel', () => {
    render(<Communication />)
    expect(screen.getByTestId('toaster')).toBeInTheDocument()
  })

  it('renders toaster with info variant', () => {
    render(<Communication />)
    const toaster = screen.getByTestId('toaster')
    expect(toaster).toHaveAttribute('data-variant', 'info')
  })

  it('renders toaster as persistent', () => {
    render(<Communication />)
    const toaster = screen.getByTestId('toaster')
    expect(toaster).toHaveAttribute('data-persistent', 'true')
  })

  it('renders toaster inline layout', () => {
    render(<Communication />)
    const toaster = screen.getByTestId('toaster')
    expect(toaster).toHaveAttribute('data-layout', 'inline')
  })

  it('renders toaster with correct message', () => {
    render(<Communication />)
    expect(
      screen.getByText('Only contact passengers included in this booking.')
    ).toBeInTheDocument()
  })

  it('renders recipient name in right panel', () => {
    render(<Communication />)
    const matches = screen.getAllByText('Steeve Smith')
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders recipient email in right panel', () => {
    render(<Communication />)
    const emailMatches = screen.getAllByText('Steeves12@gmail.com')
    expect(emailMatches.length).toBeGreaterThanOrEqual(1)
  })

  it('renders all checkboxes', () => {
    render(<Communication />)
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes.length).toBeGreaterThan(5)
  })

  it('renders FilterDropdown with small size', () => {
    render(<Communication />)
    const dropdown = screen.getByTestId('filter-dropdown')
    expect(dropdown).toHaveAttribute('data-size', 'small')
  })

  it('renders FilterDropdown as multiple', () => {
    render(<Communication />)
    const dropdown = screen.getByTestId('filter-dropdown')
    expect(dropdown).toHaveAttribute('data-multiple', 'true')
  })
})
