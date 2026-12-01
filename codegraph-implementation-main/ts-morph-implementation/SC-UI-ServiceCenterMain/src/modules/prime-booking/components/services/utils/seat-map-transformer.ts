// Transform API response to application types

import type { GetSeatMapResponse, SeatElement } from "../lib/api-types"
import type { Seat } from "../lib/types"

export function transformSeatMapToSeats(seatMapResponse: GetSeatMapResponse): Seat[] {
  const seats: Seat[] = []

  if (!seatMapResponse.data?.seatmaps?.[0]?.decks?.[0]) {
    return seats
  }

  const deck = seatMapResponse.data.seatmaps[0].decks[0]
  const elements = deck.elements || []

  elements.forEach((element: SeatElement) => {
    if (!element.seat) return

    // Parse seat number (e.g., "8C" -> row: 8, column: "C")
    const match = element.seat.match(/^(\d+)([A-F])$/)
    if (!match) return

    const row = Number.parseInt(match[1], 10)
    const column = match[2]

    // Determine seat type based on characteristics
    const travelerPricing = element.travelerPricing?.[0]
    const characteristics = travelerPricing?.seatCharacteristicsCodes || []

    let seatType: Seat["type"] = "regular"

    if (!element.available || travelerPricing?.seatAvailabilityStatus === "BLOCKED") {
      seatType = "unavailable"
    } else if (characteristics.includes("EXTRA_LEGROOM") || characteristics.includes("LEG")) {
      seatType = "extraLegroom"
    } else if (characteristics.includes("CHARGEABLE") || characteristics.includes("PAID")) {
      seatType = "paid"
    } else if (characteristics.includes("BASSINET")) {
      seatType = "bassinet"
    } else if (characteristics.includes("ACCESSIBLE") || characteristics.includes("WHEELCHAIR")) {
      seatType = "accessible"
    }

    seats.push({
      row,
      column,
      type: seatType,
      available: element.available,
    })
  })

  return seats
}

export function extractFlightInfo(seatMapResponse: GetSeatMapResponse) {
  const flight = seatMapResponse.data?.flight

  return {
    origin: flight?.departure?.locationCode || "",
    destination: flight?.arrival?.locationCode || "",
    flightNumber: `${flight?.marketingAirlineCode}${flight?.marketingFlightNumber}`,
    cabin: flight?.cabin || "Economy",
  }
}
