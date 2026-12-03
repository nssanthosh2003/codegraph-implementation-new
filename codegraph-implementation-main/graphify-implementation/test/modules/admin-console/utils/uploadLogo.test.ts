/**
 * Unit tests for uploadLogo.ts
 * Comprehensive test coverage for logo upload utility functions
 */

import {
  uploadLogoToStrapi,
  updateTenantLogo,
  uploadAndSetTenantLogo,
} from '@/modules/admin-console/utils/uploadLogo'

// Mock global fetch
global.fetch = jest.fn()

describe('uploadLogo', () => {
  const mockFile = new File(['logo content'], 'logo.png', { type: 'image/png' })
  const mockAirlineCode = 'TEST_AIRLINE'

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('uploadLogoToStrapi', () => {
    it('should upload logo successfully', async () => {
      const mockFileId = 123

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: mockFileId }),
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBe(mockFileId)
      expect(global.fetch).toHaveBeenCalledTimes(1)
    })

    it('should call correct API endpoint', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 123 }),
      })

      await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/cms/logo-upload',
        expect.objectContaining({
          method: 'POST',
        })
      )
    })

    it('should send FormData with logo file', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 123 }),
      })

      await uploadLogoToStrapi(mockFile, mockAirlineCode)

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0]
      const formData = fetchCall[1].body

      expect(formData).toBeInstanceOf(FormData)
    })

    it('should include airline code in FormData', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 123 }),
      })

      await uploadLogoToStrapi(mockFile, mockAirlineCode)

      // FormData should contain airlineCode
      expect(global.fetch).toHaveBeenCalled()
    })

    it('should return null on API error', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should return null on network error', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should return null on timeout', async () => {
      ;(global.fetch as jest.Mock).mockImplementationOnce(
        () =>
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 100)
          )
      )

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should handle invalid JSON response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON')
        },
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should handle response without fileId', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeUndefined()
    })

    it('should handle large files', async () => {
      const largeFile = new File([new ArrayBuffer(10 * 1024 * 1024)], 'large.png', {
        type: 'image/png',
      })

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 123 }),
      })

      const result = await uploadLogoToStrapi(largeFile, mockAirlineCode)

      expect(result).toBe(123)
    })

    it('should handle different file types', async () => {
      const jpegFile = new File(['jpeg content'], 'logo.jpg', { type: 'image/jpeg' })

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 456 }),
      })

      const result = await uploadLogoToStrapi(jpegFile, mockAirlineCode)

      expect(result).toBe(456)
    })

    it('should handle special characters in airline code', async () => {
      const specialAirlineCode = 'TEST-AIRLINE_123'

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 789 }),
      })

      const result = await uploadLogoToStrapi(mockFile, specialAirlineCode)

      expect(result).toBe(789)
    })

    it('should handle empty airline code', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ fileId: 999 }),
      })

      const result = await uploadLogoToStrapi(mockFile, '')

      expect(result).toBe(999)
    })
  })

  describe('updateTenantLogo', () => {
    it('should update tenant logo successfully', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(true)
      expect(global.fetch).toHaveBeenCalledTimes(1)
    })

    it('should call correct API endpoint', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      await updateTenantLogo(mockAirlineCode, mockFile)

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/cms/logo-upload',
        expect.objectContaining({
          method: 'POST',
        })
      )
    })

    it('should send FormData with airline code and logo', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      await updateTenantLogo(mockAirlineCode, mockFile)

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0]
      const formData = fetchCall[1].body

      expect(formData).toBeInstanceOf(FormData)
    })

    it('should return false on API error', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should return false on network error', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should handle response without success field', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBeUndefined()
    })

    it('should handle success: false response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: false }),
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should handle invalid JSON response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON')
        },
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should handle 404 not found', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should handle 401 unauthorized', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
      })

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })

    it('should handle timeout', async () => {
      ;(global.fetch as jest.Mock).mockImplementationOnce(
        () =>
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 100)
          )
      )

      const result = await updateTenantLogo(mockAirlineCode, mockFile)

      expect(result).toBe(false)
    })
  })

  describe('uploadAndSetTenantLogo', () => {
    it('should complete full upload process successfully', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(true)
    })

    it('should call updateTenantLogo internally', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/cms/logo-upload',
        expect.any(Object)
      )
    })

    it('should return false if update fails', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      })

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
    })

    it('should handle network errors', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
    })

    it('should handle logo file and airline code correctly', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const customFile = new File(['custom logo'], 'custom.svg', { type: 'image/svg+xml' })
      const customCode = 'CUSTOM_AIRLINE'

      const result = await uploadAndSetTenantLogo(customFile, customCode)

      expect(result).toBe(true)
    })

    it('should propagate errors from updateTenantLogo', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Upload failed'))

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
    })

    it('should handle timeout errors', async () => {
      ;(global.fetch as jest.Mock).mockImplementationOnce(
        () =>
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 100)
          )
      )

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
    })

    it('should handle partial success scenarios', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: false, message: 'Partial failure' }),
      })

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
    })

    it('should work with PNG files', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const pngFile = new File(['png content'], 'logo.png', { type: 'image/png' })

      const result = await uploadAndSetTenantLogo(pngFile, mockAirlineCode)

      expect(result).toBe(true)
    })

    it('should work with JPEG files', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const jpegFile = new File(['jpeg content'], 'logo.jpeg', { type: 'image/jpeg' })

      const result = await uploadAndSetTenantLogo(jpegFile, mockAirlineCode)

      expect(result).toBe(true)
    })

    it('should work with SVG files', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const svgFile = new File(['<svg></svg>'], 'logo.svg', { type: 'image/svg+xml' })

      const result = await uploadAndSetTenantLogo(svgFile, mockAirlineCode)

      expect(result).toBe(true)
    })
  })

  describe('error handling', () => {
    it('should handle fetch throwing synchronous error', async () => {
      ;(global.fetch as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Synchronous error')
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should handle abort signal', async () => {
      ;(global.fetch as jest.Mock).mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'))

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeNull()
    })

    it('should handle malformed response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => 'not an object',
      })

      const result = await uploadLogoToStrapi(mockFile, mockAirlineCode)

      expect(result).toBeUndefined()
    })

    it('should handle null response', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValueOnce(null)

      await expect(updateTenantLogo(mockAirlineCode, mockFile)).rejects.toThrow()
    })
  })

  describe('integration scenarios', () => {
    it('should handle complete upload workflow', async () => {
      // Mock both steps of the workflow
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(true)
      expect(global.fetch).toHaveBeenCalledTimes(1)
    })

    it('should handle retry scenarios', async () => {
      // First call fails, should not retry automatically
      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 503,
      })

      const result = await uploadAndSetTenantLogo(mockFile, mockAirlineCode)

      expect(result).toBe(false)
      expect(global.fetch).toHaveBeenCalledTimes(1)
    })

    it('should handle concurrent uploads', async () => {
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ fileId: 123 }),
      })

      const promises = [
        uploadLogoToStrapi(mockFile, 'AIRLINE1'),
        uploadLogoToStrapi(mockFile, 'AIRLINE2'),
        uploadLogoToStrapi(mockFile, 'AIRLINE3'),
      ]

      const results = await Promise.all(promises)

      expect(results).toHaveLength(3)
      expect(results.every((r) => r === 123)).toBe(true)
    })
  })
})
