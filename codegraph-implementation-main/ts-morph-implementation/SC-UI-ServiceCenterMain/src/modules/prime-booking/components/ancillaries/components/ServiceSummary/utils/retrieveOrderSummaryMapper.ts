import type { RetrieveOrderResponse, Passengers, Seats, Services } from '@/shared/services/order-retrieve/api.models'
import type { DisplayRow } from './summaryUtils'

type FlightInfo = { origin: string; destination: string; flightLabel: string }

function buildFlightLookup(dataList: RetrieveOrderResponse['dataList']): Map<string, FlightInfo> {
    const map = new Map<string, FlightInfo>()
    const flights = (dataList?.flights ?? {}) as Record<string, { departure?: { locationCode?: string }; arrival?: { locationCode?: string }; marketingAirlineCode?: string; marketingFlightNumber?: string }>
    for (const [flightId, fd] of Object.entries(flights)) {
        map.set(flightId, {
            origin: fd.departure?.locationCode ?? '',
            destination: fd.arrival?.locationCode ?? '',
            flightLabel: `${fd.marketingAirlineCode ?? ''}${fd.marketingFlightNumber ?? ''}`,
        })
    }
    return map
}

function buildPassengerMap(passengers: Passengers[]): Map<string, Passengers> {
    return new Map(passengers.map((p) => [p.id, p]))
}

function mapSeats(
    seats: Array<Seats | null | undefined>,
    passengerMap: Map<string, Passengers>,
    flightMap: Map<string, FlightInfo>
): DisplayRow[] {
    const rows: DisplayRow[] = []
    for (const seat of seats) {
        if (!seat) continue
        const info = flightMap.get(seat.flightId)
        const boundSegment = info ? `${info.origin}-${info.destination}` : seat.flightId
        const flight = info?.flightLabel ?? ''
        for (const selection of seat.seatSelections) {
            const pax = passengerMap.get(selection.travelerId)
            const unitPrice = seat.price?.unitPrices?.find(u => u?.travelerIds?.includes(selection.travelerId))
            const price = unitPrice?.prices?.[0]?.totalAmount ?? 0
            const currency = unitPrice?.prices?.[0]?.currencyCode ?? ''
            rows.push({
                id: `seat-${seat.id}-${selection.travelerId}`,
                passengerName: pax ? `${pax.identityDetails.firstName} ${pax.identityDetails.lastName}` : selection.travelerId,
                passengerType: pax?.passengerTypeCode ?? '',
                serviceCategory: "Seat",
                serviceName: `${price > 0 ? 'Chargeable Seat' : 'Free Seat'} (${selection.seatNumber})`,
                code: '',
                boundSegment,
                flight,
                price,
                quantity: 1,
                currency,
                rowType: 'seat',
                flightId: seat.flightId,
                passengerId: selection.travelerId,
                seatId: seat.id,
                type: "Seat",
                paymentStatus: seat.paymentStatus ?? null,
            })
        }
    }
    return rows
}

function mapServices(
    services: Array<Services | null | undefined>,
    passengerMap: Map<string, Passengers>,
    flightMap: Map<string, FlightInfo>
): DisplayRow[] {
    return services
        .filter((svc): svc is Services => !!svc)
        .map((svc) => {
            const flightId = svc.flightIds?.[0] ?? ''
            const info = flightMap.get(flightId)
            const pax = passengerMap.get(svc.travelerId)
            console.log(`Type: ${svc.categoryType}`)
            return {
                id: `svc-${svc.travelerId}-${svc.code}-${flightId}`,
                passengerName: pax ? `${pax.identityDetails.firstName} ${pax.identityDetails.lastName}` : svc.travelerId,
                passengerType: pax?.passengerTypeCode ?? '',
                serviceCategory: svc.categoryType ?? svc.type ?? '',
                serviceName: svc.description ?? svc.name ?? '',
                code: svc.code,
                boundSegment: info ? `${info.origin}-${info.destination}` : flightId,
                flight: info?.flightLabel ?? '',
                price: svc.price?.totalPrices?.[0]?.totalAmount ?? 0,
                quantity: svc.quantity,
                currency: svc.price?.totalPrices?.[0]?.currencyCode ?? '',
                rowType: 'service',
                flightId,
                passengerId: svc.travelerId,
                type: svc.categoryType ?? svc.type ?? '',
                paymentStatus: svc.paymentStatus ?? null,
            }
        })
    
}

export function mapRetrieveOrderToDisplayRows(data: RetrieveOrderResponse | { response?: RetrieveOrderResponse }): DisplayRow[] {
    // Handle both direct RetrieveOrderResponse and wrapped { response: RetrieveOrderResponse }
    const response = 'response' in data && data.response ? data.response : data as RetrieveOrderResponse
    
    const flightMap = buildFlightLookup(response.dataList)
    const passengerMap = buildPassengerMap(response.passengers ?? [])
    return [
        ...mapSeats(response.seats ?? [], passengerMap, flightMap),
        ...mapServices(response.services ?? [], passengerMap, flightMap),
    ]
}
