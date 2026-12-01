import React from 'react'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore, BookingStep, useIsSearchFormCollapsed } from '@/common/store/store/globalStore'
import { useI18n } from '@/common/contexts/i18n-context'
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data'
// import { useGuestDetailsProps } from '@/common/hooks/use-guest-details-props'
import { FlightSearchForm } from '@/modules/prime-booking/components/flights/components/flight-search'
import { BookingSteps } from '../booking-steps'
import { usePrimaryContact, useBookingSteps, usePayeeConfirmation } from '../../hooks'
import * as styles from './FlightBooking.css'
import { usePassengerInitializer } from '@/common/hooks/passenger.hooks'
import { useCart } from '@/modules/prime-booking/components/cart/hooks/useCart'

interface FlightBookingProps {
  // Only layout props that can't be accessed from global store
  activeTab: string
}

export function FlightBooking({ activeTab }: FlightBookingProps) {
  // Access global store data directly - no more prop drilling
  const { 
    flightResults, 
    // toggleSection, 
    isSearching,
    orderDetails, 
    checkoutData, 
    retrieveOrderDetails, 
    startNewSearch, 
    setSearchMode, 
    searchMode,
    cartItems,
    passengers,
    isOrderCompleted,
    setSearchPanelData
  } = useGlobalStore()

  const { activeStep } = useNewGlobalStore()
  const isSearchFormCollapsed = useIsSearchFormCollapsed()
  const setSearchFormCollapsedNew = (value: boolean) => useNewGlobalStore.getState().setIsSearchFormCollapsed(value)

  // Access other data through hooks
  const { currentLocale } = useI18n()
  const { searchPanelData } = useSearchPanelData()
  // setSearchPanelData(searchPanelData)
  const guestDetailsProps = usePassengerInitializer()
  const primaryContact = usePrimaryContact(cartItems)
  
  // Get cart data for total payable
  const { totalPrice, currency } = useCart()
  
  // Get payee confirmation handler
  const { handlePayeeConfirm, isProcessing: isPayeeProcessing } = usePayeeConfirmation()

  // Derived state logic - moved from PrimeBooking
  const hasOrderConfirmation = activeStep === BookingStep.OrderConfirmation
  const isPaxComplete = cartItems.length > 0 && cartItems.some((item: any) => item.passengerDetails)
  const paymentComplete = checkoutData !== null
  const isOrderComplete = isOrderCompleted

  React.useEffect(() => {
  console.table({
    activeBookingStep: activeStep,
    activeSearchView: isSearchFormCollapsed ? "CollapsedSearchForm" : "FlightSearchForm (expanded)",
    searchMode,
    activeTab,
  });
}, [activeStep, isSearchFormCollapsed, searchMode, activeTab]);

  // Compute booking steps with the hook
  const bookingSteps = useBookingSteps({
    hasOrderConfirmation,
    cartItemsLength: cartItems.length,
    isPaxComplete,
    paymentComplete,
    isOrderComplete,
    locale: currentLocale
  })

  return (
    <div className={`hide-scrollbar scrollbar-hide ${isSearchFormCollapsed ? styles.scrollContainer : styles.expandedScrollContainer}`}>
    <div className={isSearchFormCollapsed ? styles.container : styles.expandedContainer}>
      <div className={styles.searchSection}>
        <FlightSearchForm 
          searchPanelData={searchPanelData} 
          isSearchFormCollapsed={isSearchFormCollapsed} 
          setSearchFormCollapsed={setSearchFormCollapsedNew} 
          setSearchMode={setSearchMode} 
          searchMode={searchMode}
        />
      </div>
      
      {/* All CollapsibleCard sections in BookingSteps */}
      <BookingSteps 
        steps={bookingSteps} 
        locale={currentLocale}
        cartItems={cartItems}
        passengers={passengers}
        flightResults={flightResults}
        isSearchFormCollapsed={isSearchFormCollapsed}
        orderDetails={orderDetails}
        checkoutData={checkoutData}
        retrieveOrderDetails={retrieveOrderDetails}
        startNewSearch={startNewSearch}
        guestDetailsProps={guestDetailsProps}
        primaryContact={primaryContact}
      />
    </div>
    </div>
  )
}