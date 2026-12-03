"use client"

import { useEffect } from 'react'
import { useGlobalStore } from '@/common/store/globalStore'
import { searchPanelService } from '@/shared/services/searchPanel'
import { useInitializePassengerConfig, useSetDynamicPassengerConfig } from "@/modules/prime-booking/components/passengers-details/store/passenger.store"
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'

export function useSearchPanelData() {
  const {
    searchPanelData,
    isSearchPanelLoaded,
    setSearchPanelData,
    loadFareFamilies
  } = useGlobalStore()

  const initializePassengerConfig = useInitializePassengerConfig();
  const dynamicPassengerConfigInitializer = useSetDynamicPassengerConfig();


  useEffect(() => {
    // Only load data if it's not already loaded and we're in the browser

    const airlinecode = process.env.NEXT_PUBLIC_AIRLINECODE;

    if (!isSearchPanelLoaded && typeof window !== 'undefined' && airlinecode) {

      const loadSearchPanelData = async () => {
        try {
          // console.log('🔄 Loading search panel data from API...')
          const data = await searchPanelService.initiateRequest(airlinecode);
          
          // Initialize passenger configuration with the API data
          if (data.passengerConfig && data.countries) {
            // Filter out null values from passenger types and countries
            const validPassengerConfig = data.passengerConfig.filter((pt): pt is NonNullable<typeof pt> => pt !== null);
            const validCountries = data.countries.filter((c): c is NonNullable<typeof c> => c !== null);
            const validFrequentFlyerPrograms = (data.frequentflyerprograms ?? []).filter((p): p is NonNullable<typeof p> => p !== null);

            console.log('[LoyaltyProgram][useSearchPanelData] frequentflyerprograms from API:', data.frequentflyerprograms);

         if (validPassengerConfig.length > 0 && validCountries.length > 0) {;
              console.log(`[${__filename}][LOG]: Passenger config has been initialized with values`);
              dynamicPassengerConfigInitializer(validPassengerConfig, validCountries, validFrequentFlyerPrograms);
            }
          }
          
          setSearchPanelData(data)
          usePaymentStore.getState().setSearchPanelData(data)
          // isSearchPanelLoaded = true
          await loadFareFamilies()
          } catch (error) {
          console.error('Failed to load search panel data:', error)
        }
      }

      loadSearchPanelData()
    }
  }, [searchPanelData])

  return {
    searchPanelData,
    isSearchPanelLoaded
  }
}
