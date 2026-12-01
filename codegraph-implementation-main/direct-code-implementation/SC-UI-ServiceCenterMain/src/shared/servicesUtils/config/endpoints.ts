/**
 * Centralized endpoint configuration for all services
 * This eliminates hardcoded URLs and provides type-safe endpoint access
 */

export enum ServiceEndpoint {
  // Main GraphQL endpoint (used for flight search - legacy naming)
  GRAPHQL = 'GRAPHQL',
  
  // Flight services
  FLIGHT_SEARCH = 'FLIGHT_SEARCH', 
  //Seat Services
  SEAT_MAP = 'SEAT_MAP',
  POST_SEAT_MAP = 'POST_SEAT_MAP',
  ADD_SEAT = 'ADD_SEAT',
  DELETE_SEAT = 'DELETE_SEAT',
  UPDATE_SEAT = 'UPDATE_SEAT',
  POST_ORDER_SEAT = 'POST_ORDER_SEAT',
  
  // Service's services
  ADD_SEAT_AND_SERVICES = 'ADD_SEAT_AND_SERVICES',
  ADD_SERVICE = 'ADD_SERVICE',
  ADD_SERVICE_COMBO = 'ADD_SERVICE_COMBO',
  DELETE_SERVICE = 'DELETE_SERVICE',
  DELETE_SERVICE_COMBO = 'DELETE_SERVICE_COMBO',

  // Services
  SERVICES = 'SERVICES',
  POST_ORDER_SERVICES = 'POST_ORDER_SERVICES',
  POST_ORDER_ADD_SERVICE = 'POST_ORDER_ADD_SERVICE',
  
  // Booking & Cart services
  ONE_SHOT_CART = 'ONE_SHOT_CART',
  RETRIEVE_CART = 'RETRIEVE_CART',
  ORDER_RETRIEVE = 'ORDER_RETRIEVE',
  ORDER_CONFIRMATION = 'ORDER_CONFIRMATION',
  CHECKOUT_INITIATE = 'CHECKOUT_INITIATE',
  
  // Passenger services
  PASSENGERS = 'PASSENGERS',
  
  // Search & Panel services
  SEARCH_PANEL = 'SEARCH_PANEL',
  APPEARANCE = "APPEARANCE",
  
  // Payment services
  PAYMENT_PROCESS = 'PAYMENT_PROCESS',
  PAYMENT_LINK_CREATE = 'PAYMENT_LINK_CREATE',
  PAYMENT_LINK_STATUS = 'PAYMENT_LINK_STATUS',
  PAYMENT_LINK_RESEND = 'PAYMENT_LINK_RESEND',
  
  // REST API endpoints
  TOKEN_API = 'TOKEN_API',
  CMS_HOME_LABELS = 'CMS_HOME_LABELS',
  CMS_PRIORITY_LABELS = 'CMS_PRIORITY_LABELS',
  CMS_COMBINED_LABELS = 'CMS_COMBINED_LABELS',
  CMS_BRAND_LOGO = 'CMS_BRAND_LOGO',
  
  // Admin & Config services
  RBAC = 'RBAC',
  APPCONFIG = 'APPCONFIG',

  // Salesforce CRM services
  SALESFORCE_RETRIEVE = 'SALESFORCE_RETRIEVE',

  //Manage order 
  // CANCEL_REFUND = 'CANCEL_REFUND',
  REFUND_ELIGIBILITIES = 'REFUND_ELIGIBILITIES',
  REFUND = 'REFUND',
  SALESFORCE_CUSTOMER_INFO = 'SALESFORCE_CUSTOMER_INFO',
  BOOKING_RECORDS = 'BOOKING_RECORDS',
  FARE_NOTE = 'FARE_NOTE',
  MANAGE_ORDER = 'MANAGE_ORDER'
}

/**
 * Endpoint URL mapping
 * Environment variables can override these defaults
 */
export const ENDPOINT_CONFIG: Record<ServiceEndpoint, string> = {
  [ServiceEndpoint.MANAGE_ORDER]: '/api/manage-order-retrieve',
  [ServiceEndpoint.GRAPHQL]: '/api/graphql', // Flight search endpoint
  [ServiceEndpoint.FLIGHT_SEARCH]: '/api/flight-search', // ⚠️ UNUSED endpoint
  [ServiceEndpoint.SEAT_MAP]: '/api/seat-map',
  [ServiceEndpoint.POST_SEAT_MAP]: '/api/post-seat-map',
  [ServiceEndpoint.ADD_SEAT]: '/api/add-seat',
  [ServiceEndpoint.POST_ORDER_SEAT]: '/api/post-order-seat',
  [ServiceEndpoint.ADD_SEAT_AND_SERVICES]: '/api/add-seat-and-services',
  [ServiceEndpoint.ADD_SERVICE]: '/api/add-services',
  [ServiceEndpoint.ADD_SERVICE_COMBO]: '/api/add-service-combo',
  [ServiceEndpoint.DELETE_SERVICE_COMBO]: '/api/delete-service-combo',
  [ServiceEndpoint.DELETE_SERVICE]: '/api/delete-services',
  [ServiceEndpoint.DELETE_SEAT]: '/api/deleteseat',
  [ServiceEndpoint.UPDATE_SEAT]: '/api/updateseat',
  [ServiceEndpoint.SERVICES]: '/api/services',
  [ServiceEndpoint.POST_ORDER_SERVICES]: '/api/post-order-services',
  [ServiceEndpoint.POST_ORDER_ADD_SERVICE]: '/api/post-order-add-service',
  [ServiceEndpoint.ONE_SHOT_CART]: '/api/one-shot-cart',
  [ServiceEndpoint.RETRIEVE_CART]: '/api/retrieve-cart',
  [ServiceEndpoint.ORDER_RETRIEVE]: '/api/order-retrieve',
  [ServiceEndpoint.ORDER_CONFIRMATION]: '/api/order-confirmation',
  [ServiceEndpoint.CHECKOUT_INITIATE]: '/api/checkout-initiate',
  [ServiceEndpoint.PASSENGERS]: '/api/passengers',
  [ServiceEndpoint.SEARCH_PANEL]: '/api/searchpanel',
  [ServiceEndpoint.APPEARANCE]:"/api/appearance",
  [ServiceEndpoint.PAYMENT_PROCESS]: '/api/payment-process',
  [ServiceEndpoint.PAYMENT_LINK_CREATE]: '/api/payment-link/create',
  [ServiceEndpoint.PAYMENT_LINK_STATUS]: '/api/payment-link/status',
  [ServiceEndpoint.PAYMENT_LINK_RESEND]: '/api/payment-link/resend',
  [ServiceEndpoint.TOKEN_API]: '/api/token',
  [ServiceEndpoint.CMS_HOME_LABELS]: '/api/cms/home-labels',
  [ServiceEndpoint.CMS_PRIORITY_LABELS]: '/api/cms/priority-labels', 
  [ServiceEndpoint.CMS_COMBINED_LABELS]: '/api/cms/combined-labels',
  [ServiceEndpoint.CMS_BRAND_LOGO]: '/api/cms/brand-logo',
  [ServiceEndpoint.RBAC]: '/api/rbac',
  [ServiceEndpoint.APPCONFIG]: '/api/appconfig',
  [ServiceEndpoint.SALESFORCE_RETRIEVE]: '/api/crm/salesforce/retrieve',
  // [ServiceEndpoint.CANCEL_REFUND]: '/api/cancelAndRefund',
  [ServiceEndpoint.REFUND_ELIGIBILITIES]: '/api/refund-eligibilities',
  [ServiceEndpoint.REFUND]: '/api/refund',
  [ServiceEndpoint.SALESFORCE_CUSTOMER_INFO]:'/api/crm/salesforce/customerInfo',
  [ServiceEndpoint.BOOKING_RECORDS]: '/api/crm/salesforce/bookingRecords',
  [ServiceEndpoint.FARE_NOTE]: '/api/farenote',
}

/**
 * Get endpoint URL by service type
 */
export function getEndpointUrl(endpoint: ServiceEndpoint): string {
  const url = ENDPOINT_CONFIG[endpoint]
  if (!url) {
    throw new Error(`Endpoint not configured for service: ${endpoint}`)
  }
  return url
}

/**
 * Endpoint categories for different authentication/caching strategies
 */
export const ENDPOINT_CATEGORIES = {
  // Public endpoints (no auth required)
  PUBLIC: [] as readonly ServiceEndpoint[],
  
  // Main GraphQL endpoints (standard auth + caching) - GRAPHQL is flight search
  GRAPHQL_MAIN: [ServiceEndpoint.GRAPHQL] as readonly ServiceEndpoint[], // Only GRAPHQL, FLIGHT_SEARCH is unused
  
  // Booking flow endpoints (auth required + no cache)
  BOOKING_FLOW: [
    ServiceEndpoint.ONE_SHOT_CART,
    ServiceEndpoint.RETRIEVE_CART,
    ServiceEndpoint.ORDER_RETRIEVE,
    ServiceEndpoint.ORDER_CONFIRMATION,
    ServiceEndpoint.CHECKOUT_INITIATE,
    ServiceEndpoint.PAYMENT_PROCESS,
    ServiceEndpoint.FLIGHT_SEARCH
  ] as readonly ServiceEndpoint[],
  
  // Real-time endpoints (auth required + fresh data)
  REALTIME: [
    ServiceEndpoint.SEAT_MAP,
    ServiceEndpoint.ADD_SEAT,
    ServiceEndpoint.DELETE_SEAT,
    ServiceEndpoint.UPDATE_SEAT,
    ServiceEndpoint.POST_ORDER_SEAT,
    ServiceEndpoint.PASSENGERS,
    ServiceEndpoint.SERVICES,
    ServiceEndpoint.MANAGE_ORDER
  ] as readonly ServiceEndpoint[],
  
  // Admin endpoints (auth + role-based)
  ADMIN: [ServiceEndpoint.RBAC, ServiceEndpoint.SEARCH_PANEL,ServiceEndpoint.APPCONFIG] as readonly ServiceEndpoint[],
  
  // REST API endpoints (different handling than GraphQL)
  REST_API: [
    ServiceEndpoint.TOKEN_API,
    ServiceEndpoint.CMS_HOME_LABELS,
    ServiceEndpoint.CMS_PRIORITY_LABELS,
    ServiceEndpoint.CMS_COMBINED_LABELS,
    ServiceEndpoint.CMS_BRAND_LOGO,
    ServiceEndpoint.SEARCH_PANEL,
    ServiceEndpoint.SALESFORCE_RETRIEVE,
    ServiceEndpoint.APPEARANCE
  ] as readonly ServiceEndpoint[],

  GRAPHQL_PROXY: [
    ServiceEndpoint.SALESFORCE_CUSTOMER_INFO,
    ServiceEndpoint.BOOKING_RECORDS
  ] as readonly ServiceEndpoint[]
}

/**
 * Endpoint type categorization for Apollo Client link selection
 */
export const ENDPOINT_TYPES = {
  GRAPHQL: [
    ...ENDPOINT_CATEGORIES.GRAPHQL_MAIN,
    ...ENDPOINT_CATEGORIES.BOOKING_FLOW,
    ...ENDPOINT_CATEGORIES.REALTIME,
    ...ENDPOINT_CATEGORIES.ADMIN,
    ...ENDPOINT_CATEGORIES.GRAPHQL_PROXY,
  ] as readonly ServiceEndpoint[],
  
  REST: [
    ...ENDPOINT_CATEGORIES.REST_API,
    ...ENDPOINT_CATEGORIES.PUBLIC
  ] as readonly ServiceEndpoint[]
} as const

/**
 * Check if endpoint requires authentication
 */
export function requiresAuthentication(endpoint: ServiceEndpoint): boolean {
  return !ENDPOINT_CATEGORIES.PUBLIC.includes(endpoint)
}

/**
 * Check if endpoint requires fresh data (no cache)
 */
export function requiresFreshData(endpoint: ServiceEndpoint): boolean {
  return [
    ...ENDPOINT_CATEGORIES.BOOKING_FLOW,
    ...ENDPOINT_CATEGORIES.REALTIME
  ].includes(endpoint)
}

/**
 * Check if endpoint is a REST API (vs GraphQL)
 */
export function isRestEndpoint(endpoint: ServiceEndpoint): boolean {
  return ENDPOINT_TYPES.REST.includes(endpoint)
}

/**
 * Check if endpoint is a GraphQL API (vs REST)
 */
export function isGraphQLEndpoint(endpoint: ServiceEndpoint): boolean {
  return ENDPOINT_TYPES.GRAPHQL.includes(endpoint)
}