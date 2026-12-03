/**
 * 🔍 Cart Debug Utility
 * Comprehensive debugging for cart service integration
 */

import { useSeatServiceStore } from '../store/seat-service-store'

interface CartDebugInfo {
  timestamp: string
  servicesConfirmedInCart: boolean
  confirmedPassengerCount: number
  confirmedServiceCounts: Record<string, number>
  storageDetails: {
    passengerSelections: Record<string, any>
    confirmedPassengerServices: Record<string, any>
  }
}

/**
 * Debug the complete cart state and service flow
 */
export function debugCartState(location: string): CartDebugInfo {
  const {
    servicesConfirmedInCart,
    getConfirmedPassengerSelections,
    getAllPassengerSelections,
    passengerSelections,
    confirmedPassengerServices
  } = useSeatServiceStore.getState()

  const confirmedSelections = getConfirmedPassengerSelections()
  const allSelections = getAllPassengerSelections()

  // Count services by type
  const confirmedServiceCounts = {
    meals: 0,
    wifi: 0,
    baggage: 0,
    others: 0,
    bundles: 0,
    total: 0
  }

  confirmedSelections.forEach(passenger => {
    confirmedServiceCounts.meals += (passenger.meals || []).length
    confirmedServiceCounts.wifi += (passenger.wifi || []).length
    confirmedServiceCounts.baggage += (passenger.baggage || []).length
    confirmedServiceCounts.others += (passenger.others || []).length
    confirmedServiceCounts.bundles += (passenger.bundles || []).length
  })

  confirmedServiceCounts.total = Object.values(confirmedServiceCounts)
    .filter((_, index) => index < 5) // exclude 'total'
    .reduce((sum, count) => sum + count, 0)

  const debugInfo: CartDebugInfo = {
    timestamp: new Date().toISOString(),
    servicesConfirmedInCart,
    confirmedPassengerCount: confirmedSelections.length,
    confirmedServiceCounts,
    storageDetails: {
      passengerSelections: { ...passengerSelections },
      confirmedPassengerServices: { ...confirmedPassengerServices }
    }
  }

  console.log(`🔍 === CART DEBUG: ${location} ===`)
  console.log(`⏰ Time: ${debugInfo.timestamp}`)
  console.log(`🏁 Services Confirmed Flag: ${servicesConfirmedInCart}`)
  console.log(`👥 Confirmed Passengers: ${debugInfo.confirmedPassengerCount}`)
  console.log(`📊 Total Confirmed Services: ${confirmedServiceCounts.total}`)
  console.log(`📋 Service Breakdown:`)
  console.log(`  🍽️ Meals: ${confirmedServiceCounts.meals}`)
  console.log(`  📶 WiFi: ${confirmedServiceCounts.wifi}`)
  console.log(`  🧳 Baggage: ${confirmedServiceCounts.baggage}`)
  console.log(`  🎁 Others: ${confirmedServiceCounts.others}`)
  console.log(`  📦 Bundles: ${confirmedServiceCounts.bundles}`)
  
  // Detailed passenger analysis
  console.log(`🔍 === PASSENGER DETAILS ===`)
  confirmedSelections.forEach((passenger, index) => {
    console.log(`👤 Passenger ${index + 1} (${passenger.passengerId}):`)
    Object.entries(passenger).forEach(([key, services]) => {
      if (key !== 'passengerId' && Array.isArray(services)) {
        console.log(`  ${key}: ${services.length} services`)
        services.forEach((service: any, idx: number) => {
          console.log(`    ${idx + 1}. ${service.name || 'unnamed'} ($${service.price || 0})`)
        })
      }
    })
  })

  // Storage comparison
  console.log(`🔍 === STORAGE COMPARISON ===`)
  console.log(`📋 Regular Passenger Selections (${Object.keys(passengerSelections).length} passengers):`)
  Object.entries(passengerSelections).forEach(([passengerId, selection]) => {
    const serviceCount = Object.entries(selection || {})
      .filter(([key]) => key !== 'passengerId')
      .reduce((sum, [_, services]) => sum + (Array.isArray(services) ? services.length : 0), 0)
    console.log(`  ${passengerId}: ${serviceCount} total services`)
  })

  console.log(`✅ Confirmed Passenger Services (${Object.keys(confirmedPassengerServices).length} passengers):`)
  Object.entries(confirmedPassengerServices).forEach(([passengerId, selection]) => {
    const serviceCount = Object.entries(selection || {})
      .filter(([key]) => key !== 'passengerId')
      .reduce((sum, [_, services]) => sum + (Array.isArray(services) ? services.length : 0), 0)
    console.log(`  ${passengerId}: ${serviceCount} total services`)
  })

  return debugInfo
}

/**
 * Verify cart should display services
 */
export function verifycartShouldShowServices(): boolean {
  const debugInfo = debugCartState('Cart Verification')
  
  const shouldShow = debugInfo.servicesConfirmedInCart && debugInfo.confirmedServiceCounts.total > 0
  
  console.log(`🔍 === CART VISIBILITY CHECK ===`)
  console.log(`✅ Flag Set: ${debugInfo.servicesConfirmedInCart}`)
  console.log(`✅ Has Services: ${debugInfo.confirmedServiceCounts.total > 0}`)
  console.log(`🎯 Should Show Services: ${shouldShow}`)
  
  if (!shouldShow) {
    console.log(`❌ === WHY SERVICES NOT SHOWING ===`)
    if (!debugInfo.servicesConfirmedInCart) {
      console.log(`❌ Flag not set: servicesConfirmedInCart = ${debugInfo.servicesConfirmedInCart}`)
    }
    if (debugInfo.confirmedServiceCounts.total === 0) {
      console.log(`❌ No confirmed services: total = ${debugInfo.confirmedServiceCounts.total}`)
      console.log(`💡 HINT: Services may not be moved to confirmedPassengerServices yet`)
    }
  }
  
  return shouldShow
}