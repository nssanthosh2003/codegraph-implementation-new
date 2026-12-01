import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import LocationAutocomplete from '@/modules/prime-booking/components/flights/components/flight-search/components/LocationAutoComplete/LocationAutocomplete'
import { fieldMiddleWare } from '@/shared/services/middleware'

let mockInputProps: any

const store = {
  searchPanelData: {
    countries: [{
      countryname: 'United States', countrycode: 'US', cities: [{
        cityname: 'New York', citycode: 'NYC', airports: [
          { airportname: 'John F Kennedy', airportcode: 'JFK' },
          { airportname: 'All airports', airportcode: 'ALL' },
        ],
      }],
    }],
  },
  isSearchPanelLoaded: true,
  featureMapping: null,
  isFeatureMappingLoaded: true,
}

jest.mock('@/common/store/globalStore', () => ({ useGlobalStore: () => store }))
jest.mock('@/shared/services/middleware', () => ({ fieldMiddleWare: { isEnabled: jest.fn(() => true), isRequired: jest.fn(() => true), isVisible: jest.fn(() => true) } }))
jest.mock('@nevioservicecenter/design-system/theme', () => ({ themeVars: { color: { primary3: 'red' } } }))
jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: (props: any) => {
    mockInputProps = props
    const { label, value, onChange, filterFunction, disabled, error, testId } = props
    return (
    <div>
      <label>{label}<input aria-label={label} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} /></label>
      <button type="button" onClick={() => onChange({ cityName: 'New York', code: 'JFK', payloadCode: 'JFK' })}>select JFK</button>
      <button type="button" onClick={() => onChange('New York (NYC)- All airports (ALL), US')}>select ALL</button>
      <button type="button" onClick={() => filterFunction('new').forEach((result: any) => document.body.setAttribute('data-results', `${result.length}`))}>filter</button>
      <span data-testid={testId}>{error || ''}</span>
    </div>
    )
  },
}))

describe('LocationAutocomplete', () => {
  const onChange = jest.fn()
  const props = { value: '', onChange, label: 'From', testId: 'from-input' }

  beforeEach(() => {
    jest.clearAllMocks()
    store.isSearchPanelLoaded = true
    store.featureMapping = null
    ;(fieldMiddleWare.isEnabled as jest.Mock).mockReturnValue(true)
    ;(fieldMiddleWare.isRequired as jest.Mock).mockReturnValue(true)
    ;(fieldMiddleWare.isVisible as jest.Mock).mockReturnValue(true)
    document.body.removeAttribute('data-results')
  })

  it('shows loaded airport controls and sends selected airport code', () => {
    render(<LocationAutocomplete {...props} />)
    expect(screen.getByLabelText('From')).not.toBeDisabled()
    fireEvent.click(screen.getByText('select JFK'))
    expect(onChange).toHaveBeenCalledWith('JFK')
    expect(screen.getByLabelText('From')).toHaveValue('New York (JFK)')
  })

  it('uses city code for ALL airport selections', () => {
    render(<LocationAutocomplete {...props} />)
    fireEvent.click(screen.getByText('select ALL'))
    expect(onChange).toHaveBeenCalledWith('NYC')
    expect(screen.getByLabelText('From')).toHaveValue('New York (ALL)')
  })

  it('filters known airports and auto-selects its first match on Tab', () => {
    render(<LocationAutocomplete {...props} />)
    fireEvent.change(screen.getByLabelText('From'), { target: { value: 'new' } })
    fireEvent.keyDown(screen.getByLabelText('From').parentElement?.parentElement as Element, { key: 'Tab' })
    expect(onChange).toHaveBeenCalledWith('NYC')
    expect(screen.getByLabelText('From')).toHaveValue('New York (ALL)')
  })

  it('shows validation feedback after tabbing away from unknown text', () => {
    render(<LocationAutocomplete {...props} />)
    fireEvent.change(screen.getByLabelText('From'), { target: { value: 'nowhere' } })
    fireEvent.keyDown(screen.getByLabelText('From').parentElement?.parentElement as Element, { key: 'Tab' })
    expect(screen.getByTestId('from-input')).toHaveTextContent('Please select a location from the list')
  })

  it('restores a city display string from externally supplied values', () => {
    render(<LocationAutocomplete {...props} value="JFK" />)
    expect(screen.getByLabelText('From')).toHaveValue('New York (JFK)')
  })

  it('restores an ALL-airports city code and preserves unknown values', () => {
    const { rerender } = render(<LocationAutocomplete {...props} value="NYC" />)
    expect(screen.getByLabelText('From')).toHaveValue('New York (ALL)')

    rerender(<LocationAutocomplete {...props} value="UNKNOWN" />)
    expect(screen.getByLabelText('From')).toHaveValue('UNKNOWN')
  })

  it('clears an externally supplied value and validation error', () => {
    const { rerender } = render(<LocationAutocomplete {...props} />)
    fireEvent.change(screen.getByLabelText('From'), { target: { value: 'unknown' } })
    fireEvent.keyDown(screen.getByLabelText('From').parentElement?.parentElement as Element, { key: 'Tab' })
    expect(screen.getByTestId('from-input')).not.toBeEmptyDOMElement()

    rerender(<LocationAutocomplete {...props} value="JFK" />)
    rerender(<LocationAutocomplete {...props} value="" />)
    expect(screen.getByLabelText('From')).toHaveValue('')
    expect(screen.getByTestId('from-input')).toBeEmptyDOMElement()
  })

  it('returns no results for blank input or the selected display value', () => {
    render(<LocationAutocomplete {...props} />)
    expect(mockInputProps.filterFunction('  ')).toEqual([])
    fireEvent.click(screen.getByText('select JFK'))
    expect(mockInputProps.filterFunction('New York (JFK)')).toEqual([])
  })

  it('prioritizes exact and prefix matches across city and airport fields', () => {
    render(<LocationAutocomplete {...props} />)

    expect(mockInputProps.filterFunction('nyc').map((item: any) => item.code))
      .toEqual(['ALL', 'JFK'])
    expect(mockInputProps.filterFunction('jfk')[0].code).toBe('JFK')
    expect(mockInputProps.filterFunction('ny')[0].cityCode).toBe('NYC')
    expect(mockInputProps.filterFunction('jf')[0].code).toBe('JFK')
    expect(mockInputProps.filterFunction('new')[0].cityName).toBe('New York')
    expect(mockInputProps.filterFunction('john')[0].code).toBe('JFK')
  })

  it('handles null, plain text, and formatted dropdown values', () => {
    render(<LocationAutocomplete {...props} />)

    fireEvent.change(screen.getByLabelText('From'), { target: { value: '' } })
    expect(screen.getByLabelText('From')).toHaveValue('')

    actDropdownChange(null)
    expect(screen.getByLabelText('From')).toHaveValue('')

    actDropdownChange('New York (NYC)- John F Kennedy (JFK), US')
    expect(onChange).toHaveBeenCalledWith('JFK')
  })

  it('keeps a valid selected value on Tab without another change', () => {
    render(<LocationAutocomplete {...props} />)
    fireEvent.click(screen.getByText('select JFK'))
    onChange.mockClear()

    fireEvent.keyDown(screen.getByLabelText('From').parentElement?.parentElement as Element, { key: 'Tab' })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('stays disabled and shows loading text until search data is loaded', () => {
    store.isSearchPanelLoaded = false
    render(<LocationAutocomplete {...props} />)

    expect(screen.getByLabelText('From')).toBeDisabled()
    expect(mockInputProps.placeholder).toBe('Loading airports...')
  })

  it('combines parent disabled state with feature mapping field state', () => {
    store.featureMapping = {}
    ;(fieldMiddleWare.isEnabled as jest.Mock).mockReturnValue(false)
    ;(fieldMiddleWare.isRequired as jest.Mock).mockReturnValue(false)
    ;(fieldMiddleWare.isVisible as jest.Mock).mockReturnValue(false)

    render(<LocationAutocomplete
      {...props}
      disabled={true}
      featureUI_ID="feature"
      componentUI_ID="component"
      fieldUI_ID="field"
    />)

    expect(screen.getByLabelText('From')).toBeDisabled()
    expect(mockInputProps.required).toBe(false)
    expect(fieldMiddleWare.isVisible).toHaveBeenCalled()
  })

  it('sorts multiple city-code, airport-code, city-name, and airport-name prefix matches', () => {
    store.searchPanelData.countries.push({
      countryname: 'Test Country',
      countrycode: 'TC',
      cities: [
        {
          cityname: 'Newark', citycode: 'NWA', airports: [
            { airportname: 'Alpha Airport', airportcode: 'AAA' },
            { airportname: 'Alpine Airport', airportcode: 'AAB' },
          ],
        },
        {
          cityname: 'Newport', citycode: 'NWB', airports: [
            { airportname: 'Beta Airport', airportcode: 'AAC' },
          ],
        },
      ],
    } as any)

    render(<LocationAutocomplete {...props} />)

    expect(mockInputProps.filterFunction('nw')).toHaveLength(3)
    expect(mockInputProps.filterFunction('aa').map((item: any) => item.code))
      .toEqual(['AAA', 'AAB', 'AAC'])
    expect(mockInputProps.filterFunction('new')).toHaveLength(5)
    expect(mockInputProps.filterFunction('alp').map((item: any) => item.code))
      .toEqual(['AAA', 'AAB'])

    store.searchPanelData.countries.pop()
  })
})

function actDropdownChange(value: unknown) {
  fireEvent.change(screen.getByLabelText('From'), { target: { value: String(value ?? '') } })
  mockInputProps.onChange(value)
}