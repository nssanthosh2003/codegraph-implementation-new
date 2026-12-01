import React, { useState } from 'react';
import { Icon } from "@nevioservicecenter/design-system";
import { formatCurrency } from '@/common/lib/currency-formatting';
import { useGlobalStore } from '@/common/store/globalStore';
import type { InnerServiceTabProps } from '../../types';
import * as styles from './InnerServiceTab.css';
import * as flightStyles from '../MainContent/InnerFlightDetails/InnerFlightDetails.css';

const InnerServiceTab: React.FC<InnerServiceTabProps> = ({
  orderConfirmation,
  connectionIndex,
  flightId,
  layoverDisplay,
  flightIndex
}) => {
  const { locale } = useGlobalStore();
  // State for selected passenger
  const [selectedPassengerId, setSelectedPassengerId] = useState<string | null>(null);

  // Get services from orderConfirmation using apiMapper structure
  const servicesData = orderConfirmation?.servicesTab || {};
  const allServices = servicesData.services || [];

  // Get passenger information from orderConfirmation (Record<PassengerId, Passenger>)
  const passengersRecord = orderConfirmation?.passenger || {};
  const passengers = Object.entries(passengersRecord).map(([id, passengerData]) => ({
    id,
    ...passengerData,
    // Map the passenger structure to include identityDetails for compatibility
    identityDetails: {
      title: passengerData.title,
      firstName: passengerData.firstName,
      lastName: passengerData.lastName
    },
    passengerTypeCode: passengerData.type
  }));

  // Early return if no passengers data
  if (!passengers || passengers.length === 0) {
    return (
      <div className={styles.innerServiceTabContainer}>
        <div className={styles.emptyServices}>
          <div className={styles.emptyServicesText}>
            No passenger information available
          </div>
        </div>
      </div>
    );
  }

  // Function to convert text to proper title case
  const toTitleCase = (text: string): string => {
    if (!text) return '';

    // Handle common titles and special cases
    const specialCases: { [key: string]: string } = {
      'mr': 'Mr',
      'mrs': 'Mrs',
      'ms': 'Ms',
      'dr': 'Dr',
      'prof': 'Prof'
    };

    const lowerText = text.toLowerCase();
    if (specialCases[lowerText]) {
      return specialCases[lowerText];
    }

    return text
      .toLowerCase()
      .split(' ')
      .map(word => {
        // Handle common prepositions and articles that should remain lowercase
        const lowercaseWords = ['and', 'or', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
        if (lowercaseWords.includes(word.toLowerCase())) {
          return word.toLowerCase();
        }
        // Capitalize first letter of each word
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ')
      // Always capitalize the first word regardless of whether it's a preposition
      .replace(/^\w/, c => c.toUpperCase());
  };

  // Function to format passenger name with title
  const formatPassengerName = (passenger: any): string => {
    const title = passenger.identityDetails?.title || '';
    const firstName = passenger.identityDetails?.firstName || '';
    const lastName = passenger.identityDetails?.lastName || '';

    // Apply proper title case formatting to each part
    const formattedTitle = title ? toTitleCase(title.replace(/\.$/, '')) + '.' : '';
    const formattedFirstName = firstName ? toTitleCase(firstName) : '';
    const formattedLastName = lastName ? toTitleCase(lastName) : '';

    return `${formattedTitle} ${formattedFirstName} ${formattedLastName}`.trim();
  };

  // Group services by passenger with enhanced validation
  const servicesByPassenger = passengers?.map((passenger: any, index: number) => {
    // Filter services for this passenger using travelerId from apiMapper
    // AND filter by flightId to show services only for the current flight
    const passengerServices = allServices.filter(
      (service: any) => 
        service.travelerId === passenger.id &&
        (!flightId || (service.flightIds && service.flightIds.includes(flightId)))
    ).map((service: any) => ({
      ...service,
      // Map the service structure to match what the component expects
      categoryType: service.categoryType,
      name: service.serviceName,
      description: service.serviceName,
      quantity: service.count || 1,
      currencyCode: service.currencyCode,
      code: service.serviceName?.replace(/\s+/g, '_').toLowerCase() || `service_${index}`,
      status: service.status,
      statusCode: service.status
    }));

    return {
      passenger,
      services: passengerServices,
      displayIndex: index + 1
    };
  }).filter((item: { passenger: any; services: any[]; displayIndex: number }) => item.services.length > 0) || [];

  // Get services for selected passenger with fallback
  const selectedPassengerServices = selectedPassengerId
    ? servicesByPassenger.find((item: { passenger: any; services: any[]; displayIndex: number }) =>
      item.passenger?.id === selectedPassengerId
    )?.services || []
    : [];

  // Auto-select first passenger if none selected with better validation
  React.useEffect(() => {
    // Only auto-select if we have passengers with services and no current selection
    if (servicesByPassenger.length > 0 && !selectedPassengerId) {
      const firstPassengerWithServices = servicesByPassenger[0];
      if (firstPassengerWithServices?.passenger?.id) {
        setSelectedPassengerId(firstPassengerWithServices.passenger.id);
      }
    }
    // Reset selection if selected passenger no longer has services for this flight
    else if (selectedPassengerId) {
      const selectedPassengerExists = servicesByPassenger.find(
        (item: { passenger: any; services: any[]; displayIndex: number }) => item.passenger?.id === selectedPassengerId
      );
      if (!selectedPassengerExists) {
        setSelectedPassengerId(null);
      }
    }
  }, [servicesByPassenger, selectedPassengerId, flightId]);

  // If no services, show empty state
  if (servicesByPassenger.length === 0) {
    return (

      <div className={styles.container}>
              <div className={styles.emptyState}>
                 <p>No services have been selected for this booking.</p>
              </div>
            </div>

    );
  }

  return (
    <div>
      <div className={styles.innerServiceTabContainer}>
        {/* Left Panel - Passenger List */}
        <div className={styles.passengerListPanel}>
          {servicesByPassenger.map((passengerData: { passenger: any; services: any[]; displayIndex: number }) => {
            const { passenger, displayIndex } = passengerData;
            const isSelected = selectedPassengerId === passenger.id;
            const passengerDisplayName = formatPassengerName(passenger);
            const passengerTypeDisplay = `${passenger.passengerTypeCode} ${displayIndex}`;

            return (
              <div key={passenger.id} className={styles.passengerCard}>
                <div
                  className={`${styles.passengerBlueCard} ${isSelected ? styles.selectedCard : ''}`}
                  onClick={() => setSelectedPassengerId(passenger.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPassengerId(passenger.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  aria-label={`Select passenger ${passengerDisplayName}`}
                  title={`Click to view services for ${passengerDisplayName}`}
                >
                  <div className={styles.passengerName}>
                    {passengerDisplayName}
                    <span className={styles.inlineFareFamilyBadge}>{passengerTypeDisplay}</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Right Panel - Services */}
        <div className={styles.servicesPanel}>
          <div className={styles.servicesHeader}>
            <span className={styles.servicesTitle}>
              Added Services
            </span>
          </div>

          <div className={styles.servicesContainer}>
            {selectedPassengerServices.map((service: any, serviceIndex: number) => {
              const statusDisplay = service.status || service.statusCode || 'Unknown';

              // Extract price from the apiMapper structure
              const getServicePrice = (service: any): number => {
                // Use the mapped price from apiMapper
                if (service.price && typeof service.price === 'number') {
                  return service.price;
                }

                // Try to get price from the original nested structure as fallback
                if (service.price?.totalPrices?.[0]?.totalAmount) {
                  return service.price.totalPrices[0].totalAmount;
                }

                // Try unitPrices as fallback
                if (service.price?.unitPrices?.[0]?.prices?.[0]?.totalAmount) {
                  return service.price.unitPrices[0].prices[0].totalAmount;
                }

                if (service.totalPrice && typeof service.totalPrice === 'number') {
                  return service.totalPrice;
                }

                // Default to 0 if no price found
                return 0;
              };

              const servicePrice = getServicePrice(service);

              return (
                <div key={`${service.code}-${serviceIndex}`} className={styles.serviceItem}>
                  <div className={styles.serviceContent}>
                    <div className={styles.serviceIcon}>
                      {service.categoryType?.toLowerCase() === 'seats' ? (
                        <Icon variant="seat" />
                      ) : service.categoryType?.toLowerCase() === 'meal' ? (
                        <Icon variant="food" />
                      ) : service.categoryType?.toLowerCase() === 'wifi' ? (
                        <Icon variant="wifi" />
                      ) : service.categoryType?.toLowerCase().includes('assistance') ? (
                        <Icon variant='accessible' />
                      ) : service.categoryType?.toLowerCase() === 'others' ? (
                        <Icon variant='extras' />
                      ) : (
                        <Icon variant="luggage1" />
                      )}
                    </div>
                    <div className={styles.serviceDetails}>
                      <div className={styles.serviceName}>
                        {service.quantity}x {toTitleCase(service.categoryType || service.name)}
                      </div>
                      <div className={styles.serviceDescription}>
                        {toTitleCase(service.description || service.name)}
                      </div>
                    </div>
                  </div>
                  <div className={styles.serviceStatus}>
                    <span className={styles.statusBadge}>{statusDisplay}</span>
                    <div className={styles.servicePrice}>
                      {formatCurrency(servicePrice, service.currencyCode || orderConfirmation.fareSummary.currencyCode, 2, locale)}
                    </div>
                  </div>
                </div>
              );
            })}

            {selectedPassengerServices.length === 0 && (
              <div className={styles.emptyServices}>
                <Icon variant="package" size="large" />
                <div className={styles.emptyServicesText}>
                  No additional services added for this passenger
                </div>
              </div>
            )}
          </div>

          {/* Assistance badge if needed */}
          {selectedPassengerServices.some((service: any) => service.categoryType?.toLowerCase().includes('assistance')) && (
            <div className={styles.assistanceBadge}>
              <span className={styles.assistanceText}>Assistance</span>
            </div>
          )}
        </div>
      </div>

      {/* Layover Display - Now outside the main flex container */}
      {layoverDisplay && (
        <div style={{ marginTop: '16px' }}>
          <div className={flightStyles.layoverInfo}>
            <div className={flightStyles.layoverContent}>
              <div className={flightStyles.layoverSpacer}></div>
              <div className={flightStyles.layoverTimelineSpacer}></div>
              <div style={{ flex: 1, width: '95%' }}>
                <div className={flightStyles.layoverBadge} style={{ width: '95%' }} data-testid={`flight_bound${connectionIndex + 1}_flight${(flightIndex || 0) + 1}_layover_services`}>
                  <Icon variant="timer" />
                  {layoverDisplay}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InnerServiceTab;