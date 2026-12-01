import {
  Gender,
  NameType,
  PhoneContactPurpose,
  EmailContactPurpose,
  AddressContactPurpose,
  ContactCategoryInput,
  EmergencyContactDeviceType
} from '../../../../../../../src/modules/prime-booking/components/passengers-details/models/service/api.model'

describe('API Model Types', () => {
  describe('Gender enum', () => {
    it('should have correct gender values', () => {
      expect(Gender.Male).toBe('male')
      expect(Gender.Female).toBe('female')
      expect(Gender.Unspecified).toBe('unspecified')
      expect(Gender.Unknown).toBe('unknown')
    })
  })

  describe('NameType enum', () => {
    it('should have correct name type values', () => {
      expect(NameType.Universal).toBe('universal')
      expect(NameType.Native).toBe('native')
      expect(NameType.Romanized).toBe('romanized')
    })
  })

  describe('PhoneContactPurpose enum', () => {
    it('should have correct phone contact purpose values', () => {
      expect(PhoneContactPurpose.Standard).toBe('standard')
      expect(PhoneContactPurpose.Notification).toBe('notification')
      expect(PhoneContactPurpose.Information).toBe('information')
      expect(PhoneContactPurpose.Emergency).toBe('emergency')
    })
  })

  describe('EmailContactPurpose enum', () => {
    it('should have correct email contact purpose values', () => {
      expect(EmailContactPurpose.Standard).toBe('standard')
      expect(EmailContactPurpose.Notification).toBe('notification')
      expect(EmailContactPurpose.Information).toBe('information')
      expect(EmailContactPurpose.UscdcTracingContactEmail).toBe('USCDCTracingContactEmail')
    })
  })

  describe('AddressContactPurpose enum', () => {
    it('should have correct address contact purpose values', () => {
      expect(AddressContactPurpose.Billing).toBe('billing')
      expect(AddressContactPurpose.Mailing).toBe('mailing')
    })
  })

  describe('ContactCategoryInput enum', () => {
    it('should have correct contact category values', () => {
      expect(ContactCategoryInput.Personal).toBe('personal')
      expect(ContactCategoryInput.Business).toBe('business')
      expect(ContactCategoryInput.Agency).toBe('agency')
      expect(ContactCategoryInput.Other).toBe('other')
    })
  })

  describe('EmergencyContactDeviceType enum', () => {
    it('should have correct emergency contact device type values', () => {
      expect(EmergencyContactDeviceType.Mobile).toBe('mobile')
      expect(EmergencyContactDeviceType.Landline).toBe('landline')
      expect(EmergencyContactDeviceType.Fax).toBe('fax')
    })
  })
})