import * as UtilsModule from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/index'

describe('passengers-details utils index', () => {
  it('exports getTestId from PassengerDetails.utils', () => {
    expect(UtilsModule.getTestId).toBeDefined()
    expect(typeof UtilsModule.getTestId).toBe('function')
  })

  it('exports convertAPIPassengerToPassengerData from external.utils', () => {
    expect(UtilsModule.convertAPIPassengerToPassengerData).toBeDefined()
    expect(typeof UtilsModule.convertAPIPassengerToPassengerData).toBe('function')
  })

  it('exports processOneShotCartPassengers from external.utils', () => {
    expect(UtilsModule.processOneShotCartPassengers).toBeDefined()
    expect(typeof UtilsModule.processOneShotCartPassengers).toBe('function')
  })

  it('exports getErrorScenario from PassengerCommon.utils', () => {
    expect(UtilsModule.getErrorScenario).toBeDefined()
    expect(typeof UtilsModule.getErrorScenario).toBe('function')
  })

  it('exports isFieldValid from PassengerCommon.utils', () => {
    expect(UtilsModule.isFieldValid).toBeDefined()
    expect(typeof UtilsModule.isFieldValid).toBe('function')
  })

  it('exports isRequiredFieldValid from PassengerCommon.utils', () => {
    expect(UtilsModule.isRequiredFieldValid).toBeDefined()
    expect(typeof UtilsModule.isRequiredFieldValid).toBe('function')
  })

  it('exports validateDateOfBirth from PassengerCommon.utils', () => {
    expect(UtilsModule.validateDateOfBirth).toBeDefined()
    expect(typeof UtilsModule.validateDateOfBirth).toBe('function')
  })

  it('exports initialPassengerErrorInformationFilteredByFieldConfig from PassengerForm.utils', () => {
    expect(UtilsModule.initialPassengerErrorInformationFilteredByFieldConfig).toBeDefined()
    expect(typeof UtilsModule.initialPassengerErrorInformationFilteredByFieldConfig).toBe('function')
  })
})