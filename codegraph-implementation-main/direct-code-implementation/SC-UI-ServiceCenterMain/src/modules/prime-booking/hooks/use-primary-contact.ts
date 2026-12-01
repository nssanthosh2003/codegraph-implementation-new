import { useMemo } from 'react'
import { usePassengerStore } from '@/modules/prime-booking/components/passengers-details/store/passenger.store'

interface ContactInfo {
  phone: string
  email: string
  address: string
  passengerName?: string
  passengerId?: string
}

interface CartItem {
  passengerDetails?: {
    [key: string]: {
      contacts?: Array<{
        contactNo?: string
        email?: string
      }>
      addresses?: Array<{
        doorNo?: string
        townCity?: string
        country?: string
        postalCode?: string
      }>
    }
  }
}

export function usePrimaryContact(cartItems: CartItem[] = []): ContactInfo {
  const passengerInformation = usePassengerStore(state => state.passengerInformation)
  
  return useMemo(() => {
    const defaultContact = { phone: '', email: '', address: '', passengerName: '', passengerId: '' }
    
    try {
      // First priority: Use first passenger with contact info from passenger store
      if (passengerInformation && passengerInformation.length > 0) {
        const firstPassenger = passengerInformation[0]
        const contacts = firstPassenger.contact
        const addresses = firstPassenger.address

        const phone = contacts?.[0]?.mobileNumber || ''
        const email = contacts?.[0]?.email || ''
        
        let address = ''
        if (addresses?.[0]) {
          const addr = addresses[0]
          address = [addr.street, addr.city, addr.state, addr.country, addr.postalCode]
            .filter(Boolean)
            .join(', ')
        }

        const passengerName = firstPassenger.personalDetails?.firstName && firstPassenger.personalDetails?.lastName 
          ? `${firstPassenger.personalDetails.firstName} ${firstPassenger.personalDetails.lastName}`
          : 'Primary Passenger'

        return { 
          phone, 
          email, 
          address, 
          passengerName, 
          passengerId: firstPassenger.id 
        }
      }

      // Fallback: Use cart items (original behavior)
      if (!Array.isArray(cartItems) || cartItems.length === 0 || !cartItems[0]?.passengerDetails) {
        return defaultContact
      }

      const passengerDetails = cartItems[0].passengerDetails
      const firstAdultKey = Object.keys(passengerDetails).find(key => key.startsWith('ADT'))
      
      if (!firstAdultKey) {
        return defaultContact
      }

      const passenger = passengerDetails[firstAdultKey]
      const contacts = passenger?.contacts
      const addresses = passenger?.addresses

      // Extract contact information
      const phone = contacts?.[0]?.contactNo || ''
      const email = contacts?.[0]?.email || ''

      // Format address
      let address = ''
      if (addresses?.[0]) {
        const addr = addresses[0]
        address = [addr.doorNo, addr.townCity, addr.country, addr.postalCode]
          .filter(Boolean)
          .join(', ')
      }

      return { 
        phone, 
        email, 
        address, 
        passengerName: 'Primary Contact',
        passengerId: firstAdultKey 
      }

    } catch (error) {
      console.error('Error extracting primary contact:', error)
      return defaultContact
    }
  }, [passengerInformation, cartItems])
}