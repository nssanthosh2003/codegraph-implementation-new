"use client"

import { useGlobalStore } from "@/common/store/globalStore"
import { useGlobalStore as useNewGlobalStore, useUiLocked,BookingStep } from "@/common/store/store/globalStore"
import { isManageOrderFlowFromState } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow"
import { Menu } from 'lucide-react'
import { MdKeyboardTab } from "react-icons/md"
import { RiToolsFill } from "react-icons/ri"
import { Icon, PopupCard, Button } from "@nevioservicecenter/design-system"
import { useI18n } from '@/common/contexts/i18n-context'
import { useState, useEffect } from "react"
import { cn } from "@/common/lib/utils"
import { evaluateFieldPermission } from "@/shared/services/appconfig/Permissions"
import {
  CreateOrderIcon,
  GroupOrderIcon,
  FlightStatusIcon,
  SparklesIcon,
} from "@/common/components/cart-component/custom-icons"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import UI_KEY_Translation from "@/ui-key-translation.json"
import * as styles from "./Sidebar.css"

const iconMap = {
  "Create Order": (props: any) => <Icon variant="order" width="12px" {...props} />,
  "Group Order": (props: any) => <Icon variant="peoples" width="14px" height="8px" {...props} />,
  "Manage Order": (props: any) => <Icon variant="refresh" width="14px" height="14px" {...props} />, // replaced with design-system refresh
  Tools: RiToolsFill,
  "Flight Status": FlightStatusIcon,
  "AI Mode": SparklesIcon,
}

// Map sidebar item labels to UI key translation keys
const sidebarUIKeyMap: Record<string, { feature: keyof typeof UI_KEY_Translation.features; component: keyof typeof UI_KEY_Translation.components }> = {
  "Create Order": { feature: "createOrder", component: "createOrder" },
  "Group Order": { feature: "groupOrder", component: "groupOrder" },
  "Manage Order": { feature: "manageOrder", component: "manageOrder" },
  // "Tools": { feature: "tools", component: "tools" },
  // "Flight Status": { feature: "flightStatus", component: "flightStatus" },
  "Spaces": { feature: "spaces", component: "spaces" },
  // "AI Mode": { feature: "AI", component: "AI" },
}

export default function Sidebar() {
  const {
    sidebarItems,
    startNewSearch,
    setBookingStep,
    bookingStep
  } = useGlobalStore()

  const { handleNewSearchClick, setActiveStep,showManageOrderSearch, activeStep, isSidebarCollapsed, setIsSidebarCollapsed } = useNewGlobalStore();
  const uiLocked = useUiLocked()
  const { getHomeLabel } = useI18n()
  const { setCurrentRequestScope, subAppMappings, fieldPermissions, userRoles, requiredFields } = useGlobalStore()
  const mainPermissions = fieldPermissions['']?.fieldPermissions || {}
  const hasCreateOrderPermission = Object.prototype.hasOwnProperty.call(mainPermissions, 'create_order')
  const createOrderAction = hasCreateOrderPermission
    ? evaluateFieldPermission(
        'create_order',
        userRoles,
        mainPermissions,
        requiredFields,
      ).action
    : 'hide'
  const hasCreateOrderAccess = createOrderAction !== 'hide' && createOrderAction !== 'disable'
  
  // Collapse sidebar by default when on Order Confirmation page
  const [isCollapsed, setIsCollapsed] = useState(() => activeStep === BookingStep.OrderConfirmation || isSidebarCollapsed)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [showManageOrderConfirm, setShowManageOrderConfirm] = useState(false)

  // Auto-collapse sidebar when navigating to Order Confirmation or store signals collapse
  useEffect(() => {
    if (activeStep === BookingStep.OrderConfirmation || isSidebarCollapsed) {
      setIsCollapsed(true)
    }
  }, [activeStep, isSidebarCollapsed])

  // Same exact handleNewSearch implementation as in CollapsedSearchForm
  const handleNewSearch = () => {
    handleNewSearchClick();
    startNewSearch()
  }

  const handleCreateOrderClick = () => {
    setShowManageOrderConfirm(false)
    setActiveStep(BookingStep.Flights)
    setIsMobileOpen(false)
    handleNewSearch()

    // Switch active scope to create_order (permissions already loaded on init)
    const prmeScope = subAppMappings['NSCUI_PRIME_BOOKING']
    if (prmeScope) {
      setCurrentRequestScope(prmeScope)
      
    }

  }

  const handleManageOrderClick = () => {
    // Always confirm before leaving any create-order flow.
    const isAlreadyInManageOrder =
      bookingStep === "manage-order" || isManageOrderFlowFromState(activeStep)

    if (!isAlreadyInManageOrder && hasCreateOrderAccess) {
      setShowManageOrderConfirm(true)
      return
    }

    showManageOrderSearch()
    setIsMobileOpen(false)
  }

  const handleConfirmManageOrder = async () => {
    // Clear create-order state, then navigate to manage-order.
    handleNewSearch()
    showManageOrderSearch()
    setBookingStep("manage-order")
    setShowManageOrderConfirm(false)
    setIsMobileOpen(false)
    
    // Switch active scope to manage_order (permissions already loaded)
    const srvcScope = subAppMappings['NSCUI_SERVICING']
    if (srvcScope) {
      setCurrentRequestScope(srvcScope)
      
    }
    
  }

  const handleCancelManageOrder = () => {
    setShowManageOrderConfirm(false)
  }

  useEffect(() => {
    const handleSidebarShortcuts = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isTypingContext =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable

      if (isTypingContext) {
        return
      }

      if (event.key === "F1") {
        event.preventDefault()
        if (!uiLocked) handleCreateOrderClick()
        return
      }

      if (event.key === "F3") {
        event.preventDefault()
        if (!uiLocked) handleManageOrderClick()
      }
    }

    window.addEventListener("keydown", handleSidebarShortcuts)

    return () => {
      window.removeEventListener("keydown", handleSidebarShortcuts)
    }
  }, [handleNewSearchClick, startNewSearch, bookingStep, uiLocked])

  const isItemActive = (label: string) => {
    if (label === "Manage Order") {
      // Manage Order is the initial module when Create Order is unavailable.
      // Reflect that immediately, before the page-level active step effect runs.
      return isManageOrderFlowFromState(activeStep) || !hasCreateOrderAccess
    }

    if (label === "Create Order") {
      return !isManageOrderFlowFromState(activeStep)
    }

    return false
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className={styles.mobileMenuButton}
        aria-label="Toggle navigation menu"
      >
        <Menu size={17} />
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className={styles.mobileOverlay} onClick={() => setIsMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={styles.sidebar({
          isMobileOpen,
          isCollapsed,
        })}
      >
        <div className={styles.sidebarContent}>
          {sidebarItems.filter((item) => item.label !== "AI Mode").map((item) => {
            // Map store item labels to Strapi keys
            let strapiKey = '';
            switch (item.label) {
              case 'Create Order': strapiKey = 'create_order'; break;
              case 'Group Order': strapiKey = 'group_order'; break;
              case 'Manage Order': strapiKey = 'manage_order'; break;
              // case 'Tools': strapiKey = 'tools'; break;
              // case 'Flight Status': strapiKey = 'flight_status'; break;
              // case 'AI Mode': strapiKey = 'ai_mode'; break;
              default: strapiKey = 'space_tab'; break;
            }

            const label = getHomeLabel(strapiKey as any, item.label)
            const Icon = iconMap[item.label as keyof typeof iconMap]
            const isActive = isItemActive(item.label)

            // Get UI keys for ComponentVisibilityWrapper
            const uiKeys = sidebarUIKeyMap[item.label]
            const featureUIID = uiKeys ? UI_KEY_Translation.features[uiKeys.feature] : undefined
            const componentUIID = uiKeys ? UI_KEY_Translation.components[uiKeys.component] : undefined
            return (
              <div key={item.id} className="flex flex-col">
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={featureUIID || ''}
                  componentUI_ID={componentUIID || ''}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <button
                    onClick={() => {
                      if (uiLocked) return
                      if (item.label === "Create Order") {
                        handleCreateOrderClick()
                        return
                      }

                      if (item.label === "Manage Order") {
                        handleManageOrderClick()
                        return
                      }

                      setIsMobileOpen(false)
                    }}
                    className={styles.menuButton({
                      isActive,
                      isCollapsed,
                    })}
                    title={isCollapsed ? label : undefined}
                  aria-label={`${label}${item.label === "Create Order" ? " - Start new booking" : item.label === "Manage Order" ? " - Manage existing order" : " - Coming soon"}`}
                  disabled={uiLocked || (item.label !== "Create Order" && item.label !== "Manage Order")}
                  >
                    <div className={styles.menuItemContent}>
                      {Icon(
                        <>
                          {item.label === "Create Order" && <CreateOrderIcon className={styles.menuIconVariants.createOrder} size={20} />}
                          {item.label === "Group Order" && <GroupOrderIcon className={styles.menuIconVariants.groupOrder} size={15} />}
                          {item.label === "Manage Order"}

                          {/* {item.label === "Flight Status" && (
                            <FlightStatusIcon className={styles.menuIconVariants.flightStatus} size={15} />
                          )}
                          {item.label === "Tools" && <RiToolsFill className={styles.menuIconVariants.tools} size={20} />}
                          {item.label === "AI Mode" && <SparklesIcon className={styles.menuIconVariants.aiMode} size={16} />} */}
                        </>
                      )}
                      <span className={styles.menuLabel({ isActive, isCollapsed })}>{label}</span>
                    </div>
                    <span className={styles.menuShortcut({ isCollapsed })}>
                      {item.shortcut}
                    </span>
                  </button>
                </ComponentVisibilityWrapper>
                {item.label === "Manage Order" && (
                  <div>
                    <hr className={styles.divider} />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <button
          onClick={() => {
            const next = !isCollapsed
            setIsCollapsed(next)
            setIsSidebarCollapsed(next)
            }}
          className={styles.collapseButton}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          type="button"
          data-testid="sidebar-collapse-button"
        >
          <MdKeyboardTab
            size={22}
            className={styles.collapseIcon({ isCollapsed })}
          />
        </button>
      </div>

      {/* Manage Order Confirmation Popup */}
      {showManageOrderConfirm && (
        <div className={styles.popupOverlay}>
          <PopupCard 
            defaultOpen={showManageOrderConfirm}
            size="compact" 
            onClose={handleCancelManageOrder}
            title="Switch to Manage Order?"
          >
            <div className={styles.popupContent}>
              <Icon variant="switch" size="large" width={22} height={22} />
              <h3 className={styles.popupTitle}>
                Switch to Manage Order?
              </h3>
              <p className={styles.popupMessage}>
                You'll leave the current booking. Any unsaved changes will be lost
              </p>
              <div className={styles.popupButtons}>
                <button 
                 
                  onClick={handleConfirmManageOrder}
                  className={styles.popupButtonOne}
                >
                  Continue to Manage Order
                </button>
                <button 
                  // size="medium" 
                  onClick={handleCancelManageOrder}
                  className={styles.popupButtonTwo}
                >
                  Stay on this page
                </button>
              </div>
            </div>
          </PopupCard>
        </div>
      )}
    </>
  )
}