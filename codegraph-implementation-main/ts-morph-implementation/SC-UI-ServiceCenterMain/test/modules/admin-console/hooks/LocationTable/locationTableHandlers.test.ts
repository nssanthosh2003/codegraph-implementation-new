/**
 * Unit tests for locationTableHandlers.ts (extracted from useLocationTableData)
 */

import { createRef } from 'react'
import {
  saveLocationRow,
  updateLocationOptions,
  type SaveRowContext,
  type UpdateOptionsContext,
} from '@/modules/admin-console/hooks/LocationTable/locationTableHandlers'

jest.mock('@/modules/admin-console/utils/LocationTable', () => ({
  extractCodeFromLabel: jest.fn((label: string) => {
    const match = label.match(/^(.*)\((\w+)\)$/)
    return match ? { name: match[1].trim(), code: match[2] } : { name: label, code: label }
  }),
  validateAirportRow: jest.fn(({ airportcode, airportname }) => ({
    valid: !!(airportcode && airportname),
    errors: !airportcode ? ['Airport code required'] : !airportname ? ['Airport name required'] : [],
  })),
  buildCountryInput: jest.fn((code, name, airlinecode) => ({ code, name, airlinecode })),
  buildCityInput: jest.fn((code, name, countrycode, airlinecode) => ({ code, name, countrycode, airlinecode })),
  buildDeleteAirportInput: jest.fn((airport, airlinecode) => ({ ...airport, airlinecode })),
}))

const makeCtx = (overrides: Partial<SaveRowContext> = {}): SaveRowContext => ({
  cities: [],
  countries: [],
  airports: [],
  airlinecode: 'AY',
  hierarchyData: {},
  hierarchyDataRef: { current: {} } as any,
  createCountryService: jest.fn().mockResolvedValue({}),
  createCityService: jest.fn().mockResolvedValue({}),
  createAirport: jest.fn().mockResolvedValue({}),
  updateAirport: jest.fn().mockResolvedValue({}),
  refetchCountries: jest.fn(),
  refetchCities: jest.fn(),
  refetchAllData: jest.fn(),
  ...overrides,
})

const baseRow = { airportcode: 'JFK', airportname: 'John F Kennedy', citycode: 'NYC', cityname: 'New York', countrycode: 'US', countryname: 'United States' }

describe('saveLocationRow', () => {
  beforeEach(() => jest.clearAllMocks())

  it('throws when validation fails (missing airportcode)', async () => {
    await expect(
      saveLocationRow('', { airportcode: '', airportname: '' }, null, makeCtx())
    ).rejects.toThrow()
  })

  it('creates new airport when not existing', async () => {
    const ctx = makeCtx({
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    await saveLocationRow('JFK', baseRow, null, ctx)
    expect(ctx.createAirport).toHaveBeenCalled()
    expect(ctx.refetchAllData).toHaveBeenCalled()
  })

  it('updates airport when it already exists', async () => {
    const ctx = makeCtx({
      airports: [{ airportcode: 'JFK', airportname: 'Old Name', city: { citycode: 'NYC' }, is_active: true } as any],
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    await saveLocationRow('JFK', baseRow, null, ctx)
    expect(ctx.updateAirport).toHaveBeenCalled()
  })

  it('resolves names from hierarchyDataFromTable', async () => {
    const ctx = makeCtx({
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    const row = { ...baseRow, countryname: '', cityname: '' }
    const tableHierarchy = { US: { name: 'United States' }, NYC: { name: 'New York' } }
    await saveLocationRow('JFK', row, tableHierarchy, ctx)
    expect(ctx.createAirport).toHaveBeenCalled()
  })

  it('resolves names from hierarchyDataRef when not in table', async () => {
    const ref = { current: { country_US: { name: 'United States' } } }
    const ctx = makeCtx({
      hierarchyDataRef: ref as any,
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    const row = { ...baseRow, countryname: '' }
    await saveLocationRow('JFK', row, null, ctx)
    expect(ctx.createAirport).toHaveBeenCalled()
  })

  it('extracts code from "Name (CODE)" format in citycode', async () => {
    const ctx = makeCtx({
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    const row = { ...baseRow, citycode: 'New York (NYC)' }
    await saveLocationRow('JFK', row, null, ctx)
    expect(ctx.createAirport).toHaveBeenCalled()
  })

  it('creates new country and city when neither exists', async () => {
    const ctx = makeCtx()
    await saveLocationRow('NEW', baseRow, null, ctx)
    expect(ctx.createCountryService).toHaveBeenCalled()
    expect(ctx.createCityService).toHaveBeenCalled()
  })

  it('skips country creation when country already exists', async () => {
    const ctx = makeCtx({
      countries: [{ countrycode: 'US', countryname: 'United States' } as any],
    })
    await saveLocationRow('NEW', baseRow, null, ctx)
    expect(ctx.createCountryService).not.toHaveBeenCalled()
    expect(ctx.createCityService).toHaveBeenCalled()
  })

  it('throws wrapped error from graphQLErrors', async () => {
    const ctx = makeCtx({
      createAirport: jest.fn().mockRejectedValue({ graphQLErrors: [{ message: 'duplicate' }] }),
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    await expect(saveLocationRow('JFK', baseRow, null, ctx)).rejects.toThrow('duplicate')
  })

  // ─── Rename-scenario tests (city/country code change via offcanvas pencil) ───
  it('uses airport current city when editing existing airport and new citycode not in list (rename fallback)', async () => {
    // User edits JFK: types new citycode 'ZZZ' but ZZZ doesn't exist yet (rename in progress)
    // saveLocationRow must keep airport on original city 'NYC' to avoid duplicate entity creation.
    const ctx = makeCtx({
      airports: [{ airportcode: 'JFK', airportname: 'Old Name', city: { citycode: 'NYC', cityname: 'New York' }, is_active: true } as any],
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    const row = { ...baseRow, citycode: 'ZZZ', cityname: 'New City' }
    await saveLocationRow('JFK', row, null, ctx)
    // No new entities should be created — fallback to original city NYC
    expect(ctx.createCityService).not.toHaveBeenCalled()
    expect(ctx.createCountryService).not.toHaveBeenCalled()
    // Airport updated with original citycode NYC (not ZZZ)
    expect(ctx.updateAirport).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          input: expect.objectContaining({ citycode: 'NYC' }),
        }),
      })
    )
  })

  it('switches to different existing city when new citycode IS found in list', async () => {
    // User edits JFK: selects city 'LON' from dropdown (LON already exists in DB)
    // This is NOT a rename — it\'s changing to a different city.
    const ctx = makeCtx({
      airports: [{ airportcode: 'JFK', airportname: 'Old Name', city: { citycode: 'NYC', cityname: 'New York' }, is_active: true } as any],
      cities: [
        { citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any,
        { citycode: 'LON', cityname: 'London', country: { countrycode: 'GB', countryname: 'United Kingdom' } } as any,
      ],
    })
    const row = { ...baseRow, citycode: 'LON', cityname: 'London', countrycode: 'GB', countryname: 'United Kingdom' }
    await saveLocationRow('JFK', row, null, ctx)
    // No new entities needed — LON exists
    expect(ctx.createCityService).not.toHaveBeenCalled()
    expect(ctx.createCountryService).not.toHaveBeenCalled()
    // Airport updated with new citycode LON (not original NYC)
    expect(ctx.updateAirport).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          input: expect.objectContaining({ citycode: 'LON' }),
        }),
      })
    )
  })

  it('does NOT trigger rename fallback for a new airport (no existingAirport)', async () => {
    // Adding a brand-new airport with a brand-new city 'BNW' that doesn\'t exist yet.
    // No existingAirport in ctx.airports, so fallback must NOT trigger.
    const ctx = makeCtx({
      airports: [],   // empty — new airport
      cities: [],     // empty — new city
      countries: [],  // empty — new country
    })
    const row = { airportcode: 'NEW', airportname: 'New Airport', citycode: 'BNW', cityname: 'Brandnew', countrycode: 'ZZ', countryname: 'ZZland' }
    await saveLocationRow('NEW', row, null, ctx)
    // New entities should be created (Scenarios 2 & 3)
    expect(ctx.createCountryService).toHaveBeenCalled()
    expect(ctx.createCityService).toHaveBeenCalled()
    expect(ctx.createAirport).toHaveBeenCalled()
    expect(ctx.updateAirport).not.toHaveBeenCalled()
  })

  it('rename fallback uses existingData with original airport citycode for updateAirport', async () => {
    const existingAirport = { airportcode: 'JFK', airportname: 'Old Name', city: { citycode: 'NYC', cityname: 'New York' }, is_active: true }
    const ctx = makeCtx({
      airports: [existingAirport as any],
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    const row = { ...baseRow, citycode: 'ZZZ', cityname: 'Renamed City' }
    await saveLocationRow('JFK', row, null, ctx)
    expect(ctx.updateAirport).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          existingData: expect.objectContaining({
            airportcode: 'JFK',
            citycode: 'NYC', // original city from existingAirport
          }),
        }),
      })
    )
  })

  it('calls refetchAllData at end of successful save', async () => {
    const ctx = makeCtx({
      cities: [{ citycode: 'NYC', cityname: 'New York', country: { countrycode: 'US', countryname: 'United States' } } as any],
    })
    await saveLocationRow('JFK', baseRow, null, ctx)
    expect(ctx.refetchAllData).toHaveBeenCalled()
  })
})

describe('updateLocationOptions', () => {
  const makeOptCtx = (): UpdateOptionsContext => ({
    hierarchyDataRef: { current: {} } as any,
    setHierarchyData: jest.fn(),
  })

  it('stores country in hierarchyDataRef and calls setHierarchyData', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('countrycode', [{ value: 'US', label: 'United States' }], ctx)
    expect(ctx.hierarchyDataRef.current['country_US']).toEqual({ code: 'US', name: 'United States' })
    expect(ctx.setHierarchyData).toHaveBeenCalled()
  })

  it('stores city in hierarchyDataRef and calls setHierarchyData', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('citycode', [{ value: 'NYC', label: 'New York', parentValue: 'US' }], ctx)
    expect(ctx.hierarchyDataRef.current['city_NYC']).toEqual({ code: 'NYC', name: 'New York', parentValue: 'US' })
    expect(ctx.setHierarchyData).toHaveBeenCalled()
  })

  it('uses code field when value is missing', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('countrycode', [{ code: 'DE', name: 'Germany' }], ctx)
    expect(ctx.hierarchyDataRef.current['country_DE']).toBeDefined()
  })

  it('does nothing for unknown fieldKey', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('unknown', [{ value: 'x', label: 'y' }], ctx)
    expect(ctx.setHierarchyData).not.toHaveBeenCalled()
  })

  it('does nothing when newOptions is empty array', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('countrycode', [], ctx)
    expect(ctx.setHierarchyData).not.toHaveBeenCalled()
  })

  it('uses last item from array for country', () => {
    const ctx = makeOptCtx()
    updateLocationOptions('countrycode', [{ value: 'US', label: 'United States' }, { value: 'CA', label: 'Canada' }], ctx)
    expect(ctx.hierarchyDataRef.current['country_CA']).toBeDefined()
  })
})
