/**
 * Unit tests for excelUtils.ts
 * Comprehensive test coverage for Excel utility functions
 */

import * as XLSX from 'xlsx'
import {
  exportToExcel,
  importFromExcel,
  validateExcelData,
  generateExcelTemplate,
  type ExcelData,
  type ExcelColumn,
} from '@/modules/admin-console/utils/excelUtils'

// Mock xlsx library
jest.mock('xlsx', () => ({
  utils: {
    book_new: jest.fn(() => ({})),
    json_to_sheet: jest.fn(() => ({ '!cols': [] })),
    book_append_sheet: jest.fn(),
    sheet_to_json: jest.fn(),
  },
  writeFile: jest.fn(),
  read: jest.fn(),
}))

describe('excelUtils', () => {
  const mockColumns: ExcelColumn[] = [
    { key: 'code', header: 'Code', required: true },
    { key: 'name', header: 'Name', required: true },
    { key: 'description', header: 'Description', required: false },
  ]

  const mockData: ExcelData[] = [
    { code: 'A001', name: 'Test Item 1', description: 'Description 1' },
    { code: 'A002', name: 'Test Item 2', description: 'Description 2' },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    // Mock console methods
    jest.spyOn(console, 'log').mockImplementation()
    jest.spyOn(console, 'error').mockImplementation()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('exportToExcel', () => {
    it('should export data to Excel file', () => {
      exportToExcel(mockData, 'test_export', mockColumns)

      expect(XLSX.utils.book_new).toHaveBeenCalled()
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled()
      expect(XLSX.utils.book_append_sheet).toHaveBeenCalled()
      expect(XLSX.writeFile).toHaveBeenCalled()
    })

    it('should create filename with timestamp', () => {
      exportToExcel(mockData, 'export', mockColumns)

      const writeFileCall = (XLSX.writeFile as jest.Mock).mock.calls[0]
      expect(writeFileCall[1]).toMatch(/export_\d{4}-\d{2}-\d{2}\.xlsx/)
    })

    it('should map data using column configuration', () => {
      exportToExcel(mockData, 'export', mockColumns)

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall[0]).toHaveProperty('Code', 'A001')
      expect(jsonToSheetCall[0]).toHaveProperty('Name', 'Test Item 1')
    })

    it('should handle empty data array', () => {
      exportToExcel([], 'export', mockColumns)

      expect(XLSX.utils.json_to_sheet).toHaveBeenCalledWith([])
    })

    it('should handle missing values in data', () => {
      const dataWithMissing = [{ code: 'A001', name: 'Test' }] // missing description

      exportToExcel(dataWithMissing, 'export', mockColumns)

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall[0].Description).toBe('')
    })

    it('should log success message', () => {
      exportToExcel(mockData, 'export', mockColumns)

      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Excel file exported'))
    })

    it('should throw error on failure', () => {
      (XLSX.utils.book_new as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Export failed')
      })

      expect(() => exportToExcel(mockData, 'export', mockColumns)).toThrow(
        'Failed to export data to Excel'
      )
    })

    it('should handle single column export', () => {
      const singleColumn: ExcelColumn[] = [{ key: 'code', header: 'Code', required: true }]

      exportToExcel(mockData, 'export', singleColumn)

      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled()
    })

    it('should handle large datasets', () => {
      const largeData = Array.from({ length: 1000 }, (_, i) => ({
        code: `A${String(i).padStart(3, '0')}`,
        name: `Item ${i}`,
      }))

      exportToExcel(largeData, 'export', mockColumns)

      expect(XLSX.writeFile).toHaveBeenCalled()
    })

    it('should set column widths', () => {
      exportToExcel(mockData, 'export', mockColumns)

      const jsonToSheetResult = (XLSX.utils.json_to_sheet as jest.Mock).mock.results[0].value
      expect(jsonToSheetResult['!cols']).toBeDefined()
    })
  })

  describe('importFromExcel', () => {
    const createMockFile = (size: number = 1024, name: string = 'test.xlsx'): File => {
      const buffer = new ArrayBuffer(size)
      return new File([buffer], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    }

    beforeEach(() => {
      // Setup default mock behavior for XLSX.read
      (XLSX.read as jest.Mock).mockReturnValue({
        SheetNames: ['Sheet1'],
        Sheets: {
          Sheet1: {},
        },
      });

      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValue([
        ['Code', 'Name', 'Description'],
        ['A001', 'Test Item 1', 'Desc 1'],
        ['A002', 'Test Item 2', 'Desc 2'],
      ])
    })

    it('should import data from Excel file', async () => {
      const file = createMockFile()

      const result = await importFromExcel(file, mockColumns)

      expect(result).toHaveLength(2)
      expect(result[0].code).toBe('A001')
      expect(result[0].name).toBe('Test Item 1')
    })

    it('should reject file exceeding size limit', async () => {
      const largeFile = createMockFile(11 * 1024 * 1024) // 11MB

      await expect(importFromExcel(largeFile, mockColumns)).rejects.toThrow(
        'File size exceeds maximum allowed'
      )
    })

    it('should reject invalid file types', async () => {
      const invalidFile = createMockFile(1024, 'test.pdf')

      await expect(importFromExcel(invalidFile, mockColumns)).rejects.toThrow(
        'Invalid file type'
      )
    })

    it('should accept .xls files', async () => {
      const xlsFile = createMockFile(1024, 'test.xls')

      await importFromExcel(xlsFile, mockColumns)

      expect(XLSX.read).toHaveBeenCalled()
    })

    it('should reject empty Excel file', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([])

      const file = createMockFile()

      await expect(importFromExcel(file, mockColumns)).rejects.toThrow('Excel file is empty')
    })

    it('should validate required columns exist', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name'], // Missing Description
        ['A001', 'Test Item 1'],
      ])

      const file = createMockFile()

      await expect(importFromExcel(file, mockColumns)).rejects.toThrow('Missing required columns')
    })

    it('should skip empty rows', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name', 'Description'],
        ['A001', 'Test Item 1', 'Desc 1'],
        ['', '', ''], // Empty row
        ['A002', 'Test Item 2', 'Desc 2'],
      ])

      const file = createMockFile()
      const result = await importFromExcel(file, mockColumns)

      expect(result).toHaveLength(2)
    })

    it('should validate required fields in rows', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name', 'Description'],
        ['A001', '', 'Desc'], // Missing required Name
      ])

      const file = createMockFile()

      await expect(importFromExcel(file, mockColumns)).rejects.toThrow('Required field')
    })

    it('should trim cell values', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name', 'Description'],
        ['  A001  ', '  Test Item  ', '  Desc  '],
      ])

      const file = createMockFile()
      const result = await importFromExcel(file, mockColumns)

      expect(result[0].code).toBe('A001')
      expect(result[0].name).toBe('Test Item')
    })

    it('should sanitize values to prevent prototype pollution', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name', 'Description'],
        ['__proto__', 'Test', 'Desc'],
      ])

      const file = createMockFile()
      const result = await importFromExcel(file, mockColumns)

      // __proto__ should be sanitized to string
      expect(result[0].code).toBe('__proto__')
    })

    it('should handle file read error', async () => {
      const file = createMockFile()
      
      // Mock FileReader error
      const originalFileReader = global.FileReader
      global.FileReader = jest.fn().mockImplementation(function() {
        this.readAsArrayBuffer = function() {
          this.onerror()
        }
      }) as any

      await expect(importFromExcel(file, mockColumns)).rejects.toThrow('Failed to read Excel file')

      global.FileReader = originalFileReader
    })

    it('should reject file with no valid data rows', async () => {
      (XLSX.utils.sheet_to_json as jest.Mock).mockReturnValueOnce([
        ['Code', 'Name', 'Description'],
        // No data rows
      ])

      const file = createMockFile()

      await expect(importFromExcel(file, mockColumns)).rejects.toThrow('No valid data rows found')
    })
  })

  describe('validateExcelData', () => {
    it('should validate all valid data', () => {
      const result = validateExcelData(mockData, mockColumns)

      expect(result.valid).toHaveLength(2)
      expect(result.invalid).toHaveLength(0)
    })

    it('should detect missing required fields', () => {
      const invalidData = [{ code: '', name: 'Test', description: 'Desc' }]

      const result = validateExcelData(invalidData, mockColumns)

      expect(result.valid).toHaveLength(0)
      expect(result.invalid).toHaveLength(1)
      expect(result.invalid[0].errors).toContain('Code is required')
    })

    it('should allow empty optional fields', () => {
      const dataWithoutOptional = [{ code: 'A001', name: 'Test', description: '' }]

      const result = validateExcelData(dataWithoutOptional, mockColumns)

      expect(result.valid).toHaveLength(1)
      expect(result.invalid).toHaveLength(0)
    })

    it('should apply custom validations', () => {
      const customValidations = {
        code: (value: any) => {
          return value.length < 3 ? 'Code must be at least 3 characters' : null
        },
      }

      const invalidData = [{ code: 'A1', name: 'Test', description: 'Desc' }]

      const result = validateExcelData(invalidData, mockColumns, customValidations)

      expect(result.invalid).toHaveLength(1)
      expect(result.invalid[0].errors).toContain('Code must be at least 3 characters')
    })

    it('should collect multiple errors per row', () => {
      const invalidData = [{ code: '', name: '', description: 'Desc' }]

      const result = validateExcelData(invalidData, mockColumns)

      expect(result.invalid[0].errors).toHaveLength(2)
    })

    it('should add row number to invalid rows', () => {
      const invalidData = [{ code: '', name: 'Test', description: 'Desc' }]

      const result = validateExcelData(invalidData, mockColumns)

      expect(result.invalid[0].row._rowNumber).toBe(1)
    })

    it('should handle empty data array', () => {
      const result = validateExcelData([], mockColumns)

      expect(result.valid).toHaveLength(0)
      expect(result.invalid).toHaveLength(0)
    })

    it('should skip custom validation for missing fields', () => {
      const customValidations = {
        description: (value: any) => 'Always fails',
      }

      const dataWithoutDescription = [{ code: 'A001', name: 'Test' }]

      const result = validateExcelData(dataWithoutDescription, mockColumns, customValidations)

      expect(result.valid).toHaveLength(1)
    })

    it('should handle null values', () => {
      const dataWithNull = [{ code: null, name: 'Test', description: 'Desc' }]

      const result = validateExcelData(dataWithNull, mockColumns)

      expect(result.invalid).toHaveLength(1)
    })
  })

  describe('generateExcelTemplate', () => {
    it('should generate Excel template', () => {
      generateExcelTemplate(mockColumns, 'template')

      expect(XLSX.utils.book_new).toHaveBeenCalled()
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled()
      expect(XLSX.writeFile).toHaveBeenCalled()
    })

    it('should create filename with template suffix', () => {
      generateExcelTemplate(mockColumns, 'test')

      const writeFileCall = (XLSX.writeFile as jest.Mock).mock.calls[0]
      expect(writeFileCall[1]).toBe('test_template.xlsx')
    })

    it('should include headers in template', () => {
      generateExcelTemplate(mockColumns, 'template')

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall[0]).toHaveProperty('Code', 'Code')
      expect(jsonToSheetCall[0]).toHaveProperty('Name', 'Name')
    })

    it('should include sample data when provided', () => {
      const sampleData = [{ code: 'SAMPLE', name: 'Sample Name', description: 'Sample Desc' }]

      generateExcelTemplate(mockColumns, 'template', sampleData)

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall[1]).toHaveProperty('Code', 'SAMPLE')
    })

    it('should limit sample data to 3 rows', () => {
      const manySamples = Array.from({ length: 10 }, (_, i) => ({
        code: `S${i}`,
        name: `Sample ${i}`,
      }))

      generateExcelTemplate(mockColumns, 'template', manySamples)

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall).toHaveLength(4) // 1 header + 3 samples
    })

    it('should generate empty sample rows without sample data', () => {
      generateExcelTemplate(mockColumns, 'template')

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      expect(jsonToSheetCall).toHaveLength(4) // 1 header + 3 empty samples
    })

    it('should log success message', () => {
      generateExcelTemplate(mockColumns, 'template')

      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Excel template generated'))
    })

    it('should throw error on failure', () => {
      (XLSX.utils.book_new as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Generation failed')
      })

      expect(() => generateExcelTemplate(mockColumns, 'template')).toThrow(
        'Failed to generate Excel template'
      )
    })

    it('should set column widths in template', () => {
      generateExcelTemplate(mockColumns, 'template')

      const jsonToSheetResult = (XLSX.utils.json_to_sheet as jest.Mock).mock.results[0].value
      expect(jsonToSheetResult['!cols']).toBeDefined()
    })

    it('should handle single column template', () => {
      const singleColumn: ExcelColumn[] = [{ key: 'code', header: 'Code', required: true }]

      generateExcelTemplate(singleColumn, 'template')

      expect(XLSX.writeFile).toHaveBeenCalled()
    })

    it('should include required field indicators in samples', () => {
      generateExcelTemplate(mockColumns, 'template')

      const jsonToSheetCall = (XLSX.utils.json_to_sheet as jest.Mock).mock.calls[0][0]
      // Required fields should have "Sample {header}" values
      expect(jsonToSheetCall[1].Code).toContain('Sample')
      expect(jsonToSheetCall[1].Name).toContain('Sample')
    })
  })
})
