"use client"

import { useState, useEffect } from "react"
import { fetchServicesCatalogue } from "../services/api-client"
import {
  transformToMealOptions,
  transformToWiFiPackages,
  transformToOtherServices,
  transformToBundles,
} from "../utils/service-transformer"
import type { MealOption, WiFiPackage, OtherService, Bundle } from "../lib/types"

export function useServicesCatalogue(checkoutId: string) {
  const [meals, setMeals] = useState<MealOption[]>([])
  const [wifiPackages, setWifiPackages] = useState<WiFiPackage[]>([])
  const [otherServices, setOtherServices] = useState<OtherService[]>([])
  const [bundles, setBundles] = useState<Bundle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadServices() {
      try {
        setLoading(true)
        console.log("[v0] Fetching services catalogue for checkout:", checkoutId)

        const response = await fetchServicesCatalogue(checkoutId)
        console.log("[v0] Services catalogue response received:", response)

        const transformedMeals = transformToMealOptions(response)
        const transformedWifi = transformToWiFiPackages(response)
        const transformedServices = transformToOtherServices(response)
        const transformedBundles = transformToBundles(response)

        console.log(
          "[v0] Transformed services - Meals:",
          transformedMeals.length,
          "WiFi:",
          transformedWifi.length,
          "Other:",
          transformedServices.length,
          "Bundles:",
          transformedBundles.length,
        )

        setMeals(transformedMeals)
        setWifiPackages(transformedWifi)
        setOtherServices(transformedServices)
        setBundles(transformedBundles)
        setError(null)
      } catch (err) {
        console.error("[v0] Error fetching services catalogue:", err)
        setError(err instanceof Error ? err.message : "Failed to load services")
      } finally {
        setLoading(false)
      }
    }

    if (checkoutId) {
      loadServices()
    }
  }, [checkoutId])

  return { meals, wifiPackages, otherServices, bundles, loading, error }
}
