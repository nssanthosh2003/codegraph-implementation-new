/**
 * @jest-environment node
 */
import { NextRequest, NextResponse } from 'next/server'
import { POST } from '@/app/api/appconfig/route'

// --- Mock ServerTokenService ---
const mockGetAuthToken = jest.fn()
jest.mock('@/shared/services/token/serverTokenService', () => ({
  ServerTokenService: { getAuthToken: (...args: any[]) => mockGetAuthToken(...args) },
}))

// --- Mock global fetch ---
const mockFetch = jest.fn()
global.fetch = mockFetch

// ─── helpers ──────────────────────────────────────────────────────────────────
const makeRequest = (body: object, cookieToken?: string): NextRequest => {
  const req = new NextRequest('http://localhost/api/appconfig', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
  return req
}

const makeUpstreamResponse = (data: object, ok = true, status = 200) => ({
  ok,
  status,
  json: jest.fn().mockResolvedValue(data),
})

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('POST /api/appconfig', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    process.env = {
      ...originalEnv,
      API_BASE_URL: 'https://api.example.com',
      APP_CONFIG_API_URL: '/appconfig',
    }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  // --- Authentication ---
  describe('authentication', () => {
    it('returns 401 when no token is found', async () => {
      mockGetAuthToken.mockResolvedValue(null)
      const req = makeRequest({ query: '{ test }', variables: {} })
      const res = await POST(req)

      expect(res.status).toBe(401)
      const json = await res.json()
      expect(json.errors[0].message).toBe('Authentication failed')
    })

    it('passes the request to ServerTokenService.getAuthToken', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))
      const req = makeRequest({ query: '{ test }', variables: {} })

      await POST(req)

      expect(mockGetAuthToken).toHaveBeenCalledWith(req)
    })
  })

  // --- Variables sanitisation ---
  describe('Next.js params object sanitisation', () => {
    it('replaces Next.js params objects with the extracted value', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const variables = {
        locale: { params: { locale: 'en' }, searchParams: {} },
      }
      const req = makeRequest({ query: '{ test }', variables })

      await POST(req)

      const fetchCall = mockFetch.mock.calls[0]
      const sentBody = JSON.parse(fetchCall[1].body)
      expect(sentBody.variables.locale).toBe('en')
    })

    it('falls back to empty string when params key is missing', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const variables = {
        locale: { params: {}, searchParams: {} },
      }
      const req = makeRequest({ query: '{ test }', variables })

      await POST(req)

      const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(sentBody.variables.locale).toBe('')
    })

    it('leaves normal variable values untouched', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const variables = { role: 'Agent', count: 5 }
      const req = makeRequest({ query: '{ test }', variables })

      await POST(req)

      const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(sentBody.variables).toEqual({ role: 'Agent', count: 5 })
    })

    it('handles null variables without throwing', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const req = makeRequest({ query: '{ test }', variables: null })

      await expect(POST(req)).resolves.toBeDefined()
    })
  })

  // --- Upstream fetch ---
  describe('upstream fetch', () => {
    it('calls the correct appconfig URL', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const req = makeRequest({ query: '{ test }', variables: {} })
      await POST(req)

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/appconfig',
        expect.any(Object)
      )
    })

    it('sends Authorization header with the token', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const req = makeRequest({ query: '{ test }', variables: {} })
      await POST(req)

      const headers = mockFetch.mock.calls[0][1].headers
      expect(headers['Authorization']).toBe('Bearer token123')
    })

    it('sends Content-Type and x-airline-code headers', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const req = makeRequest({ query: '{ test }', variables: {} })
      await POST(req)

      const headers = mockFetch.mock.calls[0][1].headers
      expect(headers['Content-Type']).toBe('application/json')
      expect(headers['x-airline-code']).toBe('test')
    })

    it('forwards query and variables in the request body', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse({ data: {} }))

      const req = makeRequest({ query: '{ featureMapping }', variables: { role: 'Agent' } })
      await POST(req)

      const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body)
      expect(sentBody.query).toBe('{ featureMapping }')
      expect(sentBody.variables).toEqual({ role: 'Agent' })
    })
  })

  // --- Successful response ---
  describe('successful response', () => {
    it('returns 200 with the upstream JSON data', async () => {
      const upstreamData = { data: { featureMapping: { enabled: true } } }
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse(upstreamData))

      const req = makeRequest({ query: '{ featureMapping }', variables: {} })
      const res = await POST(req)

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json).toEqual(upstreamData)
    })
  })

  // --- Non-ok upstream response ---
  describe('non-ok upstream response', () => {
    it('returns the upstream error JSON when response is not ok', async () => {
      const errorData = { errors: [{ message: 'Upstream error' }] }
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockResolvedValue(makeUpstreamResponse(errorData, false, 400))

      const req = makeRequest({ query: '{ test }', variables: {} })
      const res = await POST(req)

      const json = await res.json()
      expect(json).toEqual(errorData)
    })
  })

  // --- Unexpected errors ---
  describe('unexpected errors', () => {
    it('returns 500 when fetch throws', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      mockFetch.mockRejectedValue(new Error('Network failure'))

      const req = makeRequest({ query: '{ test }', variables: {} })
      const res = await POST(req)

      expect(res.status).toBe(500)
      const json = await res.json()
      expect(json.errors[0].message).toMatch(/Failed to fetch appconfig data/)
    })

    it('returns 500 when request.json() throws', async () => {
      mockGetAuthToken.mockResolvedValue('Bearer token123')
      const badReq = {
        json: jest.fn().mockRejectedValue(new Error('Bad JSON')),
      } as unknown as NextRequest

      const res = await POST(badReq)

      expect(res.status).toBe(500)
      const json = await res.json()
      expect(json.errors[0].message).toMatch(/Failed to fetch appconfig data/)
    })

    it('returns 500 when ServerTokenService.getAuthToken throws', async () => {
      mockGetAuthToken.mockRejectedValue(new Error('Token service down'))

      const req = makeRequest({ query: '{ test }', variables: {} })
      const res = await POST(req)

      expect(res.status).toBe(500)
      const json = await res.json()
      expect(json.errors[0].message).toMatch(/Failed to fetch appconfig data/)
    })
  })
})
