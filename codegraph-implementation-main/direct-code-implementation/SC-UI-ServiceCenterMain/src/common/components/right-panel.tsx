"use client"

import { useGlobalStore } from "@/common/store/globalStore"
import { useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore"
import RecommendationPanel from "./RecommendationPanel/RecommendationPanel"
import { isManageOrderFlowFromState } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow"
import SmartpadPanel from "./Smartpad/Smartpad"
import { Cart } from "@/modules/prime-booking/components/cart"
import * as styles from "./right-panel.css"

export default function RightPanel() {
  const { isCartOpen, isRecommendationOpen, isSmartpadOpen, bounds, cartItems } = useGlobalStore()
  const { activeStep } = useNewGlobalStore()

  if (activeStep === "order-confirmation" || isManageOrderFlowFromState(activeStep)) {
    return null
  }

  const hasOpenComponents = isRecommendationOpen || isSmartpadOpen || isCartOpen

  if (!hasOpenComponents) {
    return null
  }

  return (
    <div className={styles.container}>
      {isCartOpen && (
        <>
          <span className={styles.arrow} aria-hidden="true" />
          <Cart />
        </>
      )}
      {!isCartOpen && (
        <>
          {isRecommendationOpen && <RecommendationPanel />}
          {isSmartpadOpen && <SmartpadPanel />}
        </>
      )}
    </div>
  )
}
