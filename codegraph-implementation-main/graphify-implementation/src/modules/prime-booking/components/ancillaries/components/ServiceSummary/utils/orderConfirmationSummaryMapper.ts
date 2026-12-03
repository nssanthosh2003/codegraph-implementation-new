import type { OrderConfirmation, Passenger, Segment } from '@/modules/prime-booking/components/order-confirmation/models/orderConfirmation-model'
import type { DisplayRow } from './summaryUtils'

type FlightInfo = { origin: string; destination: string; flightLabel: string }

function buildFlightMap(connections: OrderConfirmation['overviewTab']['connections']): Map<string, FlightInfo> {
    const map = new Map<string, FlightInfo>()
    for (const connection of connections) {
        for (const segment of connection.flightTab) {
            map.set(segment.flight.id, {
                origin: segment.departureAirportCode,
                destination: segment.arrivalCode,
                flightLabel: `${segment.flight.airlineCode}${segment.flight.flightNumber}`,
            })
        }
    }
    return map
}

function formatName(pax: Passenger | undefined): string {
    if (!pax) return ''
    return `${pax.firstName} ${pax.lastName}`.trim()
}

function mapSeats(
    segments: Segment[],
    passengers: OrderConfirmation['passenger'],
    flightMap: Map<string, FlightInfo>
): DisplayRow[] {
    const rows: DisplayRow[] = []
    for (const segment of segments) {
        const info = flightMap.get(segment.flight.id)
        const boundSegment = info ? `${info.origin}-${info.destination}` : segment.flight.id
        const flight = info?.flightLabel ?? ''
        for (const seat of segment.seat) {
            const pax = passengers[seat.passengerId]
            const seatPrice = seat.price ?? 0
            rows.push({
                id: `seat-${seat.id}`,
                passengerName: formatName(pax),
                passengerType: pax?.type ?? '',
                serviceCategory: 'Seat',
                serviceName: `Seat (${seat.seatNumber})`,
                code: seat.statusCode,
                boundSegment,
                flight,
                price: seatPrice,
                quantity: 1,
                currency: seat.currencyCode ?? '',
                rowType: 'seat',
                flightId: seat.flightId,
                passengerId: seat.passengerId,
                seatId: seat.id,
                type: 'Seat',
            })
        }
    }
    return rows
}

function mapServices(
    orderConfirmation: OrderConfirmation,
    flightMap: Map<string, FlightInfo>
): DisplayRow[] {
    const services = orderConfirmation.servicesTab?.services ?? []
    const passengers = orderConfirmation.passenger
    return services.map((svc) => {
        const flightId = svc.flightIds?.[0] ?? ''
        const info = flightMap.get(flightId)
        const pax = passengers[svc.travelerId]
        return {
            id: `svc-${svc.travelerId}-${svc.category}-${flightId}`,
            passengerName: formatName(pax),
            passengerType: pax?.type ?? '',
            serviceCategory: svc.category,
            serviceName: svc.serviceName,
            code: svc.categoryType ?? '',
            boundSegment: info ? `${info.origin}-${info.destination}` : flightId,
            flight: info?.flightLabel ?? '',
            price: svc.price,
            quantity: svc.count,
            currency: svc.currencyCode,
            rowType: 'service' as const,
            flightId,
            passengerId: svc.travelerId,
            type: svc.code ?? '',
        }
    })
}

export function mapOrderConfirmationToDisplayRows(orderConfirmation: OrderConfirmation): DisplayRow[] {
    const connections = orderConfirmation.overviewTab?.connections ?? []
    const flightMap = buildFlightMap(connections)
    const allSegments = connections.flatMap((c) => c.flightTab)
    return [
        ...mapSeats(allSegments, orderConfirmation.passenger, flightMap),
        ...mapServices(orderConfirmation, flightMap),
    ]
}
