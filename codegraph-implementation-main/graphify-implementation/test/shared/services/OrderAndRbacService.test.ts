import { RolePermissionsService } from '@/shared/services/rbac/rolePermissionsService'

jest.mock('@/common/utils/traceUtils', () => ({
  addTraceIdToHeaders: jest.fn((h: any) => h),
}))

// Mock the entire apollo-client-manager to prevent real Apollo client creation
jest.mock('@/common/lib/apollo-client-manager', () => ({
  ApolloClientManager: jest.fn().mockImplementation(() => ({
    query: jest.fn(),
    mutate: jest.fn(),
  })),
}))

const mockFetch = jest.fn()
global.fetch = mockFetch

beforeEach(() => jest.clearAllMocks())

// ─── OrderRetrieveService ─────────────────────────────────────────────────────
// validateOrderId is a pure static method — test it directly without Apollo
import { OrderRetrieveService } from '@/shared/services/order-retrieve/orderRetrieveService'

describe('OrderRetrieveService', () => {

  describe('validateOrderId', () => {
    it('returns invalid when orderID is empty string', () => {
      const result = OrderRetrieveService.validateOrderId('')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Order ID is required')
    })

    it('returns invalid when orderID is whitespace only', () => {
      const result = OrderRetrieveService.validateOrderId('   ')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Order ID cannot be empty')
    })

    it('returns valid for a proper order ID', () => {
      const result = OrderRetrieveService.validateOrderId('ORD-12345')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('returns invalid when orderID is not a string', () => {
      const result = OrderRetrieveService.validateOrderId(123 as any)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('Order ID must be a string')
    })
  })
})

// ─── RolePermissionsService ───────────────────────────────────────────────────
describe('RolePermissionsService', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_AIRLINECODE = 'AY'
  })

  it('returns permissions array on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({
        data: {
          getRolepermissions: {
            response: [
              { permission: { permission: 'READ' } },
              { permission: { permission: 'WRITE' } },
            ],
          },
        },
      }),
    })
    const result = await RolePermissionsService.getRolePermissions('admin')
    expect(result).toEqual(['READ', 'WRITE'])
  })

  it('throws when response is not ok', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, text: jest.fn().mockResolvedValue('Forbidden') })
    await expect(RolePermissionsService.getRolePermissions('admin')).rejects.toThrow('RolePermissions request failed: 403')
  })

  it('throws when fetch fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'))
    await expect(RolePermissionsService.getRolePermissions('admin')).rejects.toThrow('Network error')
  })

  it('calls fetch with correct body containing role and airlinecode', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({ data: { getRolepermissions: { response: [] } } }),
    })
    await RolePermissionsService.getRolePermissions('agent')
    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.variables.role).toBe('agent')
    expect(body.variables.airlinecode).toBe('AY')
  })
})
