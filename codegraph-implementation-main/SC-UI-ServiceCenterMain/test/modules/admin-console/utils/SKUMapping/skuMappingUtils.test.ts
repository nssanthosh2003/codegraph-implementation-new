/**
 * Unit tests for skuMappingUtils.ts
 * Comprehensive test coverage for SKU mapping utility functions
 */

import {
  skuMappingColumns,
  addRowPlaceholders,
  hierarchyConfig,
  hierarchicalFields,
  dynamicFields,
  levelOptions,
  getUploadSuccessMessage,
  getUploadErrorMessage,
  excelImportConfig,
  excelExportConfig,
} from '@/modules/admin-console/utils/SKUMapping/skuMappingUtils'

describe('skuMappingUtils', () => {
  describe('skuMappingColumns', () => {
    it('should have 11 columns configured', () => {
      expect(skuMappingColumns).toHaveLength(11)
    })

    it('should configure code column', () => {
      const column = skuMappingColumns[0]

      expect(column.key).toBe('code')
      expect(column.label).toBe('SKU Code')
      expect(column.searchable).toBe(true)
    })

    it('should configure description column', () => {
      const column = skuMappingColumns[1]

      expect(column.key).toBe('description')
      expect(column.searchable).toBe(true)
    })

    it('should configure select type columns', () => {
      const typeColumn = skuMappingColumns[2]
      const categoryColumn = skuMappingColumns[4]
      const levelColumn = skuMappingColumns[8]

      expect(typeColumn.type).toBe('select')
      expect(categoryColumn.type).toBe('select')
      expect(levelColumn.type).toBe('select')
    })

    it('should configure number type columns', () => {
      const serviceCapping = skuMappingColumns[3]
      const unitCapping = skuMappingColumns[5]
      const ranking = skuMappingColumns[7]

      expect(serviceCapping.type).toBe('number')
      expect(unitCapping.type).toBe('number')
      expect(ranking.type).toBe('number')
    })

    it('should configure toggle type columns', () => {
      const enabled = skuMappingColumns[9]
      const quickAction = skuMappingColumns[10]

      expect(enabled.type).toBe('toggle')
      expect(quickAction.type).toBe('toggle')
    })

    it('should configure multiselect for passenger types', () => {
      const column = skuMappingColumns[6]

      expect(column.key).toBe('passengerTypeCodes')
      expect(column.type).toBe('multiselect')
    })

    it('should have level options configured', () => {
      const levelColumn = skuMappingColumns[8]

      expect(levelColumn.options).toHaveLength(2)
      expect(levelColumn.options[0].value).toBe('Bound')
      expect(levelColumn.options[1].value).toBe('Flight')
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for code', () => {
      expect(addRowPlaceholders.code).toBe('SKU Code *')
    })

    it('should have placeholder for description', () => {
      expect(addRowPlaceholders.description).toBe('Description *')
    })

    it('should have placeholder for sku_type', () => {
      expect(addRowPlaceholders.sku_type).toBe('Select Type *')
    })

    it('should have placeholder for sku_category', () => {
      expect(addRowPlaceholders.sku_category).toBe('Select Category *')
    })

    it('should mark required fields with asterisk', () => {
      expect(addRowPlaceholders.code).toContain('*')
      expect(addRowPlaceholders.description).toContain('*')
      expect(addRowPlaceholders.sku_type).toContain('*')
      expect(addRowPlaceholders.sku_category).toContain('*')
      expect(addRowPlaceholders.unit_capping).toContain('*')
      expect(addRowPlaceholders.ranking).toContain('*')
      expect(addRowPlaceholders.level).toContain('*')
    })

    it('should have 9 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(9)
    })
  })

  describe('hierarchyConfig', () => {
    it('should have one hierarchy relationship', () => {
      expect(hierarchyConfig).toHaveLength(1)
    })

    it('should define sku_type to sku_category hierarchy', () => {
      expect(hierarchyConfig[0]).toEqual({
        parent: 'sku_type',
        child: 'sku_category',
      })
    })
  })

  describe('hierarchicalFields', () => {
    it('should contain 2 hierarchical fields', () => {
      expect(hierarchicalFields).toHaveLength(2)
    })

    it('should include sku_type', () => {
      expect(hierarchicalFields).toContain('sku_type')
    })

    it('should include sku_category', () => {
      expect(hierarchicalFields).toContain('sku_category')
    })

    it('should maintain correct order', () => {
      expect(hierarchicalFields).toEqual(['sku_type', 'sku_category'])
    })
  })

  describe('dynamicFields', () => {
    it('should have 11 dynamic fields', () => {
      expect(dynamicFields).toHaveLength(11)
    })

    it('should configure required fields correctly', () => {
      const requiredFields = dynamicFields.filter((f) => f.required)

      expect(requiredFields).toHaveLength(7)
    })

    it('should configure SKU Code as text input', () => {
      const field = dynamicFields[0]

      expect(field.key).toBe('code')
      expect(field.inputType).toBe('text')
      expect(field.required).toBe(true)
    })

    it('should configure hierarchical inputs for type', () => {
      const field = dynamicFields[2]

      expect(field.key).toBe('sku_type')
      expect(field.hierarchicalInputs).toHaveLength(1)
      expect(field.hierarchicalInputs[0].fieldKey).toBe('name')
    })

    it('should configure number inputs', () => {
      const serviceCapping = dynamicFields[4]
      const unitCapping = dynamicFields[5]
      const ranking = dynamicFields[7]

      expect(serviceCapping.inputType).toBe('number')
      expect(unitCapping.inputType).toBe('number')
      expect(ranking.inputType).toBe('number')
    })

    it('should configure toggle inputs', () => {
      const enabled = dynamicFields[9]
      const quickAction = dynamicFields[10]

      expect(enabled.inputType).toBe('toggle')
      expect(quickAction.inputType).toBe('toggle')
    })

    it('should configure checkbox-dropdown for passenger types', () => {
      const field = dynamicFields[6]

      expect(field.key).toBe('passengerTypeCodes')
      expect(field.inputType).toBe('checkbox-dropdown')
    })
  })

  describe('levelOptions', () => {
    it('should have 2 level options', () => {
      expect(levelOptions).toHaveLength(2)
    })

    it('should configure Bound option', () => {
      expect(levelOptions[0]).toEqual({
        value: 'Bound',
        label: 'Bound',
      })
    })

    it('should configure Flight option', () => {
      expect(levelOptions[1]).toEqual({
        value: 'Flight',
        label: 'Flight',
      })
    })
  })

  describe('getUploadSuccessMessage', () => {
    it('should return success message with no errors', () => {
      const message = getUploadSuccessMessage(10, 0)

      expect(message).toBe('Successfully uploaded 10 SKU records.')
    })

    it('should return partial success message with errors', () => {
      const message = getUploadSuccessMessage(8, 2)

      expect(message).toBe('Uploaded 8 SKU records successfully. 2 records failed.')
    })

    it('should handle single success', () => {
      const message = getUploadSuccessMessage(1, 0)

      expect(message).toBe('Successfully uploaded 1 SKU records.')
    })

    it('should handle zero successes', () => {
      const message = getUploadSuccessMessage(0, 5)

      expect(message).toBe('Uploaded 0 SKU records successfully. 5 records failed.')
    })

    it('should handle large numbers', () => {
      const message = getUploadSuccessMessage(1000, 100)

      expect(message).toBe('Uploaded 1000 SKU records successfully. 100 records failed.')
    })

    it('should handle single error', () => {
      const message = getUploadSuccessMessage(9, 1)

      expect(message).toBe('Uploaded 9 SKU records successfully. 1 records failed.')
    })

    it('should prioritize success message when no errors', () => {
      const message = getUploadSuccessMessage(5, 0)

      expect(message).toContain('Successfully')
    })

    it('should show error count when errors exist', () => {
      const message = getUploadSuccessMessage(5, 3)

      expect(message).toContain('5 SKU records successfully')
      expect(message).toContain('3 records failed')
    })
  })

  describe('getUploadErrorMessage', () => {
    it('should return error message from Error object', () => {
      const error = new Error('Upload failed')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed')
    })

    it('should return error message property if exists', () => {
      const error = { message: 'Custom error' }
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Custom error')
    })

    it('should return default message for unknown error', () => {
      const message = getUploadErrorMessage(null)

      expect(message).toBe('Failed to upload file. Please check the format and try again.')
    })

    it('should handle undefined error', () => {
      const message = getUploadErrorMessage(undefined)

      expect(message).toBe('Failed to upload file. Please check the format and try again.')
    })

    it('should handle string error', () => {
      const message = getUploadErrorMessage('string error')

      expect(message).toBe('Failed to upload file. Please check the format and try again.')
    })

    it('should handle error without message property', () => {
      const error = { code: 500 }
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Failed to upload file. Please check the format and try again.')
    })

    it('should handle empty error message', () => {
      const error = { message: '' }
      const message = getUploadErrorMessage(error)

      expect(message).toBe('')
    })
  })

  describe('excelImportConfig', () => {
    it('should configure accepted file types', () => {
      expect(excelImportConfig.acceptedFileTypes).toBe('.xlsx,.xls')
    })

    it('should set maximum file size to 5MB', () => {
      expect(excelImportConfig.maxFileSize).toBe(5 * 1024 * 1024)
    })

    it('should configure required columns', () => {
      expect(excelImportConfig.requiredColumns).toEqual([
        'code',
        'description',
        'sku_type',
        'sku_category',
      ])
    })

    it('should have 4 required columns', () => {
      expect(excelImportConfig.requiredColumns).toHaveLength(4)
    })
  })

  describe('excelExportConfig', () => {
    it('should configure filename', () => {
      expect(excelExportConfig.filename).toBe('sku_mapping_export')
    })

    it('should configure sheet name', () => {
      expect(excelExportConfig.sheetName).toBe('SKU Mapping')
    })

    it('should configure columns for export', () => {
      expect(excelExportConfig.columns).toHaveLength(11)
    })

    it('should map column keys and labels', () => {
      excelExportConfig.columns.forEach((col, index) => {
        expect(col.key).toBe(skuMappingColumns[index].key)
        expect(col.label).toBe(skuMappingColumns[index].label)
      })
    })

    it('should not include width property', () => {
      excelExportConfig.columns.forEach((col) => {
        expect(col).not.toHaveProperty('width')
      })
    })
  })

  describe('integration scenarios', () => {
    it('should have matching keys between columns and placeholders', () => {
      const placeholderKeys = Object.keys(addRowPlaceholders)
      const columnKeys = skuMappingColumns.map((col) => col.key)

      placeholderKeys.forEach((key) => {
        expect(columnKeys).toContain(key)
      })
    })

    it('should have matching keys between columns and dynamic fields', () => {
      const dynamicFieldKeys = dynamicFields.map((field) => field.key)
      const columnKeys = skuMappingColumns.map((col) => col.key)

      dynamicFieldKeys.forEach((key) => {
        expect(columnKeys).toContain(key)
      })
    })

    it('should have hierarchical fields in hierarchyConfig', () => {
      hierarchicalFields.forEach((field) => {
        const inHierarchy = hierarchyConfig.some(
          (config) => config.parent === field || config.child === field
        )
        expect(inHierarchy).toBe(true)
      })
    })

    it('should have required columns in import config match columns', () => {
      excelImportConfig.requiredColumns.forEach((key) => {
        const column = skuMappingColumns.find((col) => col.key === key)
        expect(column).toBeDefined()
      })
    })
  })
})
