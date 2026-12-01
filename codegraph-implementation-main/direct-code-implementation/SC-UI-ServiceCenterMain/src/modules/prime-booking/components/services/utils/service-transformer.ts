// Transform services API response to application types

import type { GetServicesCatalogueResponse, SKUDetails } from "../lib/api-types"
import type { MealOption, WiFiPackage, OtherService, Bundle } from "../lib/types"

export function transformToMealOptions(
  serviceResponse: GetServicesCatalogueResponse,
  filterPassengerId?: string,
  filterFlightId?: string
): MealOption[] {
  const meals: MealOption[] = []
  const processedIds = new Set<string>()

  serviceResponse.getServicesCatalogue.connections.forEach((connection) => {
    connection.passengers.forEach((passenger) => {
      if (filterPassengerId && passenger.id !== filterPassengerId) {
        return;
      }
        passenger.availableServices?.SKU?.forEach((sku: SKUDetails) => {
        if (sku.services.some((s) => s.services.includes("MEAL") || s.services.includes("FOOD"))) {
          if (!processedIds.has(sku.SKUId)) {
            processedIds.add(sku.SKUId)
            meals.push({
              id: sku.SKUId,
              name: sku.SKUName,
              description: sku.SKUCode,
              price: sku.prices.totalPrices.totalAmount,
              category: determineMealCategory(sku.SKUName),
              customizable: true,
            })
          }
        }
      })
      
      passenger.segments?.forEach((segment) => {
        if (filterFlightId && segment.flightId !== filterFlightId) {
          return;
        }
        
        segment.SKUs?.forEach((sku: any) => {
          if (sku.serviceCategory === "Meal" || sku.unitType === "Meal" || 
              (sku.name && (sku.name.toLowerCase().includes("meal") || 
                           sku.name.toLowerCase().includes("breakfast") ||
                           sku.name.toLowerCase().includes("lunch") ||
                           sku.name.toLowerCase().includes("dinner") ||
                           sku.name.toLowerCase().includes("combo")))) {
            
            if (!processedIds.has(sku.id)) {
              processedIds.add(sku.id)
              const price = sku.price?.totalPrices?.[0]?.totalAmount ?? 0
              meals.push({
                id: sku.id,
                name: sku.name,
                description: sku.name,
                price: price,
                category: determineMealCategory(sku.name),
                customizable: true,
              })
            }
          }
        })
      })
    })
  })

  return meals
}

export function transformToWiFiPackages(
  serviceResponse: GetServicesCatalogueResponse,
  filterPassengerId?: string,
  filterFlightId?: string
): WiFiPackage[] {
  const packages: WiFiPackage[] = []
  const processedIds = new Set<string>()

  serviceResponse.getServicesCatalogue.connections.forEach((connection) => {
    connection.passengers.forEach((passenger) => {
      // Skip if filtering by passenger and this isn't the target passenger
      if (filterPassengerId && passenger.id !== filterPassengerId) {
        return;
      }
      
      // Process services from availableServices (legacy structure)
      passenger.availableServices?.SKU?.forEach((sku: SKUDetails) => {
        if (sku.services.some((s) => s.services.includes("WIFI") || s.services.includes("INTERNET"))) {
          if (!processedIds.has(sku.SKUId)) {
            processedIds.add(sku.SKUId)
            packages.push({
              id: sku.SKUId,
              name: sku.SKUName,
              duration: extractDuration(sku.SKUName),
              price: sku.prices.totalPrices.totalAmount,
              type: sku.SKUName.toLowerCase().includes("streaming") ? "streaming" : "browsing",
            })
          }
        }
      })
      
      // Process services from segments (current API structure)
      passenger.segments?.forEach((segment) => {
        // Skip if filtering by flight and this isn't the target flight
        if (filterFlightId && segment.flightId !== filterFlightId) {
          return;
        }
        
        segment.SKUs?.forEach((sku: any) => {
          if (sku.serviceCategory === "Wifi" || sku.unitType === "Wifi" || 
              (sku.name && (sku.name.toLowerCase().includes("wifi") || 
                           sku.name.toLowerCase().includes("internet") ||
                           sku.name.toLowerCase().includes("streaming")))) {
            
            console.log('============== Services Price Checking ==============');
            console.log(`📶 WiFi Transformer - Processing SKU:`, sku.name);
            console.log(`📶 WiFi Transformer - SKU price object:`, sku.price);
            
            if (!processedIds.has(sku.id)) {
              processedIds.add(sku.id)
              const price = sku.price?.totalPrices?.[0]?.totalAmount ?? 0
              console.log(`📶 WiFi Transformer - Extracted price: ${price} from`, sku.price?.totalPrices?.[0]);
              packages.push({
                id: sku.id,
                name: sku.name,
                duration: extractDuration(sku.name),
                price: price,
                type: sku.name.toLowerCase().includes("streaming") ? "streaming" : "browsing",
              })
            }
          }
        })
      })
    })
  })

  return packages
}

export function transformToOtherServices(
  serviceResponse: GetServicesCatalogueResponse,
  filterPassengerId?: string,
  filterFlightId?: string
): OtherService[] {
  const services: OtherService[] = []
  const processedIds = new Set<string>()

  serviceResponse.getServicesCatalogue.connections.forEach((connection) => {
    connection.passengers.forEach((passenger) => {
      // Skip if filtering by passenger and this isn't the target passenger
      if (filterPassengerId && passenger.id !== filterPassengerId) {
        return;
      }
      
      // Process services from availableServices (legacy structure)
      passenger.availableServices?.SKU?.forEach((sku: SKUDetails) => {
        const serviceTypes = sku.services.flatMap((s) => s.services)
        const isOtherService = !serviceTypes.some((s) => ["MEAL", "FOOD", "WIFI", "INTERNET", "SEAT"].includes(s))

        if (isOtherService && !processedIds.has(sku.SKUId)) {
          processedIds.add(sku.SKUId)
          services.push({
            id: sku.SKUId,
            name: sku.SKUName,
            description: `Up to ${sku.restrictions?.join(", ") || "32 kg"}`,
            price: sku.prices.totalPrices.totalAmount,
          })
        }
      })
      
      // Process services from segments (current API structure)
      passenger.segments?.forEach((segment) => {
        // Skip if filtering by flight and this isn't the target flight
        if (filterFlightId && segment.flightId !== filterFlightId) {
          return;
        }
        
        segment.SKUs?.forEach((sku: any) => {
          const isWifiOrMeal = sku.serviceCategory === "Wifi" || sku.unitType === "Wifi" ||
                              sku.serviceCategory === "Meal" || sku.unitType === "Meal" ||
                              (sku.name && (sku.name.toLowerCase().includes("wifi") || 
                                           sku.name.toLowerCase().includes("internet") ||
                                           sku.name.toLowerCase().includes("streaming") ||
                                           sku.name.toLowerCase().includes("meal") || 
                                           sku.name.toLowerCase().includes("breakfast") ||
                                           sku.name.toLowerCase().includes("lunch") ||
                                           sku.name.toLowerCase().includes("dinner") ||
                                           sku.name.toLowerCase().includes("combo")))
          
          if (!isWifiOrMeal && sku.name && !processedIds.has(sku.id)) {
            processedIds.add(sku.id)
            const price = sku.price?.totalPrices?.[0]?.totalAmount ?? 0
            services.push({
              id: sku.id,
              name: sku.name,
              description: sku.name,
              price: price,
            })
          }
        })
      })
    })
  })

  return services
}

export function transformToBundles(
  serviceResponse: GetServicesCatalogueResponse,
  filterPassengerId?: string,
  filterFlightId?: string
): Bundle[] {
  const bundles: Bundle[] = []
  const processedIds = new Set<string>()

  serviceResponse.getServicesCatalogue.connections.forEach((connection) => {
    connection.passengers.forEach((passenger) => {
      // Skip if filtering by passenger and this isn't the target passenger
      if (filterPassengerId && passenger.id !== filterPassengerId) {
        return;
      }
      
      // Process services from availableServices (legacy structure)
      passenger.availableServices?.SKU?.forEach((sku: SKUDetails) => {
        if (sku.SKUName.toLowerCase().includes("bundle") || sku.SKUName.toLowerCase().includes("pack")) {
          if (!processedIds.has(sku.SKUId)) {
            processedIds.add(sku.SKUId)
            bundles.push({
              id: sku.SKUId,
              name: sku.SKUName,
              description: sku.SKUCode,
              price: sku.prices.totalPrices.totalAmount,
              features: extractBundleFeatures(sku),
            })
          }
        }
      })
      
      // Process services from segments (current API structure)
      passenger.segments?.forEach((segment) => {
        // Skip if filtering by flight and this isn't the target flight
        if (filterFlightId && segment.flightId !== filterFlightId) {
          return;
        }
        
        segment.SKUs?.forEach((sku: any) => {
          if (sku.name && (sku.name.toLowerCase().includes("bundle") || sku.name.toLowerCase().includes("pack"))) {
            if (!processedIds.has(sku.id)) {
              processedIds.add(sku.id)
              const price = sku.price?.totalPrices?.[0]?.totalAmount ?? 0
              bundles.push({
                id: sku.id,
                name: sku.name,
                description: sku.name,
                price: price,
                features: [{ // Default features for bundle
                  icon: "bundle",
                  title: sku.serviceCategory || "Service Bundle",
                  description: sku.name,
                }],
              })
            }
          }
        })
      })
    })
  })

  return bundles
}

function determineMealCategory(mealName: string): MealOption["category"] {
  const name = mealName.toLowerCase()
  if (name.includes("veg") || name.includes("vegetarian")) return "veg"
  if (name.includes("breakfast")) return "breakfast"
  if (name.includes("kids") || name.includes("child")) return "kids"
  return "non-veg"
}

function extractDuration(name: string): string {
  if (name.includes("1 Hour")) return "1 Hour"
  if (name.includes("3 Hour")) return "3 Hour"
  if (name.includes("Full Flight")) return "Full Flight"
  return "Full Flight"
}

function extractBundleFeatures(sku: SKUDetails) {
  return sku.services
    .flatMap((s) => s.services)
    .map((service) => ({
      icon: getServiceIcon(service),
      title: service.replace(/_/g, " "),
      description: `Includes ${service.toLowerCase()}`,
    }))
}

function getServiceIcon(service: string): string {
  const iconMap: Record<string, string> = {
    SEAT: "seat",
    MEAL: "meal",
    BAGGAGE: "baggage",
    PRIORITY: "priority",
    LOUNGE: "lounge",
  }
  return iconMap[service] || "service"
}
