import { formatCurrency } from './formattingUtils';
import { useSeatMapStore } from '../store/seatmapsStore'
import { useSeatServiceStore } from '../store/seat-service-store'

interface SeatDetail {
  passengerId: string
  passengerName?: string
  flightId: string
  seatNumber: string
  price: number
  route?: string
  seatVariant: string
  formattedPrice: string
}

interface ServiceDetail {
  passengerId: string
  passengerName?: string
  name: string
  unitType: string
  flightId: string
  price: number
  route?: string
  legIndex?: number
  formattedPrice: string
}

interface ServiceCategory {
  unitType: string
  displayName: string
  iconVariant: string
  count: number
  totalPrice: number
  formattedTotalPrice: string
  services: ServiceDetail[]
}

interface TooltipContentData {
  hasSeats: boolean
  hasServices: boolean
  seatDetails: SeatDetail[]
  serviceCategories: ServiceCategory[]
  seatsTotal: number
  servicesTotal: number
  grandTotal: number
  formattedSeatsTotal: string
  formattedServicesTotal: string
  formattedGrandTotal: string
}

interface GetSelectionTooltipContentParams {
  passengerId: string
  passengers?: any[]
  flightLegs?: any[]
  currencyCode: string
}

// Get icon variant based on unitType
const getServiceIcon = (unitType: string): string => {
  const type = unitType?.toLowerCase()
  if (type?.includes('meal') || type?.includes('food')) return 'food'
  if (type?.includes('wifi')) return 'wifi'
  if (type?.includes('baggage') || type?.includes('bag')) return 'luggage4'
  return 'extras'
}

// Get display name for service category
const getServiceDisplayName = (unitType: string): string => {
  const type = unitType?.toLowerCase()
  if (type?.includes('meal') || type?.includes('food')) return 'Meals'
  if (type?.includes('wifi')) return 'WiFi'
  if (type?.includes('baggage') || type?.includes('bag')) return 'Baggage'
  return 'Others'
}

// Get route string from flight leg index or flight ID
const getRouteFromFlightId = (flightId: string, flightLegs?: any[]): string => {
  if (!flightLegs || !flightId) return 'Flight'
  
  // Find flight by flightId in nested flight legs structure
  for (let boundIndex = 0; boundIndex < flightLegs.length; boundIndex++) {
    const bound = flightLegs[boundIndex]
    if (Array.isArray(bound)) {
      for (let legIndex = 0; legIndex < bound.length; legIndex++) {
        const leg = bound[legIndex]
        if (leg?.flightId === flightId) {
          if (leg.departureLocationCode && leg.arrivalLocationCode) {
            return `${leg.departureLocationCode} - ${leg.arrivalLocationCode}`
          }
          if (leg.origin && leg.destination) {
            return `${leg.origin} - ${leg.destination}`
          }
        }
      }
    }
  }
  
  return 'Flight'
}

// Get route string from flight leg index
const getRouteFromLegIndex = (legIndex: number | undefined, flightLegs?: any[]): string => {
  if (legIndex === undefined || !flightLegs || !flightLegs[legIndex]) {
    return 'Flight'
  }
  
  const leg = flightLegs[legIndex]
  if (leg.origin && leg.destination) {
    return `${leg.origin} - ${leg.destination}`
  }
  
  return 'Flight'
}

// Get passenger name from passengers array
const getPassengerName = (passengerId: string, passengers?: any[]): string => {
  if (!passengers) return `Passenger ${passengerId.slice(-4)}`
  
  const passenger = passengers.find(p => p.id === passengerId)
  if (!passenger) return `Passenger ${passengerId.slice(-4)}`
  
  const title = passenger.title ? `${passenger.title}.` : ''
  const firstName = passenger.firstName || ''
  const lastName = passenger.lastName || ''
  
  return `${title}${firstName} ${lastName}`.trim()
}

export function getSelectionTooltipContent({
  passengerId,
  passengers,
  flightLegs,
  currencyCode
}: GetSelectionTooltipContentParams): TooltipContentData | null {
  
  // Get selected seats from store for this passenger
  const { selectedSeats } = useSeatMapStore.getState()
  const passengerSeats = selectedSeats[passengerId] || {}
  
  // Get service selections for this passenger
  const passengerSelections = useSeatServiceStore.getState().getPassengerSelection(passengerId)
  
  // Extract seat details
  const seatDetails: SeatDetail[] = []
  Object.entries(passengerSeats).forEach(([flightId, seatInfo]) => {
    const route = getRouteFromFlightId(flightId, flightLegs)
    const passengerName = getPassengerName(passengerId, passengers)
    
    seatDetails.push({
      passengerId,
      passengerName,
      flightId,
      seatNumber: seatInfo.seatNumber,
      price: seatInfo.price || 0,
      route,
      seatVariant: seatInfo.seatVariant || 'standard',
      formattedPrice: formatCurrency(seatInfo.price || 0, currencyCode)
    })
  })
  
  // Extract and group services
  const services: ServiceDetail[] = []
  const passengerName = getPassengerName(passengerId, passengers)
  
  if (passengerSelections) {
    // Add meals
    if (passengerSelections.meals) {
      passengerSelections.meals.forEach(meal => {
        const route = getRouteFromFlightId(meal.flightId, flightLegs)
        services.push({
          passengerId,
          passengerName,
          name: meal.name,
          unitType: meal.unitType || 'Meals',
          flightId: meal.flightId,
          price: meal.price,
          legIndex: meal.legIndex,
          route: route,
          formattedPrice: formatCurrency(meal.price, currencyCode)
        })
      })
    }
    
    // Add WiFi
    if (passengerSelections.wifi) {
      passengerSelections.wifi.forEach(wifi => {
        const route = getRouteFromFlightId(wifi.flightId, flightLegs) || getRouteFromLegIndex(wifi.legIndex, flightLegs)
        services.push({
          passengerId,
          passengerName,
          name: wifi.name,
          unitType: wifi.unitType || 'WiFi',
          flightId: wifi.flightId || 'unknown',
          price: wifi.price,
          legIndex: wifi.legIndex,
          route: route,
          formattedPrice: formatCurrency(wifi.price, currencyCode)
        })
      })
    }
    
    // Add others
    if (passengerSelections.others) {
      passengerSelections.others.forEach(other => {
        const route = getRouteFromFlightId(other.flightId, flightLegs) || getRouteFromLegIndex(other.legIndex, flightLegs)
        services.push({
          passengerId,
          passengerName,
          name: other.name,
          unitType: other.unitType || 'Others',
          flightId: other.flightId || 'unknown',
          price: other.price,
          legIndex: other.legIndex,
          route: route,
          formattedPrice: formatCurrency(other.price, currencyCode)
        })
      })
    }
    
    // Add bundles
    if (passengerSelections.bundles) {
      passengerSelections.bundles.forEach(bundle => {
        const route = getRouteFromFlightId(bundle.flightId, flightLegs) || getRouteFromLegIndex(bundle.legIndex, flightLegs)
        services.push({
          passengerId,
          passengerName,
          name: bundle.name,
          unitType: bundle.unitType || 'Bundles',
          flightId: bundle.flightId || 'unknown',
          price: bundle.price,
          legIndex: bundle.legIndex,
          route: route,
          formattedPrice: formatCurrency(bundle.price, currencyCode)
        })
      })
    }
    
    // Add baggage
    if (passengerSelections.baggage) {
      passengerSelections.baggage.forEach(bag => {
        const route = getRouteFromFlightId(bag.flightId, flightLegs) || getRouteFromLegIndex(bag.legIndex, flightLegs)
        services.push({
          passengerId,
          passengerName,
          name: bag.name,
          unitType: bag.unitType || 'Baggage',
          flightId: bag.flightId || 'unknown',
          price: bag.price,
          legIndex: bag.legIndex,
          route: route,
          formattedPrice: formatCurrency(bag.price, currencyCode)
        })
      })
    }
  }
  
  // Group services by unitType
  const serviceCategories: { [key: string]: ServiceCategory } = {}
  
  services.forEach(service => {
    const unitType = service.unitType || 'Others'
    
    if (!serviceCategories[unitType]) {
      serviceCategories[unitType] = {
        unitType,
        displayName: getServiceDisplayName(unitType),
        iconVariant: getServiceIcon(unitType),
        count: 0,
        totalPrice: 0,
        formattedTotalPrice: '',
        services: []
      }
    }
    
    serviceCategories[unitType].count += 1
    serviceCategories[unitType].totalPrice += service.price
    serviceCategories[unitType].services.push(service)
  })
  
  // Format category total prices
  Object.values(serviceCategories).forEach(category => {
    category.formattedTotalPrice = formatCurrency(category.totalPrice, currencyCode)
  })
  
  // Calculate totals
  const seatsTotal = seatDetails.reduce((total, seat) => total + seat.price, 0)
  const servicesTotal = Object.values(serviceCategories).reduce((total, cat) => total + cat.totalPrice, 0)
  const grandTotal = seatsTotal + servicesTotal
  
  const hasSeats = seatDetails.length > 0
  const hasServices = services.length > 0
  
  return {
    hasSeats,
    hasServices,
    seatDetails,
    serviceCategories: Object.values(serviceCategories),
    seatsTotal,
    servicesTotal,
    grandTotal,
    formattedSeatsTotal: formatCurrency(seatsTotal, currencyCode),
    formattedServicesTotal: formatCurrency(servicesTotal, currencyCode),
    formattedGrandTotal: formatCurrency(grandTotal, currencyCode)
  }
}

export function getSelectionTooltipStyle(hoveredElement: {
  elementId: string
  position: { x: number; y: number }
  tooltipPosition: 'top' | 'bottom' | 'left' | 'right'
}): Record<string, string | number> {
  const { position, tooltipPosition } = hoveredElement
  
  const baseStyle: Record<string, string | number> = {
    position: 'fixed',
    zIndex: 9999,
    pointerEvents: 'none'
  }
  
  // Calculate position based on tooltipPosition
  switch (tooltipPosition) {
    case 'top':
      return {
        ...baseStyle,
        left: position.x,
        bottom: window.innerHeight - position.y + 10,
        transform: 'translateX(-50%)'
      }
    case 'bottom':
      return {
        ...baseStyle,
        left: position.x,
        top: position.y + 10,
        transform: 'translateX(-50%)'
      }
    case 'left':
      return {
        ...baseStyle,
        right: window.innerWidth - position.x + 10,
        top: position.y,
        transform: 'translateY(-50%)'
      }
    case 'right':
      return {
        ...baseStyle,
        left: position.x + 10,
        top: position.y,
        transform: 'translateY(-50%)'
      }
    default:
      return {
        ...baseStyle,
        left: position.x + 10,
        top: position.y + 10,
        transform: 'translateX(-50px) translateY(-20px)'
      }
  }
}