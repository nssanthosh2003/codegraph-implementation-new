/**
 * Unit tests for locationTableUtils.ts
 * Comprehensive test coverage for location table utility functions
 */

import {
  locationTableColumns,
  addRowPlaceholders,
  hierarchyConfig,
  hierarchicalFields,
  getUploadSuccessMessage,
  getUploadErrorMessage,
  dynamicFields,
} from '@/modules/admin-console/utils/LocationTable/locationTableUtils'

describe('locationTableUtils', () => {
  describe('locationTableColumns', () => {
    it('should have 5 columns configured', () => {
      expect(locationTableColumns).toHaveLength(5)
    })

    it('should have airport name column configured', () => {
      const column = locationTableColumns[0]
      expect(column.key).toBe('airportname')
      expect(column.label).toBe('Airport')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
      expect(column.width).toBe('35%')
    })

    it('should have airport code column configured', () => {
      const column = locationTableColumns[1]
      expect(column.key).toBe('airportcode')
      expect(column.label).toBe('Airport Code')
      expect(column.searchable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
      expect(column.width).toBe('25%')
    })

    it('should have country code column configured', () => {
      const column = locationTableColumns[2]
      expect(column.key).toBe('countrycode')
      expect(column.label).toBe('Country')
      expect(column.type).toBe('select')
      expect(column.filterable).toBe(true)
      expect(column.editable).toBe(false)
      expect(column.required).toBe(true)
    })

    it('should have city code column configured', () => {
      const column = locationTableColumns[3]
      expect(column.key).toBe('citycode')
      expect(column.label).toBe('City')
      expect(column.type).toBe('select')
      expect(column.filterable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(true)
    })

    it('should have status column configured', () => {
      const column = locationTableColumns[4]
      expect(column.key).toBe('isactive')
      expect(column.label).toBe('Status')
      expect(column.type).toBe('toggle')
      expect(column.showToggleLabel).toBe(true)
      expect(column.filterable).toBe(true)
      expect(column.editable).toBe(true)
      expect(column.required).toBe(false)
      expect(column.width).toBe('5%')
    })

    it('should have required fields marked correctly', () => {
      expect(locationTableColumns[0].required).toBe(true) // airportname
      expect(locationTableColumns[1].required).toBe(true) // airportcode
      expect(locationTableColumns[2].required).toBe(true) // countrycode
      expect(locationTableColumns[3].required).toBe(true) // citycode
      expect(locationTableColumns[4].required).toBe(false) // isactive
    })

    it('should have editable fields configured correctly', () => {
      expect(locationTableColumns[0].editable).toBe(true) // airportname
      expect(locationTableColumns[1].editable).toBe(true) // airportcode
      expect(locationTableColumns[2].editable).toBe(false) // countrycode - not editable
      expect(locationTableColumns[3].editable).toBe(true) // citycode
      expect(locationTableColumns[4].editable).toBe(true) // isactive
    })

    it('should have select type for dropdowns', () => {
      const countryColumn = locationTableColumns[2]
      const cityColumn = locationTableColumns[3]

      expect(countryColumn.type).toBe('select')
      expect(cityColumn.type).toBe('select')
    })

    it('should have toggle type for status', () => {
      const statusColumn = locationTableColumns[4]

      expect(statusColumn.type).toBe('toggle')
    })
  })

  describe('addRowPlaceholders', () => {
    it('should have placeholder for airport code', () => {
      expect(addRowPlaceholders.airportcode).toBe('Airport Code *')
    })

    it('should have placeholder for airport name', () => {
      expect(addRowPlaceholders.airportname).toBe('Airport Name *')
    })

    it('should have placeholder for city code', () => {
      expect(addRowPlaceholders.citycode).toBe('Select city *')
    })

    it('should have placeholder for country code', () => {
      expect(addRowPlaceholders.countrycode).toBe('Select country *')
    })

    it('should have required indicators (*) for all fields', () => {
      Object.values(addRowPlaceholders).forEach((placeholder) => {
        expect(placeholder).toContain('*')
      })
    })

    it('should have exactly 4 placeholders', () => {
      expect(Object.keys(addRowPlaceholders)).toHaveLength(4)
    })

    it('should match column keys', () => {
      expect(addRowPlaceholders).toHaveProperty('airportcode')
      expect(addRowPlaceholders).toHaveProperty('airportname')
      expect(addRowPlaceholders).toHaveProperty('citycode')
      expect(addRowPlaceholders).toHaveProperty('countrycode')
    })
  })

  describe('hierarchyConfig', () => {
    it('should have one hierarchy relationship', () => {
      expect(hierarchyConfig).toHaveLength(1)
    })

    it('should define country to city hierarchy', () => {
      const hierarchy = hierarchyConfig[0]

      expect(hierarchy.parent).toBe('countrycode')
      expect(hierarchy.child).toBe('citycode')
    })

    it('should be an array of objects', () => {
      expect(Array.isArray(hierarchyConfig)).toBe(true)
      expect(typeof hierarchyConfig[0]).toBe('object')
    })

    it('should have parent and child properties', () => {
      hierarchyConfig.forEach((config) => {
        expect(config).toHaveProperty('parent')
        expect(config).toHaveProperty('child')
      })
    })
  })

  describe('hierarchicalFields', () => {
    it('should contain 4 hierarchical fields', () => {
      expect(hierarchicalFields).toHaveLength(4)
    })

    it('should include airportname', () => {
      expect(hierarchicalFields).toContain('airportname')
    })

    it('should include airportcode', () => {
      expect(hierarchicalFields).toContain('airportcode')
    })

    it('should include countrycode', () => {
      expect(hierarchicalFields).toContain('countrycode')
    })

    it('should include citycode', () => {
      expect(hierarchicalFields).toContain('citycode')
    })

    it('should be in correct order', () => {
      expect(hierarchicalFields).toEqual([
        'airportname',
        'airportcode',
        'countrycode',
        'citycode',
      ])
    })

    it('should be an array of strings', () => {
      hierarchicalFields.forEach((field) => {
        expect(typeof field).toBe('string')
      })
    })
  })

  describe('getUploadSuccessMessage', () => {
    it('should return success message with no errors', () => {
      const message = getUploadSuccessMessage(10, 0)

      expect(message).toBe('Successfully created 10 airports')
    })

    it('should return partial success message with errors', () => {
      const message = getUploadSuccessMessage(8, 2)

      expect(message).toBe('Created 8 airports, 2 failed')
    })

    it('should handle single airport success', () => {
      const message = getUploadSuccessMessage(1, 0)

      expect(message).toBe('Successfully created 1 airports')
    })

    it('should handle zero successes', () => {
      const message = getUploadSuccessMessage(0, 5)

      expect(message).toBe('Created 0 airports, 5 failed')
    })

    it('should handle zero errors with zero successes', () => {
      const message = getUploadSuccessMessage(0, 0)

      expect(message).toBe('Successfully created 0 airports')
    })

    it('should handle large numbers', () => {
      const message = getUploadSuccessMessage(1000, 100)

      expect(message).toBe('Created 1000 airports, 100 failed')
    })

    it('should handle single error', () => {
      const message = getUploadSuccessMessage(9, 1)

      expect(message).toBe('Created 9 airports, 1 failed')
    })

    it('should prioritize success message when no errors', () => {
      const message1 = getUploadSuccessMessage(5, 0)
      const message2 = getUploadSuccessMessage(10, 0)

      expect(message1).toContain('Successfully')
      expect(message2).toContain('Successfully')
    })

    it('should show error count when errors exist', () => {
      const message = getUploadSuccessMessage(5, 3)

      expect(message).toContain('5 airports')
      expect(message).toContain('3 failed')
    })

    it('should handle equal success and error counts', () => {
      const message = getUploadSuccessMessage(5, 5)

      expect(message).toBe('Created 5 airports, 5 failed')
    })

    it('should handle more errors than successes', () => {
      const message = getUploadSuccessMessage(2, 8)

      expect(message).toBe('Created 2 airports, 8 failed')
    })
  })

  describe('getUploadErrorMessage', () => {
    it('should return error message from Error object', () => {
      const error = new Error('Network timeout')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Network timeout')
    })

    it('should handle unknown error types', () => {
      const message = getUploadErrorMessage('string error')

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle null error', () => {
      const message = getUploadErrorMessage(null)

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle undefined error', () => {
      const message = getUploadErrorMessage(undefined)

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle Error with empty message', () => {
      const error = new Error('')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: ')
    })

    it('should handle TypeError', () => {
      const error = new TypeError('Cannot read property')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Cannot read property')
    })

    it('should handle ReferenceError', () => {
      const error = new ReferenceError('Variable not defined')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Variable not defined')
    })

    it('should handle custom Error subclass', () => {
      class CustomError extends Error {
        constructor(message: string) {
          super(message)
          this.name = 'CustomError'
        }
      }

      const error = new CustomError('Custom error message')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Custom error message')
    })

    it('should handle number as error', () => {
      const message = getUploadErrorMessage(404)

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle object as error', () => {
      const error = { message: 'Object error' }
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle array as error', () => {
      const message = getUploadErrorMessage(['error1', 'error2'])

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should handle boolean as error', () => {
      const message = getUploadErrorMessage(true)

      expect(message).toBe('Upload failed: Unknown error')
    })

    it('should always include "Upload failed:" prefix', () => {
      expect(getUploadErrorMessage(new Error('Test'))).toContain('Upload failed:')
      expect(getUploadErrorMessage('test')).toContain('Upload failed:')
      expect(getUploadErrorMessage(null)).toContain('Upload failed:')
    })

    it('should handle Error with very long message', () => {
      const longMessage = 'A'.repeat(1000)
      const error = new Error(longMessage)
      const message = getUploadErrorMessage(error)

      expect(message).toBe(`Upload failed: ${longMessage}`)
    })

    it('should handle Error with special characters', () => {
      const error = new Error('Error: @#$%^&*()')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Error: @#$%^&*()')
    })

    it('should handle Error with newlines', () => {
      const error = new Error('Line 1\nLine 2\nLine 3')
      const message = getUploadErrorMessage(error)

      expect(message).toBe('Upload failed: Line 1\nLine 2\nLine 3')
    })
  })

  // ─── dynamicFields (added for offcanvas edit panel support) ─────────────────
  describe('dynamicFields', () => {
    it('should be exported and be an array', () => {
      expect(Array.isArray(dynamicFields)).toBe(true)
    })

    it('should have 5 fields', () => {
      expect(dynamicFields).toHaveLength(5)
    })

    it('should have Airport Name as first field with text inputType', () => {
      const field = dynamicFields[0]
      expect(field.key).toBe('airportname')
      expect(field.label).toBe('Airport Name')
      expect(field.inputType).toBe('text')
      expect(field.required).toBe(true)
    })

    it('should have Airport Code as second field with text inputType', () => {
      const field = dynamicFields[1]
      expect(field.key).toBe('airportcode')
      expect(field.label).toBe('Airport Code')
      expect(field.inputType).toBe('text')
      expect(field.required).toBe(true)
    })

    it('should have Country as third field with showCode:true', () => {
      const field = dynamicFields[2]
      expect(field.key).toBe('countrycode')
      expect(field.label).toBe('Country')
      expect(field.required).toBe(true)
      expect((field as any).showCode).toBe(true)
    })

    it('should have Country hierarchicalInputs with countrycode and countryname fieldKeys', () => {
      const field = dynamicFields[2] as any
      expect(field.hierarchicalInputs).toBeDefined()
      expect(field.hierarchicalInputs).toHaveLength(2)
      expect(field.hierarchicalInputs[0].fieldKey).toBe('countrycode')
      expect(field.hierarchicalInputs[1].fieldKey).toBe('countryname')
    })

    it('should have City as fourth field with showCode:true', () => {
      const field = dynamicFields[3]
      expect(field.key).toBe('citycode')
      expect(field.label).toBe('City')
      expect(field.required).toBe(true)
      expect((field as any).showCode).toBe(true)
    })

    it('should have City hierarchicalInputs with citycode and cityname fieldKeys', () => {
      const field = dynamicFields[3] as any
      expect(field.hierarchicalInputs).toBeDefined()
      expect(field.hierarchicalInputs).toHaveLength(2)
      expect(field.hierarchicalInputs[0].fieldKey).toBe('citycode')
      expect(field.hierarchicalInputs[1].fieldKey).toBe('cityname')
    })

    it('should have Status as fifth field with toggle inputType and not required', () => {
      const field = dynamicFields[4]
      expect(field.key).toBe('isactive')
      expect(field.label).toBe('Status')
      expect((field as any).inputType).toBe('toggle')
      expect(field.required).toBe(false)
    })

    it('should have required placeholders on all hierarchicalInputs', () => {
      const countryField = dynamicFields[2] as any
      const cityField = dynamicFields[3] as any
      countryField.hierarchicalInputs.forEach((input: any) => {
        expect(input.required).toBe(true)
        expect(input.placeholder).toBeTruthy()
      })
      cityField.hierarchicalInputs.forEach((input: any) => {
        expect(input.required).toBe(true)
        expect(input.placeholder).toBeTruthy()
      })
    })

    it('should have countrycode hierarchicalInputs labels for Country Code and Country Name', () => {
      const field = dynamicFields[2] as any
      expect(field.hierarchicalInputs[0].label).toBe('Country Code')
      expect(field.hierarchicalInputs[1].label).toBe('Country Name')
    })

    it('should have citycode hierarchicalInputs labels for City Code and City Name', () => {
      const field = dynamicFields[3] as any
      expect(field.hierarchicalInputs[0].label).toBe('City Code')
      expect(field.hierarchicalInputs[1].label).toBe('City Name')
    })

    it('should not have hierarchicalInputs on text or toggle fields', () => {
      expect((dynamicFields[0] as any).hierarchicalInputs).toBeUndefined()
      expect((dynamicFields[1] as any).hierarchicalInputs).toBeUndefined()
      expect((dynamicFields[4] as any).hierarchicalInputs).toBeUndefined()
    })
  })
})
