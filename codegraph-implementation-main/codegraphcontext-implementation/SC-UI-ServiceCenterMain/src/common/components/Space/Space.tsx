"use client"

import { Plus } from 'lucide-react'
import { FiEdit } from "react-icons/fi"
import { PiLineVerticalLight } from "react-icons/pi"
import { RiThumbUpLine } from "react-icons/ri"
import { LuHistory } from "react-icons/lu"
import { useGlobalStore } from "@/common/store/globalStore"
import { BookingStep, useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore"
import { useI18n } from '@/common/contexts/i18n-context'
import {
  ShoppingCartIcon,
  RefreshIcon,
  CloseWhiteIcon,
  SplitSceneIcon,
  SmartPadIcon,
} from "@/common/components/cart-component/custom-icons"
import ComponentVisibilityWrapper from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import * as styles from "./Space.css"
import { useState } from 'react'
import UI_KEY_Translation from "../../../ui-key-translation.json"

export default function Space() {
  const { isCartOpen, setCartOpen, isRecommendationOpen, setRecommendationOpen, isSmartpadOpen, setSmartpadOpen, retrieveOrderDetails, bounds } = useGlobalStore()
  const activeStep = useNewGlobalStore((state) => state.activeStep)
  const manageOrderDetails = useNewGlobalStore((state) => state.retrieveOrderDetails)
  const {getHomeLabel} = useI18n();
  const activeOrderDetails = activeStep === BookingStep.ManageOrder
    ? manageOrderDetails
    : retrieveOrderDetails
  const activeOrderLabel = activeOrderDetails?.response?.pnrId
    || activeOrderDetails?.response?.id
    || activeOrderDetails?.pnrId
    || getHomeLabel("order1", "Order 1")

  const [spaceTabs, setSpaceTabs] = useState([
    { id: 1, name: activeOrderLabel, active: true }
    ])

    const handleAddSpace = () => {
    const newTab = {
        id: spaceTabs.length + 1,
        name: `Order${spaceTabs.length + 1}`,
        active: false
    }
    setSpaceTabs([...spaceTabs, newTab])
    }

    const handleCloseSpace = (tabId: number) => {
        if (spaceTabs.length > 1) {
            setSpaceTabs(spaceTabs.filter(tab => tab.id !== tabId))
        }
    }


  return (
    <div className={styles.container}>
      <div className={styles.spaceTab} role="region" aria-label="Active order tab">
        <span className={styles.spaceTabText}>{activeOrderLabel}</span>
        {/* To remove the clickable cursor changed the style to cursor:default in Spcae.css */}
        <button className={styles.spaceTabCloseIcon} aria-label="Close tab">
          <CloseWhiteIcon size={6} />
        </button>
      </div>
      <button onClick={handleAddSpace}
      aria-label="New Tab"
      className={styles.addSpaceIcon}>
        <Plus size={20} strokeWidth={2} />
      </button>
      <div className={styles.gap}></div>
      <div className={styles.iconGroup}>
        <PiLineVerticalLight className={styles.bar}/>
        <button className={styles.icon} aria-label="Split scene view">
        <SplitSceneIcon/>
        </button>
          
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={UI_KEY_Translation.features["recommendations"]}
          componentUI_ID={UI_KEY_Translation.components["recommendations"]}
          defaultEnable={true}
          defaultVisible={true}
          >
          <button 
            onClick={() => setRecommendationOpen(!isRecommendationOpen)}
            aria-label="Recommendation Panel"
            className={styles.icon}
          >
            <RiThumbUpLine style={{ color: isRecommendationOpen ? '#1A1A1A' : '#1A1A1A33' }} />
          </button>
        </ComponentVisibilityWrapper>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={UI_KEY_Translation.features["smartPad"]}
          componentUI_ID={UI_KEY_Translation.components["smartPad"]}
          defaultEnable={true}
          defaultVisible={true}
        >
          <button 
            onClick={() => setSmartpadOpen(!isSmartpadOpen)}
            aria-label="Smart Pad"
            className={styles.icon}
          >
            <SmartPadIcon style={{ opacity: isSmartpadOpen ? 1 : 0.2 }} />
          </button>
        </ComponentVisibilityWrapper>
        <PiLineVerticalLight aria-label="Vertical Line" className={styles.bar} />
        <button aria-label="History" className={styles.icon} style={{ opacity: 0.2 }}>
          <LuHistory />
        </button>
        <button onClick={() => setCartOpen(!isCartOpen)} className={bounds.length > 0 ? styles.cartIconActive : styles.icon} aria-label="Shopping cart">
          <ShoppingCartIcon />
          {bounds.length > 0 && (
            <span className={styles.cartBadge}>
              {bounds.length}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
