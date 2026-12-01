"use client"

import { useState, useEffect } from "react"
import { fetchBundles } from "../../services/seat-service";
import { formatCurrency } from "../../utils/service-utils";
import { useSeatServiceStore } from "../../store/seat-service-store"
import { addValidatedServiceSelection } from "../../utils/service-validations"
import type { Bundle } from "../../lib/types"
import { NoServicesMessage } from '../NoServicesMessage/NoServicesMessage'
import { formatServiceName } from '../../utils/textFormatUtils'
import * as styles from "./bundles-tab.css"

export interface BundlesTabProps {
  flightLegs: { origin: string; destination: string; aircraft: string }[]
}

export function BundlesTab({ flightLegs }: BundlesTabProps) {
  const [bundles, setBundles] = useState<Bundle[]>([])
  const { selectedPassenger, updatePassengerSelection, getPassengerSelection } = useSeatServiceStore()

  useEffect(() => {
    fetchBundles().then(setBundles)
  }, [])

  const selection = getPassengerSelection(selectedPassenger)

  const handleBundleSelect = (bundleId: string) => {
    const selectedBundle = bundles.find(b => b.id === bundleId);
    if (!selectedBundle) return;

    const currentSelection = getPassengerSelection(selectedPassenger) || { 
      passengerId: selectedPassenger, 
      meals: [], 
      wifi: [], 
      others: [], 
      bundles: [] 
    };

    // Direct bundle selection without validation (bundles are usually simple selections)
    const updatedSelection = {
      ...currentSelection,
      bundles: [{
        id: selectedBundle.id,
        name: selectedBundle.name,
        price: selectedBundle.price,
        unitType: 'Bundle' as const,
        legIndex: 0 // Bundles are usually trip-wide, use 0 as default
      }]
    };

    updatePassengerSelection(selectedPassenger, updatedSelection);
  }

  return (
    <div className={styles.container}>
      <div className={styles.flightInfo}>
        {flightLegs.map((leg: any, idx: number) => (
          <span key={idx} className={styles.flightLeg}>
            {leg.origin}-{leg.destination} ({leg.aircraft})
          </span>
        ))}
      </div>

      <div className={styles.bundleGrid}>
        {bundles.length === 0 ? (
          <NoServicesMessage serviceName="Bundle" />
        ) : (
          bundles.map((bundle) => (
            <div key={bundle.id} className={styles.bundleCard}>
              <div className={styles.bundleHeader}>
                <h3 className={styles.bundleName}>{formatServiceName(bundle.name)}</h3>
              </div>

              <div className={styles.featureList}>
                {bundle.features.map((feature, idx) => (
                  <div key={idx} className={styles.feature}>
                    <div className={styles.featureIcon}>✓</div>
                    <div className={styles.featureContent}>
                      <div className={styles.featureTitle}>{feature.title}</div>
                      {feature.description && <div className={styles.featureDescription}>{feature.description}</div>}
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.bundleFooter}>
                <div className={styles.bundlePrice}>
                  {(() => {
      
                    return formatCurrency(bundle.price);
                  })()} 
                </div>
                <button
                  className={selection?.bundles.some((b) => b.id === bundle.id) ? styles.selectButtonActive : styles.selectButton}
                  onClick={() => handleBundleSelect(bundle.id)}
                >
                  {selection?.bundles.some((b) => b.id === bundle.id) ? "Selected" : "Select"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
