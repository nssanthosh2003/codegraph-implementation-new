import React, { useState, useEffect } from 'react';
import * as styles from './service-tabs.css';
import type { ServiceTab } from '../../lib/types';
import { Icon } from '@nevioservicecenter/design-system';
import FilterListIcon from '@mui/icons-material/FilterList';
import { getServicesForFlightLeg, useServicesStore } from '../../store/servicesStore';
import { useSeatServiceStore } from '../../store/seat-service-store';
import type { ServiceItem } from '../../store/subModels/servicesModels';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper';
import { fieldMiddleWare } from '@/middleware/feature-mapping/field.middleware';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import UI_KEY_Translation from '@/ui-key-translation.json';

interface ServiceTabsProps {
  tabs: ServiceTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onServicesLoad?: (services: ServiceItem[], isLoading: boolean, error: string | null) => void;
}

const getIconVariant = (tabLabel: string): string => {
  const label = tabLabel.toLowerCase();
  if (label.includes('seat')) return 'seat';
  if (label.includes('meal')) return 'food';
  if (label.includes('wifi')) return 'wifi';
  if (label.includes('baggage')) return 'luggage4';
  if (label.includes('extras')) return 'extras';
  return 'info';
};

// Services Display Component
interface ServicesDisplayProps {
  services: ServiceItem[];
  isLoading: boolean;
  error: string | null;
}

const ServicesDisplay: React.FC<ServicesDisplayProps> = ({ services, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className={styles.servicesContainer}>
        <p>Loading services...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.servicesContainer}>
        <p className={styles.errorMessage}>Error: {error}</p>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className={styles.servicesContainer}>
        <p>No services available for this selection.</p>
      </div>
    );
  }

  // Group services by category
  const servicesByCategory = services.reduce((acc, service) => {
    const category = service.serviceCategory || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(service);
    return acc;
  }, {} as Record<string, ServiceItem[]>);

  return (
    <div className={styles.servicesContainer}>
      <h3>Available Services</h3>
      {Object.entries(servicesByCategory).map(([category, categoryServices]) => (
        <div key={category} className={styles.serviceCategory}>
          <h4>{category}</h4>
          <div className={styles.servicesList}>
            {categoryServices.map((service) => (
              <div key={service.id} className={styles.serviceItem}>
                <div className={styles.serviceInfo}>
                  <span className={styles.serviceName}>{service.name}</span>
                  <span className={styles.serviceLevel}>Level: {service.level}</span>
                </div>
                <div className={styles.servicePrice}>
                  {service.price ? 
                    `${service.price.currencyCode || '$'} ${service.price.totalAmount.toFixed(2)}` : 
                    'Free'
                  }
                </div>
                <div className={styles.serviceDetails}>
                  <small>Unit Type: {service.unitType}</small>
                  {service.quotaStatus && (
                    <small className={styles.quotaStatus}>
                      Quota: {service.quotaStatus}
                      {service.quota && ` (${service.quota})`}
                    </small>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export function ServiceTabs({ tabs, activeTab, onTabChange, onServicesLoad }: ServiceTabsProps) {
  const { selectedPassenger, activeBound, isSubmitting } = useSeatServiceStore();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFlightId, setCurrentFlightId] = useState<string | null>(null);
  const currentFeatureUIID = useCurrentFeatureUIID();

  // Enhanced tab change handler
  const handleTabChange = async (tabId: string) => {
    console.log('🎯 Tab clicked:', tabId);
    console.log('👤 Selected passenger:', selectedPassenger);
    console.log('🛫 Active bound:', activeBound);
    
    // =========== Services Passenger ==========
    console.log('=========== Services Passenger ==========');
    const store = useServicesStore.getState();
    const allPassengers = store.passengers;
    
    console.log('🔍 All available passengers in store:');
    allPassengers.forEach((passenger, index) => {
      console.log(`  ${index + 1}. ID: ${passenger.id} | Type: ${passenger.type}`);
    });
    
    console.log('👤 Currently selected passenger ID:', selectedPassenger);
    
    const selectedPassengerData = allPassengers.find(p => p.id === selectedPassenger);
    if (selectedPassengerData) {
      console.log('✅ Selected passenger found in store:');
      console.log('   - ID:', selectedPassengerData.id);
      console.log('   - Type:', selectedPassengerData.type);
      console.log('   - Segments count:', selectedPassengerData.segments.length);
      selectedPassengerData.segments.forEach((seg, idx) => {
        console.log(`   - Segment ${idx + 1}: FlightID = ${seg.flightId}`);
      });
    } else {
      console.log('❌ Selected passenger NOT found in store!');
      console.log('❌ This could be the ID mismatch issue!');
    }
    console.log('==========================================');
    
    // Call the original onTabChange first
    onTabChange(tabId);

    // Skip service loading for seats tab (handled elsewhere)
    if (tabId === 'seats') {
      console.log('🪑 Seats tab selected - skipping service loading');
      setServices([]);
      setError(null);
      return;
    }

    // Validate required data
    if (!selectedPassenger) {
      const errorMsg = 'No passenger selected. Please select a passenger first.';
      console.error('❌', errorMsg);
      setError(errorMsg);
      setServices([]);
      return;
    }

    // For demonstration, we'll use the first available flight ID
    // In a real scenario, you'd get this from the current flight leg selection
    const mockFlightId = 'FL001'; // This should come from your flight selection context
    setCurrentFlightId(mockFlightId);

    try {
      setIsLoading(true);
      setError(null);
      onServicesLoad?.([], true, null);
      
      console.log('🔍 Fetching services with params:', {
        flightId: mockFlightId,
        passengerId: selectedPassenger,
        unitType: tabs.find(tab => tab.id === tabId)?.unitType
      });

      // Call the getServicesForFlightLeg function
      const fetchedServices = getServicesForFlightLeg(
        mockFlightId,
        selectedPassenger,
        tabs.find(tab => tab.id === tabId)?.unitType || undefined
      );

      console.log('✅ Services fetched:', fetchedServices?.length || 0, 'items');
      
      if (fetchedServices && Array.isArray(fetchedServices)) {
        setServices(fetchedServices);
        onServicesLoad?.(fetchedServices, false, null);
        
        // Log the models being used
        console.log('📊 Models used by getServicesForFlightLeg:');
        console.log('  - BoundLevelServices: Services available at connection level');
        console.log('  - FlightLevelServices: Services available at flight level');
        console.log('  - ServiceItem[]: Array of service objects with complete API data');
        console.log('🎯 Retrieved services by category:');
        
        const servicesByCategory = fetchedServices.reduce((acc, service) => {
          const category = service.serviceCategory || 'Other';
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        Object.entries(servicesByCategory).forEach(([category, count]) => {
          console.log(`  - ${category}: ${count} services`);
        });
        
      } else {
        console.log('⚠️ No services returned or invalid format');
        setServices([]);
        onServicesLoad?.([], false, null);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch services';
      console.error('❌ Error fetching services:', errorMsg);
      setError(errorMsg);
      setServices([]);
      onServicesLoad?.([], false, errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Load services for the current active tab when component mounts or dependencies change
  useEffect(() => {
    if (activeTab && activeTab !== 'seats') {
      handleTabChange(activeTab);
    }
  }, [selectedPassenger, activeBound]);

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["serviceTabs"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.tabs}>
        {tabs.map((tabItem) => {
          // Determine field UI ID based on tab type
          const getFieldUIID = (tabId: string) => {
            switch(tabId) {
              case 'seats': return UI_KEY_Translation.fields["serviceTabsSeats"];
              case 'meals': return UI_KEY_Translation.fields["serviceTabsMeals"];
              case 'wifi': return UI_KEY_Translation.fields["serviceTabsWifi"];
              case 'extras': return UI_KEY_Translation.fields["serviceTabsExtras"];
              default: return UI_KEY_Translation.fields["serviceTabsDynamic"];
            }
          };

          return (
            <ComponentVisibilityWrapper
              key={tabItem.id}
              type="field"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["serviceTabs"]}
              fieldUI_ID={getFieldUIID(tabItem.id)}
              defaultVisible={true}
              defaultEnable={true}
            >
              <div className={styles.tabItem}>
                <div
                  onClick={() => !isSubmitting && handleTabChange(tabItem.id)}
                  className={`${activeTab === tabItem.id ? styles.iconActive : styles.iconWrapper}${isSubmitting ? ' pointer-events-none opacity-50' : ''}`}
                  data-testid={`service-tab-${tabItem.id}`}
                >
                  <Icon
                    size="medium"
                    testId={`icon-${tabItem.id}`}
                    variant={getIconVariant(tabItem.label) as any}
                    color='black'
                  />
                  <div className={styles.label}>{tabItem.label}</div>
                </div>
              </div>
            </ComponentVisibilityWrapper>
          )
        })}
      </div>
    </ComponentVisibilityWrapper>
  );
}
