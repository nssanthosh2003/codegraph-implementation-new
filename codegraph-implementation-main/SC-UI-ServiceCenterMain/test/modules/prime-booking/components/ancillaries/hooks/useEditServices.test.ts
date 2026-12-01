import { act, renderHook, waitFor } from '@testing-library/react'
import { useEditServices } from '@/modules/prime-booking/components/ancillaries/hooks/useEditServices'
import {
  editPostOrderServicesCatalogue,
  editServicesCatalogue,
} from '@/modules/prime-booking/components/ancillaries/service/ancillary.edit.service'

jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.edit.service', () => ({
  editServicesCatalogue: jest.fn(),
  editPostOrderServicesCatalogue: jest.fn(),
}))

const setUiLocked = jest.fn()

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({
      setUiLocked,
    })),
  },
}))

const mockEditServicesCatalogue = editServicesCatalogue as jest.MockedFunction<typeof editServicesCatalogue>
const mockEditPostOrderServicesCatalogue = editPostOrderServicesCatalogue as jest.MockedFunction<typeof editPostOrderServicesCatalogue>

describe('useEditServices', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('calls checkout edit service in create-order flow and toggles loading state', async () => {
    mockEditServicesCatalogue.mockResolvedValue({ ok: true } as any)
    const { result } = renderHook(() => useEditServices())

    let response: any
    await act(async () => {
      response = await result.current.editServices('CHK1', [{ id: 'S1' }] as any, [{ id: 'S2' }] as any)
    })

    expect(response).toEqual({ ok: true })
    expect(mockEditServicesCatalogue).toHaveBeenCalledWith('CHK1', [{ id: 'S1' }], [{ id: 'S2' }])
    expect(mockEditPostOrderServicesCatalogue).not.toHaveBeenCalled()
    expect(setUiLocked).toHaveBeenNthCalledWith(1, true)
    expect(setUiLocked).toHaveBeenLastCalledWith(false)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('calls post-order edit service when order id is provided', async () => {
    mockEditPostOrderServicesCatalogue.mockResolvedValue({ ok: true } as any)
    const { result } = renderHook(() => useEditServices())

    await act(async () => {
      await result.current.editServices(
        'CHK1',
        [{ id: 'S1' }] as any,
        [{ id: 'S2' }] as any,
        'ORD1',
        'TOKEN1',
        'Doe',
      )
    })

    expect(mockEditPostOrderServicesCatalogue).toHaveBeenCalledWith(
      'ORD1',
      [{ id: 'S1' }],
      [{ id: 'S2' }],
      'TOKEN1',
      'Doe',
    )
  })

  it('captures errors and unlocks the UI when the request fails', async () => {
    const error = new Error('edit failed')
    mockEditServicesCatalogue.mockRejectedValue(error)
    const { result } = renderHook(() => useEditServices())

    await act(async () => {
      await expect(result.current.editServices('CHK1', [] as any, [] as any)).rejects.toThrow('edit failed')
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBe(error)
      expect(setUiLocked).toHaveBeenLastCalledWith(false)
    })
  })
})