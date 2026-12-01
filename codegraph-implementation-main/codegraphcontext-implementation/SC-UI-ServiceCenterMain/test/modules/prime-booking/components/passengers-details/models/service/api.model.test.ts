import {
  Gender,
  NameType,
  PhoneContactPurpose,
  EmailContactPurpose,
  AddressContactPurpose,
  ContactCategoryInput,
  EmergencyContactDeviceType
} from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/service/api.model'

describe('api.model', () => {
  describe('Gender enum', () => {
    it('has correct values', () => {
      expect(Gender.Male).toBe('male')
      expect(Gender.Female).toBe('female')
      expect(Gender.Unspecified).toBe('unspecified')
      expect(Gender.Unknown).toBe('unknown')
    })
  })

  describe('NameType enum', () => {
    it('has correct values', () => {
      expect(NameType.Universal).toBe('universal')
      expect(NameType.Native).toBe('native')
      expect(NameType.Romanized).toBe('romanized')
    })
  })

  describe('PhoneContactPurpose enum', () => {
    it('has correct values', () => {
      expect(PhoneContactPurpose.Standard).toBe('standard')
      expect(PhoneContactPurpose.Notification).toBe('notification')
      expect(PhoneContactPurpose.Information).toBe('information')
      expect(PhoneContactPurpose.Emergency).toBe('emergency')
    })
  })

  describe('EmailContactPurpose enum', () => {
    it('has correct values', () => {
      expect(EmailContactPurpose.Standard).toBe('standard')
      expect(EmailContactPurpose.Notification).toBe('notification')
      expect(EmailContactPurpose.Information).toBe('information')
      expect(EmailContactPurpose.UscdcTracingContactEmail).toBe('USCDCTracingContactEmail')
    })
  })

  describe('AddressContactPurpose enum', () => {
    it('has correct values', () => {
      expect(AddressContactPurpose.Billing).toBe('billing')
      expect(AddressContactPurpose.Mailing).toBe('mailing')
    })
  })

  describe('ContactCategoryInput enum', () => {
    it('has correct values', () => {
      expect(ContactCategoryInput.Personal).toBe('personal')
      expect(ContactCategoryInput.Business).toBe('business')
      expect(ContactCategoryInput.Agency).toBe('agency')
      expect(ContactCategoryInput.Other).toBe('other')
    })
  })

  describe('EmergencyContactDeviceType enum', () => {
    it('has correct values', () => {
      expect(EmergencyContactDeviceType.Mobile).toBe('mobile')
      expect(EmergencyContactDeviceType.Landline).toBe('landline')
      expect(EmergencyContactDeviceType.Fax).toBe('fax')
    })
  })
})