import type { PassengerData } from '../models/PassengerDetails.models'
import { dynamicPassengerConfig } from '../config/DynamicPassengers.config.impl'

interface BestMatch {
    passengerId: string;
    visibleArea: number;
    index: number;
}

/**
 * Capitalize first letter of a string
 */
function capitalizeFirstLetter(text: string): string {
    if (!text || text.length === 0) return text;
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Get display name for a passenger in navigation tabs
 */
export function getPassengerDisplayName(passenger: PassengerData, type: string, sequence: number): string {
    if (passenger.personalDetails?.firstName?.trim() && passenger.personalDetails?.lastName?.trim()) {
        const firstName = capitalizeFirstLetter(passenger.personalDetails.firstName);
        const lastName = capitalizeFirstLetter(passenger.personalDetails.lastName);
        return `${firstName} ${lastName}`.trim()
    }
    return `${type} ${sequence}`
}

/**
 * Get short display name for passenger navigation tabs.
 * Format: FirstName + LastName initial (e.g. "John D.").
 */
export function getPassengerShortDisplayName(passenger: PassengerData, type: string, sequence: number): string {
    const firstName = passenger.personalDetails?.firstName?.trim()
    const lastName = passenger.personalDetails?.lastName?.trim()

    if (firstName && lastName) {
        const capitalizedFirstName = capitalizeFirstLetter(firstName);
        const capitalizedLastInitial = capitalizeFirstLetter(lastName.charAt(0));
        return `${capitalizedFirstName} ${capitalizedLastInitial}...`
    }

    return `${type} ${sequence}`
}

/**
 * Get passenger type and sequence number for navigation display
 */
export function getPassengerTypeAndSequence(
    passenger: PassengerData, 
    adults: PassengerData[], 
    children: PassengerData[], 
    infants: PassengerData[], 
    youths: PassengerData[], 
    infantsWithSeat: PassengerData[]
) {
    let type = ''
    let sequence = 0
    
    const code = passenger.passengerType
    const configWrapper = dynamicPassengerConfig.getFieldConfig(code)
    const passengerGroupMap: Record<string, PassengerData[]> = {
        ADT: adults,
        CHD: children,
        INF: infants,
        C15: youths,
        INS: infantsWithSeat,
    }
    if (configWrapper?.typeName) {
        type = `${configWrapper.typeName}`
        const group = passengerGroupMap[code] ?? [...adults, ...children, ...infants, ...youths, ...infantsWithSeat]
        sequence = group.findIndex(p => p.id === passenger.id) + 1
    } else {
        type = 'Passenger'
        const allPassengers = [...adults, ...children, ...infants, ...youths, ...infantsWithSeat]
        sequence = allPassengers.findIndex(p => p.id === passenger.id) + 1
    }
    
    return { type, sequence }
}

/**
 * Check if navigation tabs should be shown (only show for multiple passengers)
 */
export function shouldShowNavigationTabs(
    adults: PassengerData[], 
    children: PassengerData[], 
    infants: PassengerData[], 
    youths: PassengerData[], 
    infantsWithSeat: PassengerData[]
): boolean {
    const totalPassengers = adults.length + children.length + infants.length + youths.length + infantsWithSeat.length
    return totalPassengers > 1
}

/**
 * Scroll to specific passenger form using React refs (no DOM queries)
 */
export function scrollToPassengerForm(
    passengerId: string, 
    passengerRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>,
    scrollContainerRef?: React.RefObject<HTMLDivElement>
): void {
    const targetElement = passengerRefs.current[passengerId]
    if (targetElement && scrollContainerRef?.current) {
        const container = scrollContainerRef.current
        const containerRect = container.getBoundingClientRect()
        const targetRect = targetElement.getBoundingClientRect()
        
        // Calculate relative position within the scroll container
        const currentScrollTop = container.scrollTop
        const targetRelativeTop = targetRect.top - containerRect.top + currentScrollTop
        const offset = 47 // Account for sticky navigation height
        
        // Calculate desired scroll position
        let desiredScrollTop = targetRelativeTop - offset
        
        // Ensure we don't scroll beyond the container's limits
        const maxScrollTop = container.scrollHeight - container.clientHeight
        desiredScrollTop = Math.max(0, Math.min(desiredScrollTop, maxScrollTop))
        
        container.scrollTo({
            top: desiredScrollTop,
            behavior: 'smooth'
        })
    }
}

/**
 * Handle navigation tab click - combines state update and scrolling
 */
export function handleNavigationTabClick(
    passengerId: string,
    setActiveTab: (tabId: string) => void,
    passengerRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>,
    scrollContainerRef?: React.RefObject<HTMLDivElement>
): void {
    setActiveTab(passengerId)
    scrollToPassengerForm(passengerId, passengerRefs, scrollContainerRef)
}

/**
 * Detect which passenger form is currently in view based on scroll position
 * Returns the passenger ID that should be highlighted in navigation
 * Enhanced to handle sticky bottom elements and last passenger edge cases
 */
export function detectActivePassengerFromScroll(
    passengerIds: string[],
    passengerRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>,
    scrollContainerRef?: React.RefObject<HTMLDivElement>,
    offsetThreshold: number = 100
): string | null {
    if (!scrollContainerRef?.current || passengerIds.length === 0) {
        return null
    }

    const container = scrollContainerRef.current
    const containerRect = container.getBoundingClientRect()
    const scrollTop = container.scrollTop
    const scrollHeight = container.scrollHeight
    const clientHeight = container.clientHeight
    
    // Detect sticky bottom element height dynamically
    const stickyBottomElement = container.parentElement?.querySelector('[class*="stickyBottomContainer"]') as HTMLElement
    const stickyBottomHeight = stickyBottomElement ? stickyBottomElement.offsetHeight : 80 // fallback 80px
    
    const viewportTop = containerRect.top + offsetThreshold
    const viewportBottom = containerRect.bottom - offsetThreshold - stickyBottomHeight

    // Check if we're near the bottom of the scroll container (within 100px of bottom)
    const isNearBottom = (scrollTop + clientHeight) >= (scrollHeight - 100)
    
    // If we're near bottom and have multiple passengers, prioritize the last passenger
    if (isNearBottom && passengerIds.length > 1) {
        const lastPassengerId = passengerIds[passengerIds.length - 1]
        const lastElement = passengerRefs.current[lastPassengerId]
        
        if (lastElement) {
            const lastElementRect = lastElement.getBoundingClientRect()
            
            // If any part of the last passenger is visible in the adjusted viewport, select it
            const isLastPassengerVisible = lastElementRect.bottom > viewportTop && 
                                         lastElementRect.top < viewportBottom + stickyBottomHeight
            
            if (isLastPassengerVisible) {
                return lastPassengerId
            }
        }
    }

    // Find the passenger form that is most visible in the viewport
    let bestMatch: BestMatch | null = null

    for (let index = 0; index < passengerIds.length; index++) {
        const passengerId = passengerIds[index]
        const element = passengerRefs.current[passengerId]
        if (!element) continue

        const elementRect = element.getBoundingClientRect()
        
        // Calculate intersection with viewport (accounting for sticky bottom)
        const intersectionTop = Math.max(elementRect.top, viewportTop)
        const intersectionBottom = Math.min(elementRect.bottom, viewportBottom)
        const visibleHeight = Math.max(0, intersectionBottom - intersectionTop)
        
        // Calculate visible area percentage
        const elementHeight = elementRect.height
        const visibleArea = elementHeight > 0 ? visibleHeight / elementHeight : 0

        // For the last passenger, be more lenient with visibility requirements
        const isLastPassenger = index === passengerIds.length - 1
        const minVisibilityThreshold = isLastPassenger ? 0.1 : 0.2 // 10% for last, 20% for others
        
        // Update best match if this element is more visible
        if (visibleArea >= minVisibilityThreshold && (!bestMatch || visibleArea > bestMatch.visibleArea)) {
            bestMatch = { passengerId, visibleArea, index }
        }
    }

    return bestMatch ? bestMatch.passengerId : null
}

/**
 * Filter passengers by type and return organized arrays
 */
export function organizePassengersByType(passengers: PassengerData[]) {
    return {
        adults: passengers.filter(p => p.passengerType === 'ADT'),
        children: passengers.filter(p => p.passengerType === 'CHD'),
        infants: passengers.filter(p => p.passengerType === 'INF'),
        youths: passengers.filter(p => p.passengerType === 'C15'),
        infantsWithSeat: passengers.filter(p => p.passengerType === 'INS')
    }
}

/**
 * Create scroll navigation handler that updates active tab based on scroll position
 */
export function createScrollNavigationHandler(
    passengers: PassengerData[],
    passengerRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>,
    scrollContainerRef: React.RefObject<HTMLDivElement>,
    activeTab: string,
    isUserScrolling: boolean,
    setActiveTab: (tabId: string) => void
) {
    return () => {
        const passengerIds = passengers.map(p => p.id)
        const activePassengerId = detectActivePassengerFromScroll(
            passengerIds,
            passengerRefs,
            scrollContainerRef,
            80 // Offset threshold for better UX
        )

        if (activePassengerId && activePassengerId !== activeTab && isUserScrolling) {
            setActiveTab(activePassengerId)
        }
    }
}

/**
 * Create scroll event handler with throttling and scroll-end detection
 */
export function createScrollEventHandler(
    scrollNavigationHandler: () => void,
    scrollTimeoutRef: React.MutableRefObject<NodeJS.Timeout | undefined>,
    setIsUserScrolling: (scrolling: boolean) => void,
    throttleDelay: number = 100
) {
    const throttledHandler = createThrottledScrollHandler(scrollNavigationHandler, throttleDelay)
    
    return () => {
        setIsUserScrolling(true)
        throttledHandler()

        // Handle scroll-end detection using timeout
        clearTimeout(scrollTimeoutRef.current)
        scrollTimeoutRef.current = setTimeout(() => {
            setIsUserScrolling(false)
        }, 150)
    }
}

/**
 * Enhanced tab click handler that manages scroll states and navigation
 */
export function createTabClickHandler(
    setActiveTab: (tabId: string) => void,
    passengerRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>,
    scrollContainerRef: React.RefObject<HTMLDivElement>,
    setIsUserScrolling: (scrolling: boolean) => void
) {
    return (passengerId: string) => {
        // Temporarily disable scroll-based navigation during programmatic scrolling
        setIsUserScrolling(false)
        handleNavigationTabClick(passengerId, setActiveTab, passengerRefs, scrollContainerRef)

        // Re-enable after scroll animation completes
        setTimeout(() => setIsUserScrolling(true), 500)
    }
}

/**
 * Create a throttled scroll handler for performance optimization
 */
export function createThrottledScrollHandler(
    callback: () => void,
    delay: number = 100
): () => void {
    let timeoutId: NodeJS.Timeout | null = null
    let lastExecuted = 0

    return function throttledHandler() {
        const now = Date.now()
        
        if (now - lastExecuted >= delay) {
            callback()
            lastExecuted = now
        } else {
            if (timeoutId) {
                clearTimeout(timeoutId)
            }
            timeoutId = setTimeout(() => {
                callback()
                lastExecuted = Date.now()
            }, delay - (now - lastExecuted))
        }
    }
}