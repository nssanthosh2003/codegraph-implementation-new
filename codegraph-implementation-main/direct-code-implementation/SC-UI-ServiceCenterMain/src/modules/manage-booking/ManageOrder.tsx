"use client"
 
import { useState, useEffect } from 'react'
import { InputField } from '@nevioservicecenter/design-system'
import { useI18n } from '@/common/contexts/i18n-context'
import { mapManageOrderToConfirmation } from './models/apiMapper'
import { manageOrderRetrieveClient } from '@/shared/services/manage-order'
import { useFieldPermission } from '@/shared/hooks/useFieldPermission'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'

import * as styles from './ManageOrder.css'
import { useGlobalStore, useSalesforceData } from '@/common/store/store/globalStore'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'

import { useCurrentFeatureUIID } from '@/common/utils/featureUtils'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore'
import { clearAmaClientFactsToken } from '@/common/lib/amaClientFactsToken'
 
// PNR Validation Error Messages
const PNR_ERROR_MESSAGES = {
  SPECIAL_CHARS_NOT_ALLOWED: 'Special characters are not allowed',
  PNR_REQUIRED: 'PNR is required',
  ALPHANUMERIC_ONLY: 'PNR must contain only letters and numbers'
} as const
 
const LASTNAME_ERROR_MESSAGES = {
  ONLY_CHARACTERS: 'Only letters allowed. Numbers and special characters are not permitted'
} as const
 
interface ManageOrderProps {
  onSearchOrder?: (pnr: string, lastName: string) => void
  onOrderFound?: (orderConfirmation: any) => void
}
 
export function ManageOrder({ onSearchOrder, onOrderFound }: ManageOrderProps) {
  const { getHomeLabel } = useI18n()
  const salesforceData = useSalesforceData()
  const currentFeatureUIID = useCurrentFeatureUIID()
  const { setRetrieveOrderDetails } = useGlobalStore();

  const sfPnr = (salesforceData?.parameters?.bookingReference || salesforceData?.parameters?.recordLocator || '').trim()
  const sfLastName = (salesforceData?.user?.lastName?.trim() || salesforceData?.user?.fullName?.trim().split(' ').slice(1).join(' ') || '').trim()

  // Get permission states using centralized hook
  const pnrPerm = useFieldPermission(UI_KEY_Translation.fields["pnrInput"], 'NSCUI_SRVC')
  const lastNamePerm = useFieldPermission(UI_KEY_Translation.fields["lastNameManageOrder"], 'NSCUI_SRVC')

  const [pnr, setPnr] = useState("")
  const [lastName, setLastName] = useState("")
  const [touched, setTouched] = useState({
    pnr: false,
    lastName: false
  })

  useEffect(() => {
    if (sfPnr && sfLastName) {
      setPnr(sfPnr)
      setLastName(sfLastName)
      setTouched({ pnr: true, lastName: true })
    }
  }, [sfPnr, sfLastName])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [specialCharError, setSpecialCharError] = useState(false)
  const [lastNameError, setLastNameError] = useState(false)
  const isSearchReady = Boolean(pnr.trim() && lastName.trim()) && !lastNameError && !specialCharError
  const validatePnr = (value: string, showError: boolean = false): Array<{ condition: boolean; message: string }> => {
    // Show special character error if detected
    if (specialCharError) {
      return [{ condition: true, message: PNR_ERROR_MESSAGES.SPECIAL_CHARS_NOT_ALLOWED }]
    }
   
    if (!showError && !touched.pnr) {
      return [{ condition: false, message: '' }]
    }
    // Only show 'required' error if field is actually required by permissions
    if (!value || value.trim() === '') {
      if (pnrPerm.isRequired) {
        return [{ condition: true, message: PNR_ERROR_MESSAGES.PNR_REQUIRED }]
      }
      return [{ condition: false, message: '' }]
    }
    // Check for special characters - only alphanumeric allowed
    const specialCharRegex = /[^a-zA-Z0-9]/
    if (specialCharRegex.test(value)) {
      return [{ condition: true, message: PNR_ERROR_MESSAGES.ALPHANUMERIC_ONLY }]
    }
    return [{ condition: false, message: '' }]
  }
 
  const handlePnrChange = (value: string) => {
    if (!value) {
      setError(null)
    }
    // Check if special characters were attempted
    const hasSpecialChars = /[^a-zA-Z0-9]/.test(value)
   
    if (hasSpecialChars) {
      setSpecialCharError(true)
      // Clear error after 3 seconds
      setTimeout(() => {
        setSpecialCharError(false)
      }, 3000)
    }
   
    // Filter out special characters - only allow alphanumeric
    const filteredValue = value.replace(/[^a-zA-Z0-9]/g, '')
    setPnr(filteredValue)
    if (!touched.pnr) {
      setTouched(prev => ({ ...prev, pnr: true }))
    }
  }
 
  const handleLastNameChange = (value: string) => {
    if (!value) {
      setLastNameError(false)
      setLastName('')
      return
    }
    const hasInvalidChars = /[^a-zA-Z\s]/.test(value)
    if (hasInvalidChars) {
      setLastNameError(true)
      const filteredValue = value.replace(/[^a-zA-Z\s]/g, '')
      setLastName(filteredValue)
    } else {
      setLastNameError(false)
      setLastName(value)
    }
  }
  const validateLastName = (): Array<{ condition: boolean; message: string }> => {
    if (lastNameError) {
      return [{ condition: true, message: LASTNAME_ERROR_MESSAGES.ONLY_CHARACTERS }]
    }
    return [{ condition: false, message: '' }]
  }
 
  const handlePnrBlur = () => {
    setTouched(prev => ({ ...prev, pnr: true }))
  }
 
  const handleSearchOrder = async () => {
    // Mark as touched to show validation
    setTouched({ pnr: true, lastName: true })

    if (!isSearchReady) return
 
    const pnrValidation = validatePnr(pnr, true)
    const hasPnrError = pnrValidation.some(v => v.condition)
 
    if (hasPnrError) return
 
    onSearchOrder?.(pnr, lastName)
 
    setIsLoading(true)
    setError(null)
 
    try {
      // A new Manage Order search starts a new token lifecycle.
      clearAmaClientFactsToken()
      const retrieveData = await manageOrderRetrieveClient(
        pnr.trim(),
        lastName.trim(),
      )
      const mapped = mapManageOrderToConfirmation(retrieveData)
      if (!mapped) {
        setError('Failed to process order data. Please try again.')
        return
      }

      // Reset local manage-order additions/state before applying the new order.
      const {
        clearServices,
        clearConfirmedSeat,
        clearPendingAdditions,
        clearOrderConfirmationSeatSelection,
      } = useGlobalStore.getState();
      clearServices();
      clearConfirmedSeat();
      clearPendingAdditions();
      clearOrderConfirmationSeatSelection();
      useAncillaryStore.getState().setStoredServices([]);
      useAncillaryStore.getState().setInEditMode(false);
      // Refund state belongs to the previously retrieved PNR
      useRefundStore.getState().clearEligibilitiesData();

      setRetrieveOrderDetails(retrieveData);
      
      onOrderFound?.(mapped)
    } catch (err) {
      console.error('Manage order retrieve error:', err)
     
      // Parse error message for better user feedback
      const errorMessage = err instanceof Error ? err.message : String(err)
     
      // Check for specific error types
      if (errorMessage.includes('401') || errorMessage.includes('403') || errorMessage.toLowerCase().includes('authentication')) {
        setError('Authorization error. Please refresh the page and try again.')
      } else if (errorMessage.toLowerCase().includes('non-nullable') || errorMessage.toLowerCase().includes('retrieveorderresponse.price')) {
        setError('This PNR may be associated with an incomplete booking.')
      } else if (errorMessage.toLowerCase().includes('network') || errorMessage.toLowerCase().includes('fetch failed')) {
        setError('Network error. Please check your connection and try again.')
      } else if (errorMessage.includes('500') || errorMessage.includes('502') || errorMessage.includes('503')) {
        setError('This PNR may be associated with an incomplete booking.')
      } else if (
        errorMessage.includes('404') ||
        errorMessage.toLowerCase().includes('not found') ||
        errorMessage.toLowerCase().includes('no data') ||
        errorMessage.toLowerCase().includes('invalid') ||
        errorMessage.toLowerCase().includes('does not exist')
      ) {
        setError('Order ID not found. Please verify the order ID and try again.')
      } else {
        // For most other errors related to order retrieval, assume invalid order ID
        setError('Order ID not found. Please verify the order ID and try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }
 
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isSearchReady) {
      handleSearchOrder()
    }
  }
 
  return (
    <div className={styles.container} data-track-view="manage_order">
      <div className={styles.content}>
        <h1 className={styles.title}>{getHomeLabel('manage_order', 'Manage Order')}</h1>
       
        <div className={styles.formGroup}>
          <ComponentVisibilityWrapper
            type="field"
            fieldUI_ID={UI_KEY_Translation.fields["pnrInput"]}
            featureUI_ID={UI_KEY_Translation.features["manageOrder"]}
            componentUI_ID={UI_KEY_Translation.components["manageOrder"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <div className={styles.inputWrapper}>
              <InputField
                label="PNR"
                placeholder="e.g. 9ABCD3"
                value={pnr}
                onChange={handlePnrChange}
                required={pnrPerm.isRequired}
                error={validatePnr(pnr)}
                testId="manage-order-pnr-input"
              />
            </div>
          </ComponentVisibilityWrapper>
 
          <ComponentVisibilityWrapper
            type="field"
            fieldUI_ID={UI_KEY_Translation.fields["lastNameManageOrder"]}
            featureUI_ID={UI_KEY_Translation.features["manageOrder"]}
            componentUI_ID={UI_KEY_Translation.components["manageOrder"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <div className={styles.inputWrapper}>
              <InputField
                label="Last Name"
                placeholder="e.g. Doe"
                value={lastName}
                onChange={handleLastNameChange}
                required={lastNamePerm.isRequired}
                error={validateLastName()}
                testId="manage-order-lastname-input"
              />
            </div>
          </ComponentVisibilityWrapper>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components.searchOrderButton}
            defaultVisible={true}
            defaultEnable={true}
          >
            <button
              className={styles.searchButton}
              onClick={handleSearchOrder}
              disabled={isLoading || !isSearchReady}
              aria-label="Search Order"
            >
              {isLoading ? 'Searching...' : 'Search Order'}
            </button>
          </ComponentVisibilityWrapper>
        </div>
 
        {error && (
          <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.5rem' }}>
            {error}
          </p>
        )}
 
        <hr className={styles.divider} />
      </div>
    </div>
  )
}
 
 