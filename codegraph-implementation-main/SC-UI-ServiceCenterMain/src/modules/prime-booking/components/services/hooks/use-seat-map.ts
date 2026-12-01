"use client"

import { useState, useEffect } from "react"
import { fetchSeatMap } from "@/services/api-client"
import { transformSeatMapToSeats, extractFlightInfo } from "@/utils/seat-map-transformer"
import type { Seat } from "../lib/types"

export function useSeatMap(checkoutId: string, flightId: string) {
  const [seats, setSeats] = useState<Seat[]>([])
  const [flightInfo, setFlightInfo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadSeatMap() {
      try {
        setLoading(true)
        console.log("[v0] Fetching seat map for checkout:", checkoutId, "flight:", flightId)

        const response = await fetchSeatMap(checkoutId, flightId)
        console.log("[v0] Seat map response received:", response)

        const transformedSeats = transformSeatMapToSeats(response)
        const flight = extractFlightInfo(response)

        console.log("[v0] Transformed seats:", transformedSeats.length)

        // setSeats(transformedSeats)
        setFlightInfo(flight)
        setError(null)
      } catch (err) {
        console.error("[v0] Error fetching seat map:", err)
        setError(err instanceof Error ? err.message : "Failed to load seat map")
      } finally {
        setLoading(false)
      }
    }

    if (checkoutId && flightId) {
      loadSeatMap()
    }
  }, [checkoutId, flightId])

  return { seats, flightInfo, loading, error }
}
