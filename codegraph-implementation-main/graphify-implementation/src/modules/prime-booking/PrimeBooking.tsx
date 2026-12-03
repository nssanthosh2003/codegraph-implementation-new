'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore, BookingStep } from '@/common/store/store/globalStore'
import { isManageOrderFlowFromState } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'
import { evaluateFieldPermission } from '@/shared/services/appconfig/Permissions/PermissionEvaluator'
import CustomerInfo from '@/common/components/CustomerInfo/CustomerInfo'
import OrderConfirmationNew from '@/modules/prime-booking/components/order-confirmation/components/OrderConfirmation/order-confirmation'
import { HotelIcon, PackageAltIcon, TrainIcon, TravelIcon } from '@/common/components/cart-component/custom-icons'
import { mapRetrieveOrderToOrderConfirmation } from "@/modules/prime-booking/components/order-confirmation/models/apiMapper";
import { usePrimaryContact } from './hooks'
import {
  FlightBooking,
} from './components'
import { ManageOrder, ManageOrderConfirmation } from '@/modules/manage-booking'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore'
import { useSessionGuard } from '@/common/hooks/useSessionGuard'
import { clearAmaClientFactsToken } from '@/common/lib/amaClientFactsToken'


export function PrimeBooking() {
  // Global store state - only what PrimeBooking needs for layout orchestration
  useSessionGuard()
  const { 
    activeTab, 
    setActiveTab, 
    orderDetails, 
    checkoutData, 
    retrieveOrderDetails, 
    startNewSearch,
    cartItems,
    locale,
    fieldPermissions,
    isFieldPermissionsLoaded,
    userRoles,
    requiredFields,
    setCurrentFeature,
  } = useGlobalStore()

  const {
    activeStep,
    setActiveStep,
    setRetrieveOrderDetails,
    manageOrderSearchTrigger,
    showManageOrderSearch,
  } = useNewGlobalStore()

  const searchParams = useSearchParams()

  // On mount, check flowType URL param and set the appropriate booking step
  useEffect(() => {
    const flowType = searchParams.get('flowType')
    if (flowType === 'RETRIEVE') {
      setCurrentFeature('manageOrder')
      setActiveStep(BookingStep.ManageOrder)
    } else if (flowType === 'CREATE') {
      setCurrentFeature('createOrder')
      setActiveStep(BookingStep.Flights)
    }
  }, [searchParams, setCurrentFeature, setActiveStep])

  useEffect(() => {
    if (isManageOrderFlowFromState(activeStep)) {
      setCurrentFeature('manageOrder')
      return
    }

    if (activeStep === BookingStep.Flights || activeStep === BookingStep.OrderConfirmation) {
      setCurrentFeature('createOrder')
    }
  }, [activeStep, setCurrentFeature])

  // Auto-detect which screen to show based on user permissions
  // If user doesn't have permission to create_order but has manage_order, auto-navigate to manage_order
  useEffect(() => {
    if (!isFieldPermissionsLoaded) return

    const createOrderPerms = fieldPermissions[''] || fieldPermissions['NSCUI_PRME']
    const manageOrderPerms = fieldPermissions[''] || fieldPermissions['NSCUI_SRVC']

    // Check if user can see create_order
    const createOrderAction = evaluateFieldPermission(
      'create_order',
      userRoles,
      createOrderPerms?.fieldPermissions || {},
      requiredFields
    ).action

    const canSeeCreateOrder = createOrderAction !== 'hide'

    // Check if user can see manage_order
    const manageOrderAction = evaluateFieldPermission(
      'manage_order',
      userRoles,
      manageOrderPerms?.fieldPermissions || {},
      requiredFields
    ).action

    const canSeeManageOrder = manageOrderAction !== 'hide'

    

    // If user can't see create_order but can see manage_order, auto-navigate
    if (!canSeeCreateOrder && canSeeManageOrder && activeStep === BookingStep.Flights) {
     
      setActiveStep(BookingStep.ManageOrder)
    }
  }, [isFieldPermissionsLoaded, fieldPermissions, userRoles, requiredFields, activeStep, setActiveStep])

  // Tab configuration
  // const tabs = [
  //   { id: "Flight", labelKey: "flight", icon: TravelIcon },
  //   { id: "Hotel", labelKey: "hotel", icon: HotelIcon },
  //   { id: "Train", labelKey: "train", icon: TrainIcon },
  //   { id: "Package", labelKey: "package", icon: PackageAltIcon },
  // ]

  // Always call the hook (hooks must be called unconditionally)
  const primaryContact = usePrimaryContact(cartItems)
  const [manageOrderResult, setManageOrderResult] = useState<any>(null)

  useEffect(() => {
    if (manageOrderSearchTrigger === 0) {
      return
    }

    setManageOrderResult(null)
    setRetrieveOrderDetails(null)
    useRefundStore.getState().clearEligibilitiesData()
  }, [manageOrderSearchTrigger, setRetrieveOrderDetails])

// Reset manage order state when navigating away so returning shows the search screen
  useEffect(() => {
    if (!isManageOrderFlowFromState(activeStep)) {
      setManageOrderResult(null)
      // Token is scoped to a single Manage Order journey and must not leak into other flows.
      clearAmaClientFactsToken()
      // Clear manage order ancillary state (orderId) so create order uses the correct API flow
      // useAncillaryStore.getState().resetServiceCatalogue()
    }
    // When switching to Manage Order, clear any existing order details from other flows
    if (isManageOrderFlowFromState(activeStep)) {
      setRetrieveOrderDetails(null)
      useRefundStore.getState().clearEligibilitiesData()
    }
  }, [activeStep, setManageOrderResult, setRetrieveOrderDetails])
  
  // If bookingStep is 'manage-order', show ManageOrder or ManageOrderConfirmation based on result
  const handleManageOrderBack = () => {
    clearAmaClientFactsToken()
    setManageOrderResult(null)
    setRetrieveOrderDetails(null)
    useRefundStore.getState().clearEligibilitiesData()
    showManageOrderSearch()
  }

  if (isManageOrderFlowFromState(activeStep)) {
    if (manageOrderResult) {
      return (
        <main className="flex-1 flex flex-col overflow-hidden bg-white" role="main" aria-label="Manage order result">
          <CustomerInfo />
          <ManageOrderConfirmation orderConfirmation={manageOrderResult} onBack={handleManageOrderBack} />
        </main>
      )
    }
    return (
      <main className="flex-1 flex flex-col overflow-hidden bg-white" role="main" aria-label="Manage order">
        <CustomerInfo />
        <ManageOrder onOrderFound={(result) => setManageOrderResult(result)} />
      </main>
    )
  }
  
  // If bookingStep is 'order-confirmation', show only OrderConfirmation block fullscreen
  if (activeStep === BookingStep.OrderConfirmation) {
    // Map the raw API response to OrderConfirmation model
    const orderConfirmation = retrieveOrderDetails ? mapRetrieveOrderToOrderConfirmation(retrieveOrderDetails, locale) : null;
    return (
      <main className="flex-1 flex flex-col overflow-hidden bg-white" role="main" aria-label="Order confirmation">
        {/* Cart is hidden in order-confirmation step */}
        <CustomerInfo />
        {/* <div className={styles.customerInfo}></div> */}
        <div data-track-view="order_confirmation">
        <OrderConfirmationNew 
         orderConfirmation={orderConfirmation}
          startNewSearch={startNewSearch}
        />
        </div>
      </main>
    )
  }

  // Otherwise, show normal content
  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-white" role="main" aria-label="Flight booking application">
      <CustomerInfo />
      {/* <div className={styles.customerInfo}></div> */}
      <div className="mx-[0.75rem] flex-1 flex flex-col min-h-0">
        {/* Service Tabs Component */}
        {/* <ServiceTabs 
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isSearchFormCollapsed={isSearchFormCollapsed}
        /> */}

        {/* Border line replacement for hidden ServiceTabs */}
        {/* {!isSearchFormCollapsed && (
          <div className="border-t border-[#CCCCCC] w-full rounded-t-xl h-2"></div>
        )} */}
        
        {/* Flight Content Area - Now self-contained FlightBooking component */}
        {/* Wrap entire Create Order section with permission check */}
        <ComponentVisibilityWrapper
          type="component"
           featureUI_ID={UI_KEY_Translation.features["createOrder"]}
          componentUI_ID={UI_KEY_Translation.components["createOrder"]}
          defaultVisible={true}
          defaultEnable={true}
        >
          <FlightBooking activeTab={activeTab}/>
        </ComponentVisibilityWrapper>
      </div>
    </main>
  )
}