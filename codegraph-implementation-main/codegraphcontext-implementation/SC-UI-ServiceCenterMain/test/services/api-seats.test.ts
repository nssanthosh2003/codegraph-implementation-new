// Mock next/server before any route imports
const mockJsonFn = jest.fn()
jest.mock('next/server', () => {
  const json = (data: any, init?: { status?: number }) => ({
    _data: data,
    status: init?.status ?? 200,
    json: async () => data,
  })
  mockJsonFn.mockImplementation(json)
  return {
    NextRequest: jest.fn(),
    NextResponse: { json },
  }
})

import { POST as addSeatPOST } from '@/app/api/add-seat/route'
import { POST as addSeatServicesPOST } from '@/app/api/add-seat-and-services/route'
import { POST as deleteSeatPOST } from '@/app/api/deleteseat/route'
import { POST as updateSeatPOST } from '@/app/api/updateseat/route'
import { getToken } from 'next-auth/jwt'

// ── shared mock ──────────────────────────────────────────────────────────────
const mockGetToken = getToken as jest.Mock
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
const failRes = (status = 400, body = 'error') => ({
  ok: false, status,
  json: jest.fn().mockResolvedValue({ message: body }),
  text: jest.fn().mockResolvedValue(body),
})

const ENV = {
  API_BASE_URL: 'https://api.test',
  ADD_SEAT_AND_SERVICES_API_URL: '/seat',
}

// ── add-seat ─────────────────────────────────────────────────────────────────
describe('POST /api/add-seat', () => {
  beforeEach(() => { jest.clearAllMocks(); process.env = { ...process.env, ...ENV } })

  it('returns 400 for unsupported mutation', async () => {
    const res = await addSeatPOST(makeReq({ query: 'mutation other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
    expect((await res.json()).errors[0].message).toBe('Mutation not supported')
  })

  it('returns 401 when token is missing', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await addSeatPOST(makeReq({ query: 'mutation addSeat {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 500 when env URL contains undefined', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    process.env.API_BASE_URL = 'undefined'
    process.env.ADD_SEAT_AND_SERVICES_API_URL = 'undefined'
    const res = await addSeatPOST(makeReq({ query: 'mutation addSeat {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 200 with upstream data on success', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockResolvedValue(okJson({ data: { addSeat: { id: '1' } } }))
    const res = await addSeatPOST(makeReq({ query: 'mutation addSeat {}', variables: {} }) as any)
    expect(res.status).toBe(200)
    expect((await res.json()).data.addSeat.id).toBe('1')
  })

  it('returns 500 when upstream fetch fails', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockResolvedValue(failRes(500))
    const res = await addSeatPOST(makeReq({ query: 'mutation addSeat {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 500 on unexpected throw', async () => {
    mockGetToken.mockRejectedValue(new Error('boom'))
    const res = await addSeatPOST(makeReq({ query: 'mutation addSeat {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── add-seat-and-services ────────────────────────────────────────────────────
describe('POST /api/add-seat-and-services', () => {
  beforeEach(() => { jest.clearAllMocks(); process.env = { ...process.env, ...ENV } })

  it('returns 400 for unsupported query', async () => {
    const res = await addSeatServicesPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing for addSeatServices', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 401 when token is missing for deleteSeatServices', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation deleteSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 500 when API_BASE_URL is missing', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    delete process.env.API_BASE_URL
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 500 when ADD_SEAT_AND_SERVICES_API_URL is missing', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    delete process.env.ADD_SEAT_AND_SERVICES_API_URL
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 200 on successful addSeatServices', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 }) // HEAD connectivity test
      .mockResolvedValueOnce(okJson({ data: { addSeatServices: { errors: [] } } }))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 400 when response has top-level GraphQL errors', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 })
      .mockResolvedValueOnce(okJson({ errors: [{ message: 'gql error' }] }))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 400 when response has nested addSeatServices errors', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 })
      .mockResolvedValueOnce(okJson({ data: { addSeatServices: { errors: [{ code: 'ERR' }] } } }))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 504 on AbortError', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 })
      .mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(504)
  })

  it('returns 503 on ECONNREFUSED', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 })
      .mockRejectedValueOnce(new Error('ECONNREFUSED'))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(503)
  })

  it('returns 504 on UND_ERR_CONNECT_TIMEOUT', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 0 })
      .mockRejectedValueOnce(new Error('UND_ERR_CONNECT_TIMEOUT'))
    const res = await addSeatServicesPOST(makeReq({ query: 'mutation addSeatServices {}', variables: {} }) as any)
    expect(res.status).toBe(504)
  })
})

// ── deleteseat ───────────────────────────────────────────────────────────────
describe('POST /api/deleteseat', () => {
  beforeEach(() => { jest.clearAllMocks(); process.env = { ...process.env, ...ENV } })

  it('returns 400 for unsupported query', async () => {
    const res = await deleteSeatPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing for deleteSeatMap', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await deleteSeatPOST(makeReq({ query: 'mutation deleteSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 401 when token is missing for updateSeat', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await deleteSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 200 on success', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockResolvedValue(okJson({ data: {} }))
    const res = await deleteSeatPOST(makeReq({ query: 'mutation deleteSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 500 when upstream fails', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockResolvedValue(failRes(500))
    const res = await deleteSeatPOST(makeReq({ query: 'mutation deleteSeatMap {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})

// ── updateseat ───────────────────────────────────────────────────────────────
describe('POST /api/updateseat', () => {
  beforeEach(() => { jest.clearAllMocks(); process.env = { ...process.env, ...ENV } })

  it('returns 400 for unsupported query', async () => {
    const res = await updateSeatPOST(makeReq({ query: 'query other {}', variables: {} }) as any)
    expect(res.status).toBe(400)
  })

  it('returns 401 when token is missing', async () => {
    mockGetToken.mockResolvedValue(null)
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(401)
  })

  it('returns 500 when API_BASE_URL is missing', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    delete process.env.API_BASE_URL
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })

  it('returns 200 on success', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockResolvedValue(okJson({ data: { updateSeat: { id: '1' } } }))
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(200)
  })

  it('returns 504 on AbortError', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockRejectedValue(Object.assign(new Error('aborted'), { name: 'AbortError' }))
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(504)
  })

  it('returns 503 on ECONNREFUSED', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockRejectedValue(new Error('ECONNREFUSED'))
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(503)
  })

  it('returns 504 on UND_ERR_CONNECT_TIMEOUT', async () => {
    mockGetToken.mockResolvedValue({ microsoftJWT: 'tok' })
    mockFetch.mockRejectedValue(new Error('UND_ERR_CONNECT_TIMEOUT'))
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(504)
  })

  it('returns 500 on generic error', async () => {
    mockGetToken.mockRejectedValue(new Error('boom'))
    const res = await updateSeatPOST(makeReq({ query: 'mutation updateSeat {}', variables: {} }) as any)
    expect(res.status).toBe(500)
  })
})
