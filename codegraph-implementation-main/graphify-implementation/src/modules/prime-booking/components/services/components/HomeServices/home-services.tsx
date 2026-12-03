"use client"

import { useState, useMemo } from "react"
import { Button, Icon } from "@nevioservicecenter/design-system"
import { useGlobalStore } from "@/common/store/globalStore"
import { useI18n } from "@/common/contexts/i18n-context"
import { transformToSelectedBounds, SelectedBoundService } from "../../store/store"
import * as styles from "./home-services.css"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import { fieldMiddleWare } from "@/middleware/feature-mapping/field.middleware"
import { useCurrentFeatureUIID } from "@/utils/featureUtils"
import UI_KEY_Translation from "@/ui-key-translation.json"

interface HomeServicesProps {
  onAddServices: () => void
}

interface ServiceSectionProps {
  service: SelectedBoundService
  isExpanded: boolean
  onToggle: () => void
}

function ServiceSection({ service, isExpanded, onToggle }: ServiceSectionProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();

  return (
    <ComponentVisibilityWrapper
      type="field"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["homeServices"]}
      fieldUI_ID={UI_KEY_Translation.fields["homeServicesServiceSection"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.serviceSection}>
        <ComponentVisibilityWrapper
          type="field"
          featureUI_ID={currentFeatureUIID}
          componentUI_ID={UI_KEY_Translation.components["homeServices"]}
          fieldUI_ID={UI_KEY_Translation.fields["homeServicesToggle"]}
          defaultVisible={true}
          defaultEnable={true}
        >
          <div 
            className={styles.serviceHeader} 
            onClick={onToggle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggle();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${service.serviceName} service options`}
            aria-expanded={isExpanded}
          >
            <div className={styles.serviceInfo}>
              <span className={styles.serviceName}>{service.serviceName}</span>
            </div>
            <Icon
              variant={isExpanded ? "arrowleft" : "dropdown"}
              size="small"
              data-testid={`service-toggle-${service.serviceType}`}
            />
          </div>
        </ComponentVisibilityWrapper>
        
        {isExpanded && (
          <div className={styles.passengerList}>
            {service.passengers?.map((passenger, index) => (
              <div key={passenger.id} className={styles.passengerItem}>
                <span className={styles.passengerName}>
                  {passenger.firstName} {passenger.lastName}
                </span>
                <span className={styles.passengerBaggage}>
                  | {passenger.baggage.allowance}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ComponentVisibilityWrapper>
  )
}

export function HomeServices({ onAddServices }: HomeServicesProps) {
  const { bounds, passengers } = useGlobalStore()
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({})
  const { getHomeLabel, labels } = useI18n();
  const currentFeatureUIID = useCurrentFeatureUIID();

  // Transform bounds and passengers data to SelectedBounds format
  const selectedBounds = useMemo(() => {
    const transformed = transformToSelectedBounds(bounds, passengers)
    transformed.bounds.forEach((bound, index) => {
      bound.services.forEach((service, serviceIndex) => {
       service.passengers?.forEach((passenger) => {
        })
      })
    })
    return transformed
  }, [bounds, passengers])

  const toggleService = (serviceKey: string) => {
    setExpandedServices(prev => ({
      ...prev,
      [serviceKey]: !prev[serviceKey]
    }))
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["homeServices"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.container}>
        {/* Main Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>{getHomeLabel("included_services_for_this_booking","Included Services For This Booking")}</h2>
        </div>

      {/* Bounds Grid */}
      <div className={styles.boundsGrid}>
        {selectedBounds.bounds.map((bound, index) => (
          <div key={bound.boundIndex} className={styles.boundContainer}>
            {/* Bound Header */}
            <div className={styles.boundHeader}>
              <h3 className={styles.boundTitle}>{bound.boundNumber}</h3>
            </div>

            {/* Fare Information */}
            <div className={styles.fareInfo}>
              <span className={styles.fareName}>{bound.fareFamilyName}</span>
            </div>

            {/* Services List */}
            <div className={styles.servicesContainer}>
              {bound.services.map((service, serviceIndex) => (
                <ServiceSection
                  key={`${service.serviceType}-${serviceIndex}`}
                  service={service}
                  isExpanded={expandedServices[`${bound.boundIndex}-${service.serviceType}`] || false}
                  onToggle={() => toggleService(`${bound.boundIndex}-${service.serviceType}`)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

        {/* Add Services Button */}
        <div className={styles.buttonContainer}>
          <ComponentVisibilityWrapper
            type="field"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["homeServices"]}
            fieldUI_ID={UI_KEY_Translation.fields["homeServicesAddBtn"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              variant="secondary"
              size="medium"
              onClick={onAddServices}
              data-testid="add-services-button"
            >
             {getHomeLabel("add_services","Add Services")}
            </Button>
          </ComponentVisibilityWrapper>
        </div>
      </div>
    </ComponentVisibilityWrapper>
  )
}
