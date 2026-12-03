import {
  ApolloClient, 
  InMemoryCache, 
  createHttpLink, 
  from,
  ApolloLink,
  FetchResult,
  Observable
} from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { getOrCreateTraceId } from '../utils/traceUtils'
import { getAuditSessionId } from '../utils/auditSession'
import {
  AMA_CLIENT_FACTS_HEADER,
  AMA_CLIENT_FACTS_HEADER_ALIAS,
  AMA_CLIENT_FACTS_HEADER_LEGACY_ALIAS,
  getAmaClientFactsToken,
  isManageOrderAmaEndpoint,
  readAmaClientFactsTokenFromHeaders,
  setAmaClientFactsToken,
} from './amaClientFactsToken'
import { 
  ServiceEndpoint, 
  getEndpointUrl, 
  requiresAuthentication, 
  requiresFreshData,
  ENDPOINT_CATEGORIES,
  isRestEndpoint,
  isGraphQLEndpoint
} from '../../shared/servicesUtils/config/endpoints'
import { createRestLink } from './rest-link'
import { createSupportLogLink } from './support-log-link'

/**
 * Multi-endpoint Apollo Client Manager
 * Provides a single client instance that can route to different endpoints
 */
class ApolloClientManager {
  private static instance: ApolloClientManager
  private clientsMap: Map<ServiceEndpoint, ApolloClient<any>> = new Map()
  private mainClient: ApolloClient<any> | null = null

  private constructor() {}

  public static getInstance(): ApolloClientManager {
    if (!ApolloClientManager.instance) {
      ApolloClientManager.instance = new ApolloClientManager()
    }
    return ApolloClientManager.instance
  }

  /**
   * Get Apollo Client for specific endpoint
   */
  getClient(endpoint: ServiceEndpoint): ApolloClient<any> {
    // Check if we already have a client for this endpoint
    if (this.clientsMap.has(endpoint)) {
      return this.clientsMap.get(endpoint)!
    }

    // Create new client for this endpoint
    const client = this.createEndpointClient(endpoint)
    this.clientsMap.set(endpoint, client)
    return client
  }

  /**
   * Get main GraphQL client (shared for multiple endpoints)
   */
  getMainClient(): ApolloClient<any> {
    if (!this.mainClient) {
      this.mainClient = this.createMainClient()
    }
    return this.mainClient
  }

  /**
   * Create client for specific endpoint (GraphQL or REST)
   */
  private createEndpointClient(endpoint: ServiceEndpoint): ApolloClient<any> {
    const uri = getEndpointUrl(endpoint)
    const needsAuth = requiresAuthentication(endpoint)
    const needsFreshData = requiresFreshData(endpoint)

    const endpointContextLink = setContext((_, context) => ({
      ...context,
      endpoint,
    }))

    // Create appropriate link based on endpoint type
    let terminalLink: ApolloLink
    
    if (isRestEndpoint(endpoint)) {
      // Use REST link for REST endpoints
      // Pass empty baseUri — paths are already absolute (/api/...)
      terminalLink = createRestLink('')
    } else {
      // Use HTTP link for GraphQL endpoints
      terminalLink = createHttpLink({ uri })
    }

    // Create auth link if needed
    const authLink = needsAuth ? this.createAuthLink() : null

    // Create trace link
    const traceLink = this.createTraceLink()

    const amaClientFactsLink = this.createAmaClientFactsRequestLink()

    const supportLogLink = createSupportLogLink()

    const amaClientFactsResponseLink = this.createAmaClientFactsResponseLink()

    // Combine links
    const links = [
      endpointContextLink,
      supportLogLink,
      amaClientFactsResponseLink,
      amaClientFactsLink,
      traceLink,
      ...(authLink ? [authLink] : []),
      terminalLink
    ]

    return new ApolloClient({
      link: from(links),
      cache: this.createCache(),
      defaultOptions: this.getDefaultOptions(endpoint, needsFreshData)
    })
  }

  /**
   * Create main client that can handle multiple endpoints via context (GraphQL and REST)
   */
  private createMainClient(): ApolloClient<any> {
    // Dynamic link that routes to different endpoints based on context
    const dynamicLink = new ApolloLink((operation, forward) => {
      const { endpoint } = operation.getContext()
      
      if (endpoint) {
        // Route to specific endpoint client (GraphQL or REST)
        const endpointClient = this.getClient(endpoint)
        return endpointClient.link.request(operation, forward)
      }
      
      // Default to main GraphQL endpoint (for flight search and general GraphQL ops)
      const mainUri = getEndpointUrl(ServiceEndpoint.GRAPHQL)
      operation.setContext({
        ...operation.getContext(),
        uri: mainUri
      })
      
      return forward ? forward(operation) : null
    })

    // Default HTTP link for GraphQL operations without explicit endpoint context
    const httpLink = createHttpLink({
      uri: getEndpointUrl(ServiceEndpoint.GRAPHQL)
    })

    return new ApolloClient({
      link: from([
        createSupportLogLink(),
        this.createAmaClientFactsResponseLink(),
        this.createAmaClientFactsRequestLink(),
        this.createTraceLink(),
        this.createAuthLink(),
        dynamicLink,
        httpLink
      ]),
      cache: this.createCache(),
      defaultOptions: this.getDefaultOptions(ServiceEndpoint.GRAPHQL, false)
    })
  }

  /**
   * Create authentication link
   */
  private createAuthLink() {
    return setContext(async (_, context) => {
      try {
        const traceId = context.traceId || getOrCreateTraceId()
        
        return {
          traceId,
          headers: {
            ...context.headers,
            'Content-Type': 'application/json',
            'x-trace-id': traceId,
            'x-session-id': getAuditSessionId(),
          }
        }
      } catch (error) {
        console.error('Failed to set auth context:', error)
        return { headers: context.headers }
      }
    })
  }

  /**
   * Create trace ID link (for non-auth requests)
   */
  private createTraceLink() {
    return setContext((_, context) => {
      const traceId = context.traceId || getOrCreateTraceId()
      
      return {
        traceId,
        headers: {
          ...context.headers,
          'x-trace-id': traceId,
          'x-session-id': getAuditSessionId(),
          'Content-Type': 'application/json'
        }
      }
    })
  }

  /**
   * Manage Order token lifecycle:
   * 1. read the latest browser-scoped token before each eligible request
   * 2. attach it only to Manage Order endpoints
   * 3. let the response link replace it when the backend returns a newer token
   */
  private createAmaClientFactsRequestLink() {
    return new ApolloLink((operation, forward) => {
      const { endpoint, headers = {} } = operation.getContext()

      if (isManageOrderAmaEndpoint(endpoint)) {
        const nextHeaders = new Headers(headers)
        const amaClientFactsToken = getAmaClientFactsToken()

        if (amaClientFactsToken) {
          nextHeaders.set(AMA_CLIENT_FACTS_HEADER, amaClientFactsToken)
          operation.setContext({ headers: Object.fromEntries(nextHeaders.entries()) })
        }
      }

      return forward(operation)
    })
  }

  /**
   * Capture the latest ama-client-facts token from every Manage Order response (success or error)
   * and store it so the request link sends it on the next call. Does not alter the response.
   */
  private createAmaClientFactsResponseLink() {
    return new ApolloLink((operation, forward) => {
      return new Observable<FetchResult>((observer) => {
        const captureToken = (headers?: Headers | null) => {
          if (!headers || typeof headers.get !== 'function') return
          if (!isManageOrderAmaEndpoint(operation.getContext().endpoint)) return

          const token = readAmaClientFactsTokenFromHeaders(headers)
          if (token) {
            setAmaClientFactsToken(token)
          }
        }

        const subscription = forward(operation).subscribe({
          next(response) {
            captureToken(operation.getContext().response?.headers)
            observer.next(response)
          },
          error(error) {
            captureToken(
              operation.getContext().response?.headers ??
                error?.networkError?.response?.headers ??
                error?.response?.headers
            )
            observer.error(error)
          },
          complete() {
            observer.complete()
          },
        })

        return () => subscription.unsubscribe()
      })
    })
  }

  /**
   * Create optimized cache configuration
   */
  private createCache() {
    return new InMemoryCache({
      typePolicies: {
        // ✅ FIX: Remove problematic Connection type policy that requires departureDate
        Query: {
          fields: {
            getServicesCatalogue: {
              merge: false // Don't merge service catalogue responses
            }
          }
        },
        // ✅ FIX: Service catalogue specific types - disable normalization completely
        Response: {
          keyFields: false // Disable caching for service catalogue responses
        },
        Passenger: {
          keyFields: false, // Disable caching for passengers (session-specific)
          fields: {
            segments: {
              merge: false // Prevent segments from being normalized separately
            },
            SKUs: {
              merge: false // Prevent SKUs from being normalized separately
            }
          }
        },
        Segment: {
          keyFields: false, // Disable caching for segments (booking-specific)
          fields: {
            SKUs: {
              merge: false // Prevent SKUs from being normalized separately
            }
          }
        },
        // ✅ FIX: Add SKU type policy to prevent normalization issues
        SKU: {
          keyFields: false, // Disable caching for SKUs (session/booking-specific)
          merge: false // Prevent SKU references from being created
        },
        Price: {
          keyFields: false // Disable caching for price data
        },
        // Booking-related entities
        Cart: {
          keyFields: ['checkoutId']
        },
        SeatMap: {
          keyFields: ['flightId', 'checkoutId']
        },
        // Admin entities (cacheable)
        Airport: {
          keyFields: ['code']
        },
        Carrier: {
          keyFields: ['code']
        }
      },
      // ✅ Add result caching configuration
      resultCaching: true,
      // ✅ Add possibleTypes for better fragment matching
      possibleTypes: {}
    })
  }

  /**
   * Get default options based on endpoint type
   */
  private getDefaultOptions(endpoint: ServiceEndpoint, needsFreshData: boolean) {
    const baseOptions = {
      watchQuery: {
        errorPolicy: 'all' as const
      },
      query: {
        errorPolicy: 'all' as const
      }
    }

    // Override fetch policy for real-time data
    if (needsFreshData) {
      return {
        ...baseOptions,
        watchQuery: {
          ...baseOptions.watchQuery,
          fetchPolicy: 'network-only' as const
        },
        query: {
          ...baseOptions.query,
          fetchPolicy: 'network-only' as const
        }
      }
    }

    return baseOptions
  }

  /**
   * Clear all caches (useful for logout/session reset)
   */
  clearAllCaches() {
    this.clientsMap.forEach(client => {
      client.cache.reset()
    })
    
    if (this.mainClient) {
      this.mainClient.cache.reset()
    }
  }

  /**
   * Reset all clients (useful for auth token changes)
   */
  resetClients() {
    this.clientsMap.clear()
    this.mainClient = null
  }
}

// Export singleton instance and convenience functions
const apolloManager = ApolloClientManager.getInstance()

/**
 * Get Apollo Client for specific service endpoint
 */
export function getApolloClient(endpoint: ServiceEndpoint): ApolloClient<any> {
  return apolloManager.getClient(endpoint)
}

/**
 * Get main GraphQL client (can route to multiple endpoints)
 */
export function getMainApolloClient(): ApolloClient<any> {
  return apolloManager.getMainClient()
}



/**
 * Utility functions for common operations
 */
export const ApolloUtils = {
  clearCaches: () => apolloManager.clearAllCaches(),
  resetClients: () => apolloManager.resetClients(),
  
  // Get client for common GraphQL service types
  getFlightClient: () => apolloManager.getClient(ServiceEndpoint.GRAPHQL), // Flight search uses GRAPHQL endpoint
  getBookingClient: () => apolloManager.getClient(ServiceEndpoint.ONE_SHOT_CART),
  getSeatMapClient: () => apolloManager.getClient(ServiceEndpoint.SEAT_MAP),
  getPassengerClient: () => apolloManager.getClient(ServiceEndpoint.PASSENGERS),
  
  // Get client for REST service types
  getTokenClient: () => apolloManager.getClient(ServiceEndpoint.TOKEN_API),
  getLabelsClient: () => apolloManager.getClient(ServiceEndpoint.CMS_HOME_LABELS),
  getCmsClient: (labelType: 'HOME' | 'PRIORITY' | 'COMBINED' | 'BRAND_LOGO') => {
    switch (labelType) {
      case 'HOME':
        return apolloManager.getClient(ServiceEndpoint.CMS_HOME_LABELS)
      case 'PRIORITY':
        return apolloManager.getClient(ServiceEndpoint.CMS_PRIORITY_LABELS)
      case 'COMBINED':
        return apolloManager.getClient(ServiceEndpoint.CMS_COMBINED_LABELS)
      case 'BRAND_LOGO':
        return apolloManager.getClient(ServiceEndpoint.CMS_BRAND_LOGO)
      default:
        return apolloManager.getClient(ServiceEndpoint.CMS_HOME_LABELS)
    }
  }
}