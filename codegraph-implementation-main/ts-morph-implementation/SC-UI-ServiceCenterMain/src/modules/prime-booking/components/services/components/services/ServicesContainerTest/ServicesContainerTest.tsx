// Proper services UI component 
// NO FUNCTIONS - Only UI rendering with existing store

import React from 'react'
import { useServicesStore } from '../../../store/servicesStore'
import { useSeatServiceStore } from '../../../store/seat-service-store'
import { useGlobalStore } from '@/common/store/globalStore'
import * as styles from './ServicesContainerTest.css'

export function ServicesContainerTest() {
  const { 
    boundLevelServices, 
    flightLevelServices 
  } = useServicesStore()
  
  const { selectedPassenger } = useSeatServiceStore()
  const { passengers } = useGlobalStore()

  // Get current passenger data
  const currentPassenger = passengers?.[0]?.processedApiData?.find(
    (p: any) => p.id === selectedPassenger
  )

  // Transform services for display
  const allServices = React.useMemo(() => {
    if (!selectedPassenger || !boundLevelServices || !flightLevelServices) {
      return []
    }

    const services = []

    // Get bound-level services for the passenger
    const passengerBoundServices = boundLevelServices[selectedPassenger]
    if (passengerBoundServices?.connections) {
      passengerBoundServices.connections.forEach((connection, connectionIndex) => {
        if (connection.services) {
          Object.entries(connection.services).forEach(([unitType, unitServices]) => {
            Object.values(unitServices).forEach((service: any) => {
              services.push({
                ...service,
                category: unitType,
                level: 'Connection',
                connectionIndex
              })
            })
          })
        }
      })
    }

    // Get flight-level services for the passenger
    const passengerFlightServices = flightLevelServices[selectedPassenger]
    if (passengerFlightServices?.connections) {
      passengerFlightServices.connections.forEach((connection, connectionIndex) => {
        if (connection.flightSegments) {
          Object.entries(connection.flightSegments).forEach(([flightId, segment]) => {
            if (segment.services) {
              Object.entries(segment.services).forEach(([unitType, unitServices]) => {
                Object.values(unitServices).forEach((service: any) => {
                  services.push({
                    ...service,
                    category: unitType,
                    level: 'Flight',
                    flightId,
                    connectionIndex
                  })
                })
              })
            }
          })
        }
      })
    }

    return services
  }, [selectedPassenger, boundLevelServices, flightLevelServices])

  // Group services by category
  const servicesByCategory = React.useMemo(() => {
    const grouped = {}
    allServices.forEach(service => {
      const category = service.category || 'Other Services'
      if (!grouped[category]) {
        grouped[category] = []
      }
      grouped[category].push(service)
    })
    return grouped
  }, [allServices])

  if (!selectedPassenger) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h3>Additional Services</h3>
          <p>Please select a passenger to view available services</p>
        </div>
      </div>
    )
  }

  if (allServices.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h3>Additional Services</h3>
          <p>No additional services available for this flight</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Additional Services</h3>
        {currentPassenger && (
          <div className={styles.passengerInfo}>
            <span>
              {currentPassenger.identityDetails?.firstName} {currentPassenger.identityDetails?.lastName}
            </span>
            <span className={styles.passengerType}>
              ({currentPassenger.passengerTypeCode})
            </span>
          </div>
        )}
      </div>

      <div className={styles.content}>
        {Object.entries(servicesByCategory).map(([category, services]: [string, any[]]) => (
          <div key={category} className={styles.categorySection}>
            <h4 className={styles.categoryTitle}>{category}</h4>
            <div className={styles.servicesList}>
              {services.map((service, index) => (
                <div key={`${service.name}-${index}`} className={styles.serviceItem}>
                  <div className={styles.serviceDetails}>
                    <div className={styles.serviceName}>{service.name}</div>
                    {service.level && (
                      <div className={styles.serviceLevel}>
                        {service.level}
                        {service.flightId && ` • Flight ${service.flightId}`}
                      </div>
                    )}
                  </div>
                  <div className={styles.servicePrice}>
                    {service.price?.totalPrices?.[0] && (
                      <span>
                        {service.price.totalPrices[0].currencyCode} {service.price.totalPrices[0].totalAmount}
                      </span>
                    )}
                  </div>
                  <div className={styles.serviceActions}>
                    <button className={styles.addButton}>Add</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}