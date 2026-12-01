import { act, renderHook, waitFor } from '@testing-library/react'
import {
  fetchServiceCatalogueData,
  getStoredServiceCatalogueData,
  hasValidServiceCatalogueData,
  useServiceCatalogueData,
  validateAndCleanAPIResponse,
} from '@/modules/prime-booking/components/ancillaries/utils/serviceCatalogueUtils'
import { ServiceCatalogueService } from '@/shared/services/serviceCatalogue'

jest.mock('@/shared/services/serviceCatalogue', () => ({
  ServiceCatalogueService: {
    fetchServicesCatalogue: jest.fn(),
  },
}))

const mockFetchServicesCatalogue = ServiceCatalogueService.fetchServicesCatalogue as jest.MockedFunction<
  typeof ServiceCatalogueService.fetchServicesCatalogue
>

describe('serviceCatalogueUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('validateAndCleanAPIResponse', () => {
    it('returns null for invalid response structures', () => {
      expect(validateAndCleanAPIResponse(null)).toBeNull()
      expect(validateAndCleanAPIResponse({})).toBeNull()
    })

    it('returns null when apollo references are detected', () => {
      const result = validateAndCleanAPIResponse({
        connections: [{ SKUs: { __ref: 'Sku:1' } }],
      })

      expect(result).toBeNull()
    })

    it('returns the data when the response is already valid', () => {
      const data = { connections: [{ id: 'C1' }] }

      expect(validateAndCleanAPIResponse(data)).toEqual(data)
    })
  })

  describe('fetchServiceCatalogueData', () => {
    it('returns graphql errors from the API response', async () => {
      mockFetchServicesCatalogue.mockResolvedValue({
        errors: [{ message: 'GraphQL failed' }],
      } as any)

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data: null,
        error: 'GraphQL failed',
      })
    })

    it('returns cleaned data when the API response is valid', async () => {
      const data = { connections: [{ id: 'C1' }] }
      mockFetchServicesCatalogue.mockResolvedValue({ data } as any)

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data,
        error: null,
      })
    })

    it('returns an invalid-data error when the response cannot be cleaned', async () => {
      mockFetchServicesCatalogue.mockResolvedValue({ data: { bad: true } } as any)

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data: null,
        error: 'API returned invalid data structure or normalization issues detected',
      })
    })

    it('returns a no-data error when the API response has no data', async () => {
      mockFetchServicesCatalogue.mockResolvedValue({} as any)

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data: null,
        error: 'No service catalogue data received from API',
      })
    })

    it('normalizes thrown Error instances', async () => {
      mockFetchServicesCatalogue.mockRejectedValue(new Error('Network down'))

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data: null,
        error: 'Network down',
      })
    })

    it('normalizes thrown object errors', async () => {
      mockFetchServicesCatalogue.mockRejectedValue({ error: 'Request failed' })

      await expect(fetchServiceCatalogueData({ checkoutId: 'CHK1' })).resolves.toEqual({
        data: null,
        error: 'Request failed',
      })
    })
  })

  describe('useServiceCatalogueData', () => {
    it('flags missing checkoutId without fetching', async () => {
      const { result } = renderHook(() => useServiceCatalogueData({ checkoutId: '' }))

      await act(async () => {
        await result.current.fetchServiceCatalogueFromAPI()
      })

      expect(result.current.error).toBe('CheckoutId is required to fetch service catalogue data')
      expect(result.current.hasData).toBe(false)
      expect(mockFetchServicesCatalogue).not.toHaveBeenCalled()
    })

    it('stores fetched data and marks the hook as loaded', async () => {
      const data = { connections: [{ id: 'C1' }] }
      mockFetchServicesCatalogue.mockResolvedValue({ data } as any)
      const { result } = renderHook(() => useServiceCatalogueData({ checkoutId: 'CHK1' }))

      await act(async () => {
        await result.current.fetchServiceCatalogueFromAPI()
      })

      await waitFor(() => {
        expect(result.current.serviceCatalogueData).toEqual(data)
        expect(result.current.isLoading).toBe(false)
        expect(result.current.error).toBeNull()
        expect(result.current.hasData).toBe(true)
      })
    })
  })

  describe('state helpers', () => {
    it('returns stored catalogue data directly', () => {
      const state = {
        serviceCatalogueData: { connections: [{ id: 'C1' }] },
        isLoading: false,
        error: null,
        hasData: true,
      }

      expect(getStoredServiceCatalogueData(state as any)).toEqual(state.serviceCatalogueData)
    })

    it('reports whether valid stored catalogue data exists', () => {
      expect(
        hasValidServiceCatalogueData({
          serviceCatalogueData: { connections: [] } as any,
          isLoading: false,
          error: null,
          hasData: true,
        }),
      ).toBe(true)

      expect(
        hasValidServiceCatalogueData({
          serviceCatalogueData: null,
          isLoading: false,
          error: null,
          hasData: true,
        }),
      ).toBe(false)
    })
  })
})