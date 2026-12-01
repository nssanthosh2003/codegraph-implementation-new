// Mock next/server before any route imports
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    json: (data: any, init?: { status?: number }) => ({
      _data: data,
      status: init?.status ?? 200,
      json: async () => data,
    }),
  },
}))

import { POST as passengersPOST } from '@/app/api/passengers/route'
import { POST as oneShotCartPOST } from '@/app/api/one-shot-cart/route'
import { POST as retrieveCartPOST } from '@/app/api/retrieve-cart/route'
import { POST as rbacPOST } from '@/app/api/rbac/route'
import { GET as searchpanelGET, POST as searchpanelPOST } from '@/app/api/searchpanel/route'
import { POST as seatMapPOST } from '@/app/api/seat-map/route'
import { POST as servicesPOST } from '@/app/api/services/route'

// ── shared mock ──────────────────────────────────────────────────────────────
const mockGetAuthToken = jest.fn()
jest.mock('@/shared/services/token/serverTokenService', () => ({
  ServerTokenService: { getAuthToken: (...a: any[]) => mockGetAuthToken(...a) },
}))
jest.mock('@/shared/services/one-shot-cart/api.models', () => ({}), { virtual: true })
jest.mock('@/shared/services/retrieveCart/api.models', () => ({}), { virtual: true })
jest.mock('@/shared/services/passengers/types', () => ({}), { virtual: true })

const mockFetch = jest.fn()
global.fetch = mockFetch

const makeReq = (body: object) => ({
  json: jest.fn().mockResolvedValue(body),
  cookies: { get: jest.fn().mockReturnValue(null) },
  headers: { get: jest.fn().mockReturnValue(null) },
  nextUrl: { protocol: 'http:' },
})

const okJson = (data: object) => ({
  ok: true, status: 200,
  json: jest.fn().mockResolvedValue(data),
  text: jest.fn().mockResolvedValue(JSON.stringify(data)),
})
const failRes = (status = 400, body = 'error') => ({
  ok: false, status,
  json: jest.fn().mockResolvedValue({ errors: [{ message: body }] }),
  text: jest.fn().mockResolvedValue(body),
})

// ── passengers ───────────────────────────────────────────────────────────────
describe('POST /api/passengers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.PASSENGER_API_URL = '/passengers'
  })

  it('returns 200 with passenger data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { passengers: [] } }))
    const res = await passengersPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status and error on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(422))
    const res = await passengersPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(422)
    expect((await res.json()).error).toBeDefined()
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await passengersPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(500)
    expect((await res.json()).error.message).toBe('boom')
  })

  it('sends Authorization header with token', async () => {
    mockGetAuthToken.mockResolvedValue('Bearer tok')
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    await passengersPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(mockFetch.mock.calls[0][1].headers['Authorization']).toBe('Bearer tok')
  })
})

// ── one-shot-cart ────────────────────────────────────────────────────────────
describe('POST /api/one-shot-cart', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.ONE_SHOT_CART_API_URL = '/cart'
  })

  it('returns 200 with cart data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { createCart: { id: 'c1' } } }))
    const res = await oneShotCartPOST(makeReq({ query: 'mutation createCart {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status and error payload on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(400))
    const res = await oneShotCartPOST(makeReq({ query: 'mutation createCart {}', variables: {} }) as any)
    expect(res.status).toBe(400)
    expect((await res.json()).error).toBeDefined()
  })

  it('returns 500 with error message on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('network'))
    const res = await oneShotCartPOST(makeReq({ query: 'mutation createCart {}', variables: {} }) as any)
    expect(res.status).toBe(500)
    expect((await res.json()).error.message).toBe('network')
  })
})

// ── retrieve-cart ────────────────────────────────────────────────────────────
describe('POST /api/retrieve-cart', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.RETRIEVE_CART_API_URL = '/cart'
  })

  it('returns 200 with cart data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { cart: { id: 'c1' } } }))
    const res = await retrieveCartPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(404))
    const res = await retrieveCartPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(404)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await retrieveCartPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── rbac ─────────────────────────────────────────────────────────────────────
describe('POST /api/rbac', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.ROLE_PERMISSIONS_API_URL = '/rbac'
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await rbacPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with rbac data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { roles: [] } }))
    const res = await rbacPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 500 when upstream is non-ok', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(500))
    const res = await rbacPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('sanitises Next.js params objects in variables', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    const variables = { role: { params: { role: 'Agent' }, searchParams: {} } }
    await rbacPOST(makeReq({ query: 'query {}', variables }) as any)
    const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(sentBody.variables.role).toBe('Agent')
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await rbacPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── searchpanel GET ──────────────────────────────────────────────────────────
describe('GET /api/searchpanel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.SEARCHPANEL_API_URL = '/searchpanel'
    process.env.NEXT_PUBLIC_AIRLINECODE = 'QR'
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await searchpanelGET(makeReq({}) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with search panel data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { getSearchPanelData: {} } }))
    const res = await searchpanelGET(makeReq({}) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(503))
    const res = await searchpanelGET(makeReq({}) as any)
    expect(res.status).toBe(503)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await searchpanelGET(makeReq({}) as any)
    expect(res.status).toBe(500)
  })

  it('sends airlinecode from env in request body', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    await searchpanelGET(makeReq({}) as any)
    const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(sentBody.variables.airlinecode).toBe('QR')
  })
})

// ── searchpanel POST ─────────────────────────────────────────────────────────
describe('POST /api/searchpanel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.SEARCHPANEL_API_URL = '/searchpanel'
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await searchpanelPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    const res = await searchpanelPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 500 when upstream fails', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(500))
    const res = await searchpanelPOST(makeReq({ query: 'query {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── seat-map ─────────────────────────────────────────────────────────────────
describe('POST /api/seat-map', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.SEATMAP_API_URL = '/seatmap'
  })

  it('returns 400 for unsupported query', async () => {
    const res = await seatMapPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await seatMapPOST(makeReq({ query: 'query getSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with seat map data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { getSeatMap: {} } }))
    const res = await seatMapPOST(makeReq({ query: 'query getSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 500 when upstream fails', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(500))
    const res = await seatMapPOST(makeReq({ query: 'query getSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await seatMapPOST(makeReq({ query: 'query getSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── services ─────────────────────────────────────────────────────────────────
describe('POST /api/services', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.SERVICES_API_URL = '/services'
  })

  it('returns 400 for unsupported query', async () => {
    const res = await servicesPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await servicesPOST(makeReq({ query: 'query getServicesCatalogue {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with services data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { getServicesCatalogue: { connections: [] } } }))
    const res = await servicesPOST(makeReq({ query: 'query getServicesCatalogue {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 500 when upstream fails', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(500))
    const res = await servicesPOST(makeReq({ query: 'query getServicesCatalogue {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await servicesPOST(makeReq({ query: 'query getServicesCatalogue {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})
