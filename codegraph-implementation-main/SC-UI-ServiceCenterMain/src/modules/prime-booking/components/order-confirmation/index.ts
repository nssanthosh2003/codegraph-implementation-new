// Domain public API - Export all public interfaces

// Components
export { default as OrderConfirmation } from './components/OrderConfirmation/order-confirmation'
export { default as OrderHeaderSection } from './components/OrderHeader/OrderHeaderSection'
export { default as MainContentSection } from './components/MainContent/MainContentSection'
export { default as SidebarSection } from './components/Sidebar/sidebarSection'
export { default as PassengerDetails } from './components/PassengerDetails/PassengerDetails'
export { default as Services } from './components/Services/Services'
export { default as InnerServiceTab } from './components/InnerServiceTab/InnerServiceTab'
export { FlightLabel } from './components/MainContent/OverviewTab/FlightLabel/FlightLabel'
export { ServiceInfo } from './components/MainContent/OverviewTab/ServiceInfo/ServiceInfo'
export { LayoverLabel } from './components/MainContent/OverviewTab/LayoverLabel/LayoverLabel'

// Hooks (will be created)
export { useOrderConfirmation } from './hooks/useOrderConfirmation'
export { useOrderNavigation } from './hooks/useOrderNavigation'

// Services (will be created)
export { orderConfirmationService } from './services/orderConfirmationService'

// Stores (will be created)  
export { useOrderConfirmationStore } from './stores/orderConfirmationStore'

// Utils (will be created)
export { orderConfirmationUtils } from './utils/orderConfirmationUtils'

// Constants  
export * from './constants'

// Types (will be created)
export type * from './types'