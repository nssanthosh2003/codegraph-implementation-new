import { useServicesStore } from '../store/servicesStore'
import { ServiceItem } from '../store/subModels/servicesModels'

/**
 * Services Tabs utility function - reads from Unit Model API data
 * Gets tab names from API stored values in ServiceItem models
 * @param passengerId - Optional passenger ID to filter services
 * @returns Array of tab names from API unitType values with Others→Extras mapping
 */
export function servicestabs(passengerId?: string): string[] {
  console.log('========== Services Tabs from Unit Model ===========')
  
  const servicesStore = useServicesStore.getState()
  console.log('🔍 Complete ServicesStore State:', {
    boundLevelServices: Object.keys(servicesStore.boundLevelServices),
    boundLevelServicesCount: Object.keys(servicesStore.boundLevelServices).length,
    flightLevelServices: Object.keys(servicesStore.flightLevelServices),
    flightLevelServicesCount: Object.keys(servicesStore.flightLevelServices).length,
    servicesData: servicesStore.servicesData ? 'EXISTS' : 'NULL'
  })
  
  const allTabNames = new Set<string>()
  
  // Get services from bound level services (API level: "Bound")
  const boundServices = servicesStore.boundLevelServices
  console.log('🔍 BoundLevelServices keys:', Object.keys(boundServices))
  
  if (passengerId) {
    console.log('🔍 Looking for passenger:', passengerId)
    if (boundServices[passengerId]) {
      console.log('✅ Found passenger data in BoundLevelServices')
      const passengerData = boundServices[passengerId]
      console.log('🔍 Passenger connections count:', passengerData.connections?.length || 0)
      
      if (passengerData.connections) {
        passengerData.connections.forEach((connection: any, connIndex: number) => {
          console.log(`🔍 Connection ${connIndex + 1}:`, {
            origin: connection.connectionInfo?.origin,
            destination: connection.connectionInfo?.destination,
            hasServices: !!connection.services,
            servicesKeys: Object.keys(connection.services || {})
          })
          
          if (connection.services) {
            // Services structure: [unitType][serviceCategory] -> ServiceItem[]
            Object.entries(connection.services).forEach(([unitType, categorizedServices]: [string, any]) => {
              // Convert API unitType to tab name (Others → Extras)
              const tabName = unitType.toLowerCase() === 'others' ? 'Extras' : unitType
              allTabNames.add(tabName)
              
              console.log(`🏷️ Found unitType: "${unitType}" → Tab: "${tabName}"`)
            })
          }
        })
      }
    } else {
      console.log('❌ Passenger not found in BoundLevelServices')
    }
  } else {
    console.log('🔍 No specific passenger - checking all passengers')
    // Get from all passengers
    Object.values(boundServices).forEach((passengerData: any) => {
      if (passengerData.connections) {
        passengerData.connections.forEach((connection: any) => {
          if (connection.services) {
            Object.entries(connection.services).forEach(([unitType, categorizedServices]: [string, any]) => {
              // Convert API unitType to tab name (Others → Extras)  
              const tabName = unitType.toLowerCase() === 'others' ? 'Extras' : unitType
              allTabNames.add(tabName)
              
              console.log(`🏷️ Found unitType: "${unitType}" → Tab: "${tabName}"`)
            })
          }
        })
      }
    })
  }
  
  // Get services from flight level services (API level: "Flight") 
  const flightServices = servicesStore.flightLevelServices
  console.log('🔍 FlightLevelServices keys:', Object.keys(flightServices))
  
  if (passengerId) {
    console.log('🔍 Looking for passenger in flight services:', passengerId)
    if (flightServices[passengerId]) {
      console.log('✅ Found passenger data in FlightLevelServices')
      const passengerFlights = flightServices[passengerId]
      console.log('🔍 Passenger flight connections count:', passengerFlights.connections?.length || 0)
      
      if (passengerFlights.connections) {
        passengerFlights.connections.forEach((connection: any, connIndex: number) => {
          console.log(`🔍 Flight Connection ${connIndex + 1}:`, {
            origin: connection.connectionInfo?.origin,
            destination: connection.connectionInfo?.destination,
            hasFlightSegments: !!connection.flightSegments,
            flightSegmentIds: Object.keys(connection.flightSegments || {})
          })
          
          if (connection.flightSegments) {
            Object.values(connection.flightSegments).forEach((flightSegment: any) => {
              console.log(`🔍 Flight Segment ${flightSegment.flightId}:`, {
                hasServices: !!flightSegment.services,
                servicesKeys: Object.keys(flightSegment.services || {})
              })
              
              if (flightSegment.services) {
                Object.entries(flightSegment.services).forEach(([unitType, categorizedServices]: [string, any]) => {
                  const tabName = unitType.toLowerCase() === 'others' ? 'Extras' : unitType
                  allTabNames.add(tabName)
                  
                  console.log(`🏷️ Found unitType: "${unitType}" → Tab: "${tabName}"`)
                })
              }
            })
          }
        })
      }
    } else {
      console.log('❌ Passenger not found in FlightLevelServices')
    }
  } else {
    console.log('🔍 No specific passenger - checking all passengers in flight services')
    Object.values(flightServices).forEach((passengerFlights: any) => {
      if (passengerFlights.connections) {
        passengerFlights.connections.forEach((connection: any) => {
          if (connection.flightSegments) {
            Object.values(connection.flightSegments).forEach((flightSegment: any) => {
              if (flightSegment.services) {
                Object.entries(flightSegment.services).forEach(([unitType, categorizedServices]: [string, any]) => {
                  const tabName = unitType.toLowerCase() === 'others' ? 'Extras' : unitType
                  allTabNames.add(tabName)
                  
                  console.log(`🏷️ Found unitType: "${unitType}" → Tab: "${tabName}"`) 
                })
              }
            })
          }
        })
      }
    })
  }
  
  const resultTabs = Array.from(allTabNames)
  console.log('📊 Final Tab Names from API:', resultTabs)
  
  if (resultTabs.length === 0) {
    console.log('⚠️ No tabs found - Troubleshooting:')
    console.log('   1. BoundLevelServices available passengers:', Object.keys(boundServices))
    console.log('   2. FlightLevelServices available passengers:', Object.keys(flightServices))
    console.log('   3. Requested passengerId:', passengerId || 'none (checking all)')
    console.log('   4. Check if services API response loaded properly')
    console.log('   5. Check if data transformation worked correctly')
  } else {
    console.log('✅ Success! Found tabs from servicestabs utility function:', resultTabs)
  }
  
  console.log('========== End Services Tabs from Unit Model ===========')
  
  return resultTabs
}