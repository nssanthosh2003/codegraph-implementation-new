import {
  getPassengerThresholdForInView,
  initializePassengerAssociationItem,
  mergeContactsFromStoreByTid,
  mergePassengersWithStoreIds,
} from '../../../../../../src/modules/prime-booking/components/passengers-details/utils/PassengerFormComposer.utilts'

describe('PassengerFormComposer.utilts', () => {
  describe('initializePassengerAssociationItem', () => {
    it('creates an association item with defaults', () => {
      expect(initializePassengerAssociationItem('pax-1')).toEqual({
        passengerId: 'pax-1',
        passengerTitle: '',
        isSelected: false,
        selectedBy: '',
      })
    })
  })

  describe('getPassengerThresholdForInView', () => {
    it('returns ADT threshold from map', () => {
      expect(getPassengerThresholdForInView('ADT')).toBe(0.5)
    })

    it('returns fallback threshold for unknown type', () => {
      expect(getPassengerThresholdForInView('INF')).toBe(0.85)
    })

    it('returns fallback threshold for empty type', () => {
      expect(getPassengerThresholdForInView('')).toBe(0.85)
    })
  })

  describe('mergeContactsFromStoreByTid', () => {
    const formContact1 = {
      mobileNumber: { tid: 'm1', mobileNumber: '111', id: '' },
      email: { tid: 'e1', email: 'a@test.com', id: '' },
    }
    const formContact2 = {
      mobileNumber: { tid: 'm2', mobileNumber: '222', id: '' },
      email: { tid: 'e2', email: 'b@test.com', id: '' },
    }

    it('returns empty array when form contacts are undefined', () => {
      expect(mergeContactsFromStoreByTid(undefined, [])).toEqual([])
    })

    it('merges ids by matching mobile tid', () => {
      const result = mergeContactsFromStoreByTid([formContact1 as any], [
        {
          mobileNumber: { tid: 'm1', mobileNumber: '111', id: 'mobile-id-1' },
          email: { tid: 'z', email: 'other@test.com', id: 'email-id-x' },
        } as any,
      ])

      expect(result[0].mobileNumber?.id).toBe('mobile-id-1')
      expect(result[0].email?.id).toBe('email-id-x')
    })

    it('merges ids by matching email tid', () => {
      const result = mergeContactsFromStoreByTid([formContact1 as any], [
        {
          mobileNumber: { tid: 'x', mobileNumber: '111', id: 'mobile-id-x' },
          email: { tid: 'e1', email: 'a@test.com', id: 'email-id-1' },
        } as any,
      ])

      expect(result[0].mobileNumber?.id).toBe('mobile-id-x')
      expect(result[0].email?.id).toBe('email-id-1')
    })

    it('falls back to index-based merge when no tid match', () => {
      const result = mergeContactsFromStoreByTid([formContact1 as any], [
        {
          mobileNumber: { tid: 'x', mobileNumber: '111', id: 'mobile-id-fallback' },
          email: { tid: 'y', email: 'a@test.com', id: 'email-id-fallback' },
        } as any,
      ])

      expect(result[0].mobileNumber?.id).toBe('mobile-id-fallback')
      expect(result[0].email?.id).toBe('email-id-fallback')
    })

    it('keeps form contact unchanged when no matching store contact exists', () => {
      const result = mergeContactsFromStoreByTid([formContact1 as any, formContact2 as any], [
        {
          mobileNumber: { tid: 'm1', mobileNumber: '111', id: 'mobile-id-1' },
          email: { tid: 'e1', email: 'a@test.com', id: 'email-id-1' },
        } as any,
      ])

      expect(result[1]).toEqual(formContact2)
    })
  })

  describe('mergePassengersWithStoreIds', () => {
    const makePassenger = (id: string) => ({
      id,
      personalDetails: {
        title: '',
        firstName: '',
        lastName: '',
        gender: '',
        dob: undefined,
        memberId: '',
        loyaltyProgram: '',
        associationId: '',
        frequentFlyerId: '',
        frequentFlyerTid: '',
      },
      contact: [
        {
          mobileNumber: { tid: `${id}-m`, mobileNumber: '111', id: '' },
          email: { tid: `${id}-e`, email: 'a@test.com', id: '' },
        },
      ],
    })

    it('returns unchanged passenger when no store match exists', () => {
      const pax = makePassenger('p1')
      const result = mergePassengersWithStoreIds([pax as any], [])

      expect(result.updatedPassengers).toEqual([pax])
      expect(result.apiIdUpdates).toEqual([])
    })

    it('merges frequent flyer ids and contact ids when store match exists', () => {
      const pax = makePassenger('p1')
      const storePax = {
        ...makePassenger('p1'),
        personalDetails: {
          ...makePassenger('p1').personalDetails,
          frequentFlyerId: 'ff-id-1',
          frequentFlyerTid: 'ff-tid-1',
        },
        contact: [
          {
            mobileNumber: { tid: 'p1-m', mobileNumber: '111', id: 'mobile-id-1' },
            email: { tid: 'p1-e', email: 'a@test.com', id: 'email-id-1' },
          },
        ],
      }

      const result = mergePassengersWithStoreIds([pax as any], [storePax as any])

      expect(result.updatedPassengers[0].personalDetails.frequentFlyerId).toBe('ff-id-1')
      expect(result.updatedPassengers[0].personalDetails.frequentFlyerTid).toBe('ff-tid-1')
      expect(result.updatedPassengers[0].contact?.[0].mobileNumber?.id).toBe('mobile-id-1')
      expect(result.updatedPassengers[0].contact?.[0].email?.id).toBe('email-id-1')
      expect(result.apiIdUpdates).toEqual([
        {
          passengerId: 'p1',
          frequentFlyerId: 'ff-id-1',
          frequentFlyerTid: 'ff-tid-1',
        },
      ])
    })

    it('handles missing frequent flyer fields in store by setting empty defaults', () => {
      const pax = makePassenger('p1')
      const storePax = {
        ...makePassenger('p1'),
        personalDetails: {
          ...makePassenger('p1').personalDetails,
          frequentFlyerId: undefined,
          frequentFlyerTid: undefined,
        },
      }

      const result = mergePassengersWithStoreIds([pax as any], [storePax as any])
      expect(result.updatedPassengers[0].personalDetails.frequentFlyerId).toBe('')
      expect(result.updatedPassengers[0].personalDetails.frequentFlyerTid).toBe('')
    })

    it('produces api updates only for matched passengers', () => {
      const p1 = makePassenger('p1')
      const p2 = makePassenger('p2')
      const storeP2 = {
        ...makePassenger('p2'),
        personalDetails: {
          ...makePassenger('p2').personalDetails,
          frequentFlyerId: 'ff-id-2',
          frequentFlyerTid: 'ff-tid-2',
        },
      }

      const result = mergePassengersWithStoreIds([p1 as any, p2 as any], [storeP2 as any])

      expect(result.apiIdUpdates).toEqual([
        {
          passengerId: 'p2',
          frequentFlyerId: 'ff-id-2',
          frequentFlyerTid: 'ff-tid-2',
        },
      ])
    })
  })
})
