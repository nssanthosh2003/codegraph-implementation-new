import { mapPassengerDTO, mapSegmentDTO } from '@/modules/prime-booking/components/ancillaries/utils/dtoMapper'

describe('dtoMapper', () => {
  describe('mapPassengerDTO', () => {
    it('maps non-infant passengers to ancillary passenger shape', () => {
      const result = mapPassengerDTO([
        {
          id: 'P1',
          passengerType: 'ADT',
          typeIndex: 0,
          personalDetails: {
            title: 'Mr',
            firstName: 'John',
            lastName: 'Doe',
          },
        },
        {
          id: 'P2',
          passengerType: 'CHD',
          typeIndex: 1,
          personalDetails: {
            title: 'Ms',
            firstName: 'Jane',
            lastName: 'Doe',
          },
        },
      ] as any)

      expect(result).toEqual([
        {
          id: 'P1',
          title: 'Mr',
          firstName: 'John',
          lastName: 'Doe',
          type: 'ADT',
          typeIndex: 0,
        },
        {
          id: 'P2',
          title: 'Ms',
          firstName: 'Jane',
          lastName: 'Doe',
          type: 'CHD',
          typeIndex: 1,
        },
      ])
    })

    it('filters infant passengers out of the ancillary list', () => {
      const result = mapPassengerDTO([
        {
          id: 'P1',
          passengerType: 'INF',
          typeIndex: 0,
          personalDetails: {
            title: 'Inf',
            firstName: 'Baby',
            lastName: 'Doe',
          },
        },
      ] as any)

      expect(result).toEqual([])
    })
  })

  describe('mapSegmentDTO', () => {
    it('creates segment and bound entries for each connection', () => {
      const flightData = [
        {
          flightSegments: [
            { flightId: 'F1', departure: 'NYC', arrival: 'LAX' },
            { flightId: 'F2', departure: 'LAX', arrival: 'SFO' },
          ],
        },
        {
          flightSegments: [
            { flightId: 'F3', departure: 'SFO', arrival: 'SEA' },
          ],
        },
      ]

      const result = mapSegmentDTO(flightData as any)

      expect(result.boundSegments).toEqual([
        expect.objectContaining({ flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' }),
        expect.objectContaining({ flightId: 'F2', boundIndex: 0, label: 'LAX-SFO' }),
        expect.objectContaining({ flightId: '*', boundIndex: 0, label: 'NYC-SFO' }),
        expect.objectContaining({ flightId: 'F3', boundIndex: 1, label: 'SFO-SEA' }),
        expect.objectContaining({ flightId: '*', boundIndex: 1, label: 'SFO-SEA' }),
      ])
      expect(result.flightDetailsToLevelMap.Segment).toHaveLength(3)
      expect(result.flightDetailsToLevelMap.Bound).toEqual([
        expect.objectContaining({ boundIndex: 0, flightId: '*', label: 'NYC-SFO' }),
        expect.objectContaining({ boundIndex: 1, flightId: '*', label: 'SFO-SEA' }),
      ])
      expect(result.flightDetailsMap.F1).toEqual(
        expect.objectContaining({ origin: 'NYC', destination: 'LAX' }),
      )
      expect(result.flightDetailsMap[0]).toEqual(
        expect.objectContaining({ flightId: '*', label: 'NYC-SFO' }),
      )
    })
  })
})