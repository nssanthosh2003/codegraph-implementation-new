import { useEffect } from 'react'
import { useGlobalStore, useSalesforceData, SalesforceCustomerData } from '@/common/store/store/globalStore'
import { fetchSalesforceCustomerData } from '@/shared/services/salesforce/salesforceRetrieveService'
import { customerInfo } from '@/shared/services/customerInfo/customerInfoService'

const SESSION_KEY = 'salesforce-customer-data'

function readFromSession(): SalesforceCustomerData | null {
  try {
    const cached = sessionStorage.getItem(SESSION_KEY)
    return cached ? (JSON.parse(cached) as SalesforceCustomerData) : null
  } catch {
    return null
  }
}

function writeToSession(data: SalesforceCustomerData): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data))
  } catch {
    // sessionStorage unavailable — silently ignore
  }
}


interface CustomerQueryParams {
  token: string
  recordLocator?: string
}


function splitFullName(fullName?: string): { firstName: string; lastName: string } {
  if (!fullName) {
    return { firstName: '', lastName: '' }
  }
  const normalizedName = fullName.trim().replace(/\s+/g, ' ')
  const nameParts = normalizedName.split(' ')
  return {
    firstName: nameParts[0],
    lastName: nameParts.slice(1).join(' '),
  }
}

function readCustomerParamsFromUrl(): CustomerQueryParams | null {
  if (typeof window === 'undefined') return null

  const searchParams = new URLSearchParams(window.location.search)
  const token = searchParams.get('token')?.trim()
  const recordLocator = searchParams.get('recordLocator')?.trim()

  if (!token) return null

  return { token, recordLocator: recordLocator || undefined }
}

function mapCustomerInfoToSalesforceData(
  customerData: {
    contactName: string
    contactFirstName: string
    contactLastName: string
    contactEmail: string
    contactPhone: string
    frequentFlyerNumber: string
    bookingReference?: string
  },
  params: CustomerQueryParams
): SalesforceCustomerData {
  const parsedName = splitFullName(customerData.contactName)
  const firstName = customerData.contactFirstName || parsedName.firstName
  const lastName = customerData.contactLastName || parsedName.lastName
  return {
    user: {
      id: '',
      userName: '',
      firstName: customerData.contactFirstName ?? '',
      lastName: customerData.contactLastName ?? '',
      email: customerData.contactEmail ?? '',
      fullName: customerData.contactName ?? '',
    },
    organization: {
      id: '',
      name: '',
    },
    parameters: {
      token: params.token,
      recordLocator: params.recordLocator,
      bookingReference: customerData.bookingReference,
      phone: customerData.contactPhone ?? '',
      frequentFlyerNumber: customerData.frequentFlyerNumber ?? '',
    },
    issuedAt: Date.now(),
  }
}

export function clearSalesforceSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // sessionStorage unavailable — silently ignore
  }
}

export interface SalesforceCustomerDisplayData {
  displayName: string | null
  displayFirstName: string | null
  displayLastName: string | null
  displayEmail: string | null
  displayPhone: string | null
  displayFFN: string | null
}

/**
 * Resolves Salesforce customer data with a 3-tier lookup:
 * 1. Zustand store  (survives client-side navigation)
 * 2. sessionStorage (survives page reloads within the same tab session)
 * 3. API call       (first visit — reads the one-time cookie and caches result)
 */
export function useSalesforceCustomer(): SalesforceCustomerDisplayData {
  const salesforceData = useSalesforceData()
  const setSalesforceData = useGlobalStore((state) => state.setSalesforceData)
   const parsedDisplayName = splitFullName(salesforceData?.user?.fullName)
  useEffect(() => {
    if (salesforceData) return

    const customerParams = readCustomerParamsFromUrl()
    if (customerParams) {
      customerInfo
        .GET_CUSTOMER_INFO(customerParams.token)
        .then((response) => {
          if (!response) return

          const mappedData = mapCustomerInfoToSalesforceData(response, customerParams)
          setSalesforceData(mappedData)
          writeToSession(mappedData)
        })
        .catch(() => {
          // Continue to fallback sources when customer info API is unavailable
        })

      return
    }

    
    const cached = readFromSession()
    if (cached) {
      setSalesforceData(cached)
      return
    }

    fetchSalesforceCustomerData()
      .then((data) => {
        if (data) {
          setSalesforceData(data)
          writeToSession(data)
        }
      })
      .catch(() => {
        // Salesforce data unavailable — component will render with fallback values
      })
  }, [salesforceData, setSalesforceData])

  return {
    displayName: salesforceData?.user?.fullName ?? null,
    displayFirstName: salesforceData?.user?.firstName ?? null,
    displayLastName: salesforceData?.user?.lastName ?? null,
    displayEmail: salesforceData?.user?.email ?? null,
    displayPhone: salesforceData?.parameters?.phone ?? null,
    displayFFN: salesforceData?.parameters?.frequentFlyerNumber ?? null,
  }
}
