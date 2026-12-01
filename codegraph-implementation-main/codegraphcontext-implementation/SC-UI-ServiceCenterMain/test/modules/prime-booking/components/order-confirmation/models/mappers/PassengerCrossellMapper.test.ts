import { mapPassengerCrossellDetails } from '@/modules/prime-booking/components/order-confirmation/models/mappers/PassengerCrossellMapper'

// ─── helpers ────────────────────────────────────────────────────────────────

const makePassenger = (overrides: any = {}) => ({
  id: 'PT1',
  passengerTypeCode: 'ADT',
  identityDetails: {
    firstName: 'John',
    lastName: 'Doe',
    title: 'mr',
    dateOfBirth: '1985-06-15',
    accompanyingTravelerId: null,
  },
  contactDetails: {
    mobile: [{ number: '+358501234567', purpose: 'standard', countryCode: '+358' }],
    email: [{ emailAddress: 'john.doe@example.com', purpose: 'standard' }],
  },
  ...overrides,
})

const makeResponse = (passengers: any[]) => ({
  response: { passengers },
})

// ─── mapPassengerCrossellDetails ─────────────────────────────────────────────

describe('mapPassengerCrossellDetails', () => {
  describe('null / empty guards', () => {
    it('returns empty array for null input', () => {
      expect(mapPassengerCrossellDetails(null)).toEqual([])
    })

    it('returns empty array for undefined input', () => {
      expect(mapPassengerCrossellDetails(undefined)).toEqual([])
    })

    it('returns empty array when passengers array is empty', () => {
      expect(mapPassengerCrossellDetails(makeResponse([]) as any)).toEqual([])
    })

    it('returns empty array when response is missing', () => {
      expect(mapPassengerCrossellDetails({} as any)).toEqual([])
    })

    it('returns empty array when passengers is not an array', () => {
      expect(mapPassengerCrossellDetails({ response: { passengers: 'invalid' } } as any)).toEqual([])
    })
  })

  describe('basic mapping', () => {
    it('maps a single passenger', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(result).toHaveLength(1)
    })

    it('maps passenger id', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(result[0].id).toBe('PT1')
    })

    it('maps passengerType from passengerTypeCode', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(result[0].passengerType).toBe('ADT')
    })

    it('defaults passengerType to ADT when missing', () => {
      const p = makePassenger({ passengerTypeCode: undefined })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect(result[0].passengerType).toBe('ADT')
    })

    it('generates typeIndex as sequential index', () => {
      const result = mapPassengerCrossellDetails(
        makeResponse([makePassenger(), makePassenger({ id: 'PT2' })]) as any
      )
      expect(result[0].typeIndex).toBe(0)
      expect(result[1].typeIndex).toBe(1)
    })

    it('sets isPrimaryContact true for first passenger', () => {
      const result = mapPassengerCrossellDetails(
        makeResponse([makePassenger(), makePassenger({ id: 'PT2' })]) as any
      )
      expect(result[0].isPrimaryContact).toBe(true)
      expect(result[1].isPrimaryContact).toBe(false)
    })

    it('sets isDirty to false', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(result[0].isDirty).toBe(false)
    })

    it('sets isSecureFlight to false', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(result[0].isSecureFlight).toBe(false)
    })
  })

  describe('personal details', () => {
    it('maps firstName', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0].personalDetails as any).firstName).toBe('John')
    })

    it('maps lastName', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0].personalDetails as any).lastName).toBe('Doe')
    })

    it('maps title normalizing to lowercase', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0].personalDetails as any).title).toBe('mr')
    })

    it('maps upper case title MR correctly', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, title: 'MR' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).title).toBe('mr')
    })

    it('maps MRS title', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, title: 'MRS' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).title).toBe('mrs')
    })

    it('maps MS title', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, title: 'MS' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).title).toBe('ms')
    })

    it('maps unknown title as empty string', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, title: 'UNKNOWN' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).title).toBe('')
    })

    it('maps title with period (mr.)', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, title: 'mr.' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).title).toBe('mr')
    })

    it('maps dateOfBirth as Date object', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0].personalDetails as any).dob).toBeInstanceOf(Date)
    })

    it('maps invalid dateOfBirth as undefined', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, dateOfBirth: 'invalid-date' } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).dob).toBeUndefined()
    })

    it('maps missing dateOfBirth as undefined', () => {
      const p = makePassenger({ identityDetails: { ...makePassenger().identityDetails, dateOfBirth: undefined } })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).dob).toBeUndefined()
    })

    it('maps accompanyingTravelerId as associationId', () => {
      const p = makePassenger({
        identityDetails: { ...makePassenger().identityDetails, accompanyingTravelerId: 'PT2' },
      })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0].personalDetails as any).associationId).toBe('PT2')
    })

    it('maps empty associationId when accompanyingTravelerId is null', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0].personalDetails as any).associationId).toBe('')
    })
  })

  describe('contact mapping', () => {
    it('maps contact as array with one entry', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect(Array.isArray(result[0].contact)).toBe(true)
      expect((result[0].contact as any[]).length).toBe(1)
    })

    it('maps mobile number', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.mobileNumber.mobileNumber).toBe('+358501234567')
    })

    it('maps country code', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.countryCode).toBe('+358')
    })

    it('maps email address', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.email.email).toBe('john.doe@example.com')
    })

    it('maps contactCategory as personal', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.contactCategory).toBe('personal')
    })

    it('falls back to landline when mobile is missing', () => {
      const p = makePassenger({
        contactDetails: {
          landline: [{ number: '+358409876543', purpose: 'standard', countryCode: '+358' }],
          email: [{ emailAddress: 'test@test.com', purpose: 'standard' }],
        },
      })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.contactType).toBe('landline')
      expect(contact.mobileNumber.mobileNumber).toBe('+358409876543')
    })

    it('falls back to fax when mobile and landline missing', () => {
      const p = makePassenger({
        contactDetails: {
          fax: [{ number: '+35812345678', purpose: 'standard', countryCode: '+358' }],
          email: [],
        },
      })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.contactType).toBe('fax')
    })

    it('returns empty mobile when no contact details', () => {
      const p = makePassenger({ contactDetails: undefined })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.mobileNumber.mobileNumber).toBe('')
    })

    it('generates mobileNumber tid using passenger id', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.mobileNumber.tid).toBe('PT1_m_0')
    })

    it('generates email tid using passenger id', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      const contact = (result[0].contact as any[])[0]
      expect(contact.email.tid).toBe('PT1_e_0')
    })
  })

  describe('_apiData', () => {
    it('includes passengerTypeCode in _apiData', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0] as any)._apiData.passengerTypeCode).toBe('ADT')
    })

    it('includes oldPassengerId in _apiData', () => {
      const result = mapPassengerCrossellDetails(makeResponse([makePassenger()]) as any)
      expect((result[0] as any)._apiData.oldPassengerId).toBe('PT1')
    })

    it('sets oldPassengerId to undefined when passenger id is missing', () => {
      const p = makePassenger({ id: undefined })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect((result[0] as any)._apiData.oldPassengerId).toBeUndefined()
    })
  })

  describe('multiple passengers', () => {
    it('maps multiple passengers correctly', () => {
      const passengers = [
        makePassenger({ id: 'PT1' }),
        makePassenger({ id: 'PT2', passengerTypeCode: 'CHD' }),
        makePassenger({ id: 'PT3', passengerTypeCode: 'INF' }),
      ]
      const result = mapPassengerCrossellDetails(makeResponse(passengers) as any)
      expect(result).toHaveLength(3)
      expect(result[1].passengerType).toBe('CHD')
      expect(result[2].passengerType).toBe('INF')
    })

    it('generates fallback id when passenger id missing', () => {
      const p = makePassenger({ id: undefined })
      const result = mapPassengerCrossellDetails(makeResponse([p]) as any)
      expect(result[0].id).toBe('PT1')
    })
  })
})
