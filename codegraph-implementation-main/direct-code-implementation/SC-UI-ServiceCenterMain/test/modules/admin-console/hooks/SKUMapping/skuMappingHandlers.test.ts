/**
 * Unit tests for skuMappingHandlers.ts (extracted from useSKUMappingData)
 */

import {
  saveSKURow,
  updateSKUOptions,
  downloadSKUData,
  type SaveRowContext,
  type UpdateOptionsContext,
  type DownloadContext,
} from '@/modules/admin-console/hooks/SKUMapping/skuMappingHandlers'

jest.mock('@/modules/admin-console/utils/SKUMapping', () => ({
  validateSKUData: jest.fn(() => null),
  validateSKUCreateInput: jest.fn(() => null),
  checkTypeExists: jest.fn(() => false),
  checkCategoryExists: jest.fn(() => false),
  createDelay: jest.fn(() => Promise.resolve()),
}))

jest.mock('@/modules/admin-console/utils/SKUMapping/skuMappingInputBuilders', () => ({
  buildSKUCreateInput: jest.fn((row: any) => ({ ...row, _built: true })),
  buildSKUUpdateInput: jest.fn((existing: any, row: any) => ({ ...existing, ...row, _updated: true })),
  findExistingSKU: jest.fn(() => null),
  buildSKUTypeInput: jest.fn((type: string) => ({ type })),
  buildSKUCategoryInput: jest.fn((type: string, cat: string) => ({ type, cat })),
  processSKUHierarchyData: jest.fn(() => null),
  processNamesFromHierarchy: jest.fn((row: any) => ({ skuType: row.sku_type, skuCategory: row.sku_category })),
}))

jest.mock('@/modules/admin-console/utils/excelUtils', () => ({
  exportToExcel: jest.fn(),
}))

import { validateSKUData, checkTypeExists, checkCategoryExists } from '@/modules/admin-console/utils/SKUMapping'
import { findExistingSKU, processSKUHierarchyData } from '@/modules/admin-console/utils/SKUMapping/skuMappingInputBuilders'
import { exportToExcel } from '@/modules/admin-console/utils/excelUtils'

const makeCtx = (overrides: Partial<SaveRowContext> = {}): SaveRowContext => ({
  skuData: [],
  skuTypes: [],
  skuCategories: [],
  hierarchyData: {},
  hierarchyDataRef: { current: {} } as any,
  setIsCreating: jest.fn(),
  createSku: jest.fn().mockResolvedValue({ data: { createSku: { id: '1' } } }),
  updateSku: jest.fn().mockResolvedValue({ data: { updateSku: { id: '1' } } }),
  createSkuTypeService: jest.fn().mockResolvedValue({ data: { createSkuType: { id: 't1' } } }),
  createSkuCategoryService: jest.fn().mockResolvedValue({ data: { createSkucategory: { id: 'c1' } } }),
  refetchAllData: jest.fn(),
  ...overrides,
})

const baseRow = { sku_type: 'BAGGAGE', sku_category: 'EXTRA', code: 'BAG001', description: 'Baggage' }

describe('saveSKURow', () => {
  beforeEach(() => jest.clearAllMocks())

  it('throws when validation fails', async () => {
    ;(validateSKUData as jest.Mock).mockReturnValueOnce('SKU code required')
    await expect(saveSKURow('', baseRow, null, makeCtx())).rejects.toThrow('SKU code required')
  })

  it('calls setIsCreating(true) then setIsCreating(false) on success', async () => {
    const ctx = makeCtx()
    await saveSKURow('NEW', baseRow, null, ctx)
    expect(ctx.setIsCreating).toHaveBeenCalledWith(true)
    expect(ctx.setIsCreating).toHaveBeenCalledWith(false)
  })

  it('creates new SKU when no existing SKU found', async () => {
    const ctx = makeCtx()
    await saveSKURow('NEW', baseRow, null, ctx)
    expect(ctx.createSku).toHaveBeenCalled()
    expect(ctx.refetchAllData).toHaveBeenCalled()
  })

  it('updates existing SKU when found', async () => {
    ;(findExistingSKU as jest.Mock).mockReturnValueOnce({ code: 'BAG001' })
    const ctx = makeCtx()
    await saveSKURow('BAG001', baseRow, null, ctx)
    expect(ctx.updateSku).toHaveBeenCalled()
    expect(ctx.createSku).not.toHaveBeenCalled()
  })

  it('creates type when type does not exist', async () => {
    ;(checkTypeExists as jest.Mock).mockReturnValueOnce(false)
    const ctx = makeCtx()
    await saveSKURow('NEW', baseRow, null, ctx)
    expect(ctx.createSkuTypeService).toHaveBeenCalled()
  })

  it('skips type creation when type already exists', async () => {
    ;(checkTypeExists as jest.Mock).mockReturnValueOnce(true)
    const ctx = makeCtx()
    await saveSKURow('NEW', baseRow, null, ctx)
    expect(ctx.createSkuTypeService).not.toHaveBeenCalled()
  })

  it('creates category when category does not exist', async () => {
    ;(checkCategoryExists as jest.Mock).mockReturnValueOnce(false)
    const ctx = makeCtx()
    await saveSKURow('NEW', baseRow, null, ctx)
    expect(ctx.createSkuCategoryService).toHaveBeenCalled()
  })

  it('handles type creation failure with error', async () => {
    ;(checkTypeExists as jest.Mock).mockReturnValueOnce(false)
    const ctx = makeCtx({
      createSkuTypeService: jest.fn().mockRejectedValue(new Error('Type API error')),
    })
    await expect(saveSKURow('NEW', baseRow, null, ctx)).rejects.toThrow('Type creation failed')
    expect(ctx.setIsCreating).toHaveBeenCalledWith(false)
  })

  it('handles SKU creation failure with error', async () => {
    const ctx = makeCtx({
      createSku: jest.fn().mockRejectedValue(new Error('SKU API error')),
    })
    await expect(saveSKURow('NEW', baseRow, null, ctx)).rejects.toThrow('SKU creation failed')
    expect(ctx.setIsCreating).toHaveBeenCalledWith(false)
  })

  it('handles update failure with error', async () => {
    ;(findExistingSKU as jest.Mock).mockReturnValueOnce({ code: 'BAG001' })
    const ctx = makeCtx({
      updateSku: jest.fn().mockRejectedValue(new Error('Update error')),
    })
    await expect(saveSKURow('BAG001', baseRow, null, ctx)).rejects.toThrow('SKU update failed')
  })
})

describe('updateSKUOptions', () => {
  beforeEach(() => jest.clearAllMocks())

  const makeOptCtx = (): UpdateOptionsContext => ({
    hierarchyData: {},
    hierarchyDataRef: { current: {} } as any,
    setHierarchyData: jest.fn(),
    createSkuTypeService: jest.fn().mockResolvedValue({}),
    createSkuCategoryService: jest.fn().mockResolvedValue({}),
    refetchAllData: jest.fn(),
  })

  it('does nothing when processSKUHierarchyData returns null', async () => {
    ;(processSKUHierarchyData as jest.Mock).mockReturnValueOnce(null)
    const ctx = makeOptCtx()
    await updateSKUOptions('sku_type', [], ctx)
    expect(ctx.setHierarchyData).not.toHaveBeenCalled()
  })

  it('updates hierarchyData for sku_type without calling backend', async () => {
    ;(processSKUHierarchyData as jest.Mock).mockReturnValueOnce({ key: 'type_BAGGAGE', data: { code: 'BAGGAGE', name: 'Baggage' } })
    const ctx = makeOptCtx()
    await updateSKUOptions('sku_type', [{ value: 'BAGGAGE', label: 'Baggage' }], ctx)
    expect(ctx.createSkuTypeService).not.toHaveBeenCalled()
    expect(ctx.refetchAllData).not.toHaveBeenCalled()
    expect(ctx.setHierarchyData).toHaveBeenCalled()
  })

  it('updates hierarchyData for sku_category without calling backend', async () => {
    ;(processSKUHierarchyData as jest.Mock).mockReturnValueOnce({ key: 'category_EXTRA', data: { code: 'EXTRA', name: 'Extra' } })
    const ctx = makeOptCtx()
    await updateSKUOptions('sku_category', [{ value: 'EXTRA', label: 'Extra', parentValue: 'BAGGAGE' }], ctx)
    expect(ctx.createSkuCategoryService).not.toHaveBeenCalled()
    expect(ctx.refetchAllData).not.toHaveBeenCalled()
    expect(ctx.setHierarchyData).toHaveBeenCalled()
  })

  it('does not throw when sku_type is added (no backend call to fail)', async () => {
    ;(processSKUHierarchyData as jest.Mock).mockReturnValueOnce({ key: 'type_X', data: { code: 'X' } })
    const ctx = makeOptCtx()
    await expect(updateSKUOptions('sku_type', [{ value: 'X', label: 'X' }], ctx)).resolves.not.toThrow()
  })
})

describe('downloadSKUData', () => {
  beforeEach(() => jest.clearAllMocks())

  const makeDownloadCtx = (overrides: Partial<DownloadContext> = {}): DownloadContext => ({
    skuData: [],
    setUploadProgress: jest.fn(),
    ...overrides,
  })

  it('shows "No data to export" when skuData is empty', () => {
    jest.useFakeTimers()
    const ctx = makeDownloadCtx()
    downloadSKUData(ctx)
    expect(ctx.setUploadProgress).toHaveBeenCalledWith('No data to export')
    jest.runAllTimers()
    expect(ctx.setUploadProgress).toHaveBeenCalledWith(null)
    jest.useRealTimers()
  })

  it('calls exportToExcel with correct columns', () => {
    const ctx = makeDownloadCtx({
      skuData: [{ code: 'B1', description: 'Bag', sku_type: 'BAG', sku_category: 'EXTRA', passengerTypeCodes: ['ADT'], ranking: 1, level: 1, is_enabled: true, is_quick_action: false }],
    })
    downloadSKUData(ctx)
    expect(exportToExcel).toHaveBeenCalledWith(
      expect.any(Array),
      'sku_mapping_export',
      expect.arrayContaining([
        expect.objectContaining({ key: 'code', header: 'SKU Code' }),
        expect.objectContaining({ key: 'sku_type', header: 'Type' }),
      ])
    )
  })

  it('joins passengerTypeCodes array as comma-separated string', () => {
    const ctx = makeDownloadCtx({
      skuData: [{ code: 'B1', description: 'Bag', sku_type: 'BAG', sku_category: 'EXTRA', passengerTypeCodes: ['ADT', 'CHD'], ranking: 1, level: 1, is_enabled: true, is_quick_action: false }],
    })
    downloadSKUData(ctx)
    const exportData = (exportToExcel as jest.Mock).mock.calls[0][0]
    expect(exportData[0].passengerTypeCodes).toBe('ADT, CHD')
  })

  it('shows "Export successful" after successful export', () => {
    jest.useFakeTimers()
    const ctx = makeDownloadCtx({ skuData: [{ code: 'B1' }] })
    downloadSKUData(ctx)
    expect(ctx.setUploadProgress).toHaveBeenCalledWith('Export successful')
    jest.runAllTimers()
    expect(ctx.setUploadProgress).toHaveBeenCalledWith(null)
    jest.useRealTimers()
  })

  it('shows "Export failed" when exportToExcel throws', () => {
    jest.useFakeTimers()
    ;(exportToExcel as jest.Mock).mockImplementationOnce(() => { throw new Error('export error') })
    const ctx = makeDownloadCtx({ skuData: [{ code: 'B1' }] })
    downloadSKUData(ctx)
    expect(ctx.setUploadProgress).toHaveBeenCalledWith('Export failed')
    jest.runAllTimers()
    expect(ctx.setUploadProgress).toHaveBeenCalledWith(null)
    jest.useRealTimers()
  })
})
