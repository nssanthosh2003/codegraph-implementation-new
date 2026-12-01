import { ApolloClient, DocumentNode, OperationVariables } from '@apollo/client'
import { getApolloClient } from '../../../common/lib/apollo-client-manager'
import { ServiceEndpoint } from '../config/endpoints'
import { getOrCreateTraceId } from '../../../common/utils/traceUtils'

/**
 * Base service class for all GraphQL services
 * Provides standardized patterns for API calls, error handling, and caching
 */
export abstract class BaseGraphQLService {
  private _client: ApolloClient<any> | null = null
  protected abstract endpoint: ServiceEndpoint

  constructor() {
    // Don't initialize client here - endpoint is undefined during parent constructor
  }

  /**
   * Get Apollo client for this service's endpoint (lazy-loaded)
   */
  protected get client(): ApolloClient<any> {
    if (!this._client) {
      this._client = this.createClient()
    }
    return this._client
  }

  /**
   * Create Apollo client for this service's endpoint
   */
  protected createClient(): ApolloClient<any> {
    if (!this.endpoint) {
      throw new Error(`Endpoint not defined for ${this.constructor.name}. Make sure to set 'protected endpoint = ServiceEndpoint.YOUR_ENDPOINT' in your service class.`)
    }
    return getApolloClient(this.endpoint)
  }

  /**
   * Execute a GraphQL query
   */
  protected async query<T = any, TVariables extends OperationVariables = OperationVariables>(
    query: DocumentNode,
    variables?: TVariables,
    options?: {
      fetchPolicy?: 'cache-first' | 'cache-only' | 'network-only' | 'no-cache' | 'standby'
      errorPolicy?: 'none' | 'ignore' | 'all'
    }
  ): Promise<T> {
    const requestTraceId = getOrCreateTraceId()

    try {
      const result = await this.client.query({
        query,
        variables,
        ...options,
        context: { traceId: requestTraceId }
      })

      if (result.errors) {
        throw new Error(`GraphQL error: ${result.errors[0].message}`)
      }
      return result.data
    } catch (error) {
      this.handleError(error, 'query')
      throw error
    }
  }

  /**
   * Execute a GraphQL mutation
   */
  protected async mutate<T = any, TVariables extends OperationVariables = OperationVariables>(
    mutation: DocumentNode,
    variables?: TVariables,
    options?: {
      errorPolicy?: 'none' | 'ignore' | 'all'
      optimisticResponse?: any
      update?: any
    }
  ): Promise<T> {
    const requestTraceId = getOrCreateTraceId()

    try {
      const result = await this.client.mutate({
        mutation,
        variables,
        ...options,
        context: { traceId: requestTraceId }
      })

      if (result.errors) {
        throw new Error(`GraphQL error: ${result.errors[0].message}`)
      }
      return result.data
    } catch (error) {
      this.handleError(error, 'mutation')
      throw error
    }
  }

  /**
   * Standardized error handling
   */
  protected handleError(error: any, operation: string): void {
    const serviceName = this.constructor.name
    console.error(`${serviceName} ${operation} error:`, error)

    if (error.networkError) {
      console.error(`Network error in ${serviceName}:`, error.networkError)
    }
    if (error.graphQLErrors?.length > 0) {
      console.error(`GraphQL errors in ${serviceName}:`, error.graphQLErrors)
    }
  }
  /**
   * Get service endpoint for debugging
   */
  getEndpoint(): ServiceEndpoint {
    return this.endpoint
  }

  /**
   * Clear cache for this service
   */
  clearCache(): void {
    if (this._client) {
      this._client.cache.reset()
    }
  }

  /**
   * Reset client (useful for auth token changes)
   */
  resetClient(): void {
    this._client = null
  }
}

/**
 * Enhanced base service with common business logic patterns
 */
export abstract class BaseBusinessService extends BaseGraphQLService {
  /**
   * Execute operation with automatic retry logic
   */
  protected async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: any
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation()
      } catch (error) {
        lastError = error
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delayMs))
          delayMs *= 2 // Exponential backoff
        }
      }
    }
    
    throw lastError
  }

  /**
   * Execute operation with loading state management
   */
  protected async executeWithLoading<T>(
    operation: () => Promise<T>,
    setLoading?: (loading: boolean) => void
  ): Promise<T> {
    try {
      setLoading?.(true)
      return await operation()
    } finally {
      setLoading?.(false)
    }
  }

  /**
   * Validate request before execution
   */
  protected abstract validateRequest(request: any): void

  /**
   * Transform response after execution
   */
  protected transformResponse<T>(response: any): T {
    return response // Default: no transformation
  }
}

/**
 * Service factory utilities
 */
export class ServiceFactory {
  private static serviceInstances: Map<string, BaseGraphQLService> = new Map()

  /**
   * Get singleton service instance
   */
  static getService<T extends BaseGraphQLService>(
    ServiceClass: new() => T
  ): T {
    const serviceName = ServiceClass.name
    
    if (!this.serviceInstances.has(serviceName)) {
      this.serviceInstances.set(serviceName, new ServiceClass())
    }
    
    return this.serviceInstances.get(serviceName) as T
  }

  /**
   * Clear all service instances (useful for testing)
   */
  static clearInstances(): void {
    this.serviceInstances.clear()
  }
}

/**
 * Common service result types
 */
export type ServiceResult<T> = {
  success: true
  data: T
} | {
  success: false
  error: string
  details?: any
}

/**
 * Service response wrapper
 */
export function createServiceResponse<T>(data: T): ServiceResult<T> {
  return { success: true, data }
}

export function createServiceError(error: string, details?: any): ServiceResult<never> {
  return { success: false, error, details }
}

/**
 * Utility function to handle service responses
 */
export async function executeService<T>(
  operation: () => Promise<T>
): Promise<ServiceResult<T>> {
  try {
    const data = await operation()
    return createServiceResponse(data)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return createServiceError(errorMessage, error)
  }
}