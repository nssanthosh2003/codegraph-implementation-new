/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET as getHealth } from '@/app/api/health/route'
import { GET as getHealthStatus } from '@/app/api/health/status/route'

const mockFetch = jest.fn()
global.fetch = mockFetch

const makeRequest = (traceId = '') => new NextRequest('http://localhost/api/health', {
  headers: traceId ? { 'x-trace-id': traceId } : undefined,
})

const upstreamResponse = (data: unknown, status = 200) => ({
  status,
  json: jest.fn().mockResolvedValue(data),
})

describe('GET /api/health', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    process.env = {
      ...originalEnv,
      HEALTHCHECK_BASE_URL: 'https://health.example.com',
      HEALTHCHECK_API_URL: '/healthcheck',
    }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  it('returns 500 when the common healthcheck Function App is not configured', async () => {
    delete process.env.HEALTHCHECK_BASE_URL
    delete process.env.API_BASE_URL

    const response = await getHealth(makeRequest())

    expect(response.status).toBe(500)
    await expect(response.json()).resolves.toEqual({
      error: 'API_BASE_URL or HEALTHCHECK_API_URL is not configured',
    })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('calls the common healthcheck Function App and forwards the trace ID', async () => {
    const payload = { healthy: true, results: [] }
    mockFetch.mockResolvedValue(upstreamResponse(payload))

    const response = await getHealth(makeRequest('trace-123'))

    expect(mockFetch).toHaveBeenCalledWith('https://health.example.com/healthcheck', {
      method: 'GET',
      headers: { 'X-Trace-Id': 'trace-123' },
      cache: 'no-store',
    })
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual(payload)
  })

  it('preserves the common healthcheck Function App status and payload', async () => {
    const payload = { healthy: false, results: [] }
    mockFetch.mockResolvedValue(upstreamResponse(payload, 503))

    const response = await getHealth(makeRequest())

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual(payload)
  })

  it('returns 502 when the common healthcheck Function App cannot be reached', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    mockFetch.mockRejectedValue(new Error('network failure'))

    const response = await getHealth(makeRequest())

    expect(response.status).toBe(502)
    await expect(response.json()).resolves.toEqual({
      error: 'Unable to reach the healthcheck service',
    })
    consoleError.mockRestore()
  })
})

describe('GET /api/health/status', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.HEALTHCHECK_BASE_URL = 'https://health.example.com'
    process.env.HEALTHCHECK_API_URL = '/healthcheck'
  })

  it('maps aggregate Function App results into the UI health model', async () => {
    mockFetch.mockResolvedValue(upstreamResponse({
      checkedAt: '2026-10-29T10:00:00.000Z',
      results: [
        { application: 'App Config', status: 'Healthy', responseTimeMs: 12 },
        { application: 'Token', status: 'Reachable (Access Restricted - HTTP 401)' },
        { application: 'Seat Map', status: 'Unhealthy (HTTP 503)', responseTimeMs: 30 },
        { application: 'Unused', status: 'Not Configured' },
      ],
    }, 503))

    const response = await getHealthStatus(makeRequest())

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({
      timestamp: '2026-10-29T10:00:00.000Z',
      overallHealth: 'Degraded',
      summary: {
        totalServices: 3,
        healthyServices: 2,
        unhealthyServices: 1,
        healthPercentage: 66.7,
      },
      services: [
        {
          name: 'App Config',
          status: 'Healthy',
          statusValue: 1,
          responseTimeMs: 12,
          failureReason: '',
        },
        {
          name: 'Token',
          status: 'Healthy',
          statusValue: 1,
          responseTimeMs: 0,
          failureReason: '',
        },
        {
          name: 'Seat Map',
          status: 'Unhealthy',
          statusValue: 0,
          responseTimeMs: 30,
          failureReason: 'HTTP 503',
        },
      ],
    })
  })

  it('returns a non-aggregate response unchanged', async () => {
    mockFetch.mockResolvedValue(upstreamResponse({ error: 'service unavailable' }, 502))

    const response = await getHealthStatus(makeRequest())

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ error: 'service unavailable' })
  })
})