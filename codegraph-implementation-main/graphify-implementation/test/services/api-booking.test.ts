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

import { POST as checkoutPOST } from '@/app/api/checkout-initiate/route'
import { POST as graphqlPOST } from '@/app/api/graphql/route'
import { POST as orderConfirmPOST } from '@/app/api/order-confirmation/route'
import { POST as orderRetrievePOST } from '@/app/api/order-retrieve/route'

// ── shared mock ──────────────────────────────────────────────────────────────
const mockGetAuthToken = jest.fn()
jest.mock('@/shared/services/token/serverTokenService', () => ({
  ServerTokenService: { getAuthToken: (...a: any[]) => mockGetAuthToken(...a) },
}))

const mockFetch = jest.fn()
global.fetch = mockFetch

const makeReq = (body: object) => ({
  json: jest.fn().mockResolvedValue(body),
  cookies: { get: jest.fn().mockReturnValue(null) },
  headers: { get: jest.fn().mockReturnValue(null) },
})

const okJson = (data: object) => ({
  ok: true, status: 200,
  json: jest.fn().mockResolvedValue(data),
  text: jest.fn().mockResolvedValue(JSON.stringify(data)),
})
const failRes = (status = 400, body = 'upstream error') => ({
  ok: false, status,
  json: jest.fn().mockResolvedValue({ message: body }),
  text: jest.fn().mockResolvedValue(body),
})

// ── checkout-initiate ────────────────────────────────────────────────────────
describe('POST /api/checkout-initiate', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.CHECKOUT_INITIATE_API_URL = '/checkout'
  })

  it('returns 400 for unsupported mutation', async () => {
    const res = await checkoutPOST(makeReq({ query: 'mutation other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
    expect((await res.json()).errors[0].message).toBe('Mutation not supported')
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await checkoutPOST(makeReq({ query: 'mutation InitateCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with upstream data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { InitateCheckout: { checkoutId: 'abc' } } }))
    const res = await checkoutPOST(makeReq({ query: 'mutation InitateCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(200)
    expect((await res.json()).data.InitateCheckout.checkoutId).toBe('abc')
  })

  it('returns 500 when upstream fetch fails', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(500))
    const res = await checkoutPOST(makeReq({ query: 'mutation InitateCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await checkoutPOST(makeReq({ query: 'mutation InitateCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('sends Authorization header with token', async () => {
    mockGetAuthToken.mockResolvedValue('Bearer tok123')
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    await checkoutPOST(makeReq({ query: 'mutation InitateCheckout {}', variables: {} }) as any)
    expect(mockFetch.mock.calls[0][1].headers['Authorization']).toBe('Bearer tok123')
  })
})

// ── graphql (flight-search) ──────────────────────────────────────────────────
describe('POST /api/graphql', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.FLIGHT_API_URL = '/flights'
  })

  it('returns 400 for unsupported query', async () => {
    const res = await graphqlPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
    expect((await res.json()).errors[0].message).toBe('Query not supported')
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await graphqlPOST(makeReq({ query: 'query getOffers {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 with flight data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { getOffers: [] } }))
    const res = await graphqlPOST(makeReq({ query: 'query getOffers {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(422, 'unprocessable'))
    const res = await graphqlPOST(makeReq({ query: 'query getOffers {}', variables: {} }) as any)
    expect(res.status).toBe(422)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('network'))
    const res = await graphqlPOST(makeReq({ query: 'query getOffers {}', variables: {} }) as any)
    expect(res.status).toBe(500)
    expect((await res.json()).errors[0].message).toMatch(/Failed to fetch flight data/)
  })
})

// ── order-confirmation ───────────────────────────────────────────────────────
describe('POST /api/order-confirmation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.CHECKOUT_CONFIRM_API_URL = '/confirm'
  })

  it('returns 400 when query is missing', async () => {
    const res = await orderConfirmPOST(makeReq({ variables: {} }) as any)
    expect(res.status).toBe(400)
    expect((await res.json()).errors[0].message).toBe('Missing GraphQL query')
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await orderConfirmPOST(makeReq({ query: 'mutation ConfirmCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 500 when env URL contains undefined', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    process.env.API_BASE_URL = 'undefined'
    process.env.CHECKOUT_CONFIRM_API_URL = 'undefined'
    const res = await orderConfirmPOST(makeReq({ query: 'mutation ConfirmCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 200 with confirmation data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { ConfirmCheckout: { id: 'ord1' } } }))
    const res = await orderConfirmPOST(makeReq({ query: 'mutation ConfirmCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(200)
    expect((await res.json()).data.ConfirmCheckout.id).toBe('ord1')
  })

  it('returns upstream status on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(503))
    const res = await orderConfirmPOST(makeReq({ query: 'mutation ConfirmCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(503)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await orderConfirmPOST(makeReq({ query: 'mutation ConfirmCheckout {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── order-retrieve ───────────────────────────────────────────────────────────
describe('POST /api/order-retrieve', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.API_BASE_URL = 'https://api.test'
    process.env.ORDER_RETRIEVE_API_URL = '/retrieve'
  })

  it('returns 400 when query is missing', async () => {
    const res = await orderRetrievePOST(makeReq({ variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing', async () => {
    mockGetAuthToken.mockResolvedValue(null)
    const res = await orderRetrievePOST(makeReq({ query: 'query retrieveOrder {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 500 when env URL contains undefined', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    process.env.API_BASE_URL = 'undefined'
    process.env.ORDER_RETRIEVE_API_URL = 'undefined'
    const res = await orderRetrievePOST(makeReq({ query: 'query retrieveOrder {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 200 with order data on success', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(okJson({ data: { retrieveOrder: { id: 'ord1' } } }))
    const res = await orderRetrievePOST(makeReq({ query: 'query retrieveOrder {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns upstream status on non-ok response', async () => {
    mockGetAuthToken.mockResolvedValue('tok')
    mockFetch.mockResolvedValue(failRes(404))
    const res = await orderRetrievePOST(makeReq({ query: 'query retrieveOrder {}', variables: {} }) as any)
    expect(res.status).toBe(404)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetAuthToken.mockRejectedValue(new Error('boom'))
    const res = await orderRetrievePOST(makeReq({ query: 'query retrieveOrder {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})
