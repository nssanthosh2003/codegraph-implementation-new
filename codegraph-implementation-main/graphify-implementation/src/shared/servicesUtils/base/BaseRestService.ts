/**
 * Base Service for REST API calls using Apollo Client
 * Provides standardized patterns for REST operations through Apollo Link REST
 */

import { ApolloClient, gql, DocumentNode } from '@apollo/client'
import { getApolloClient } from '../../../common/lib/apollo-client-manager'
import { addTraceIdToHeaders } from '../../../common/utils/traceUtils'
import { ServiceEndpoint, getEndpointUrl } from '../config/endpoints'

export interface RestRequestConfig {
  path?: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  skipAuth?: boolean
  timeout?: number
}

export interface RestResponse<T = any> {
  data: T
  status: number
  statusText: string
  headers: Record<string, string>
}

/**
 * Abstract base class for REST services using Apollo Client
 * Provides unified interface for REST API calls with the same patterns as GraphQL services
 */
export abstract class BaseRestService {
  protected abstract readonly endpoint: ServiceEndpoint
  private _client: ApolloClient<any> | null = null

  /**
   * Get Apollo Client configured for this service's endpoint
   * Lazy-loaded for performance
   */
  protected get client(): ApolloClient<any> {
    if (!this._client) {
      this._client = getApolloClient(this.endpoint)
    }
    return this._client
  }

  /**
   * Execute GET request using Apollo Client REST link
   */
  protected async get<TData = any>(
    operationName: string,
    variables: Record<string, any> = {},
    config: RestRequestConfig = {}
  ): Promise<TData> {
    const query = this.createRestQuery(operationName, 'GET', config)

    try {
      const result = await this.client.query<{ [key: string]: TData }>({
        query,
        variables: {
          ...variables,
          ...this.buildRestConfig('GET', config)
        },
        context: {
          endpoint: this.endpoint,
          skipAuth: config.skipAuth
        },
        fetchPolicy: 'network-only' // REST calls should always be fresh
      })

      return this.extractResponseData(result.data, operationName)
    } catch (error) {
      throw this.handleRestError(error, 'GET', operationName)
    }
  }


  /**
  * Execute GET request using native fetch (supports browser HTTP caching)
  */
  protected async fetchGet<TData = any>(
    config: RestRequestConfig = {}
  ): Promise<TData> {
    const url = config.path || getEndpointUrl(this.endpoint)

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          ...addTraceIdToHeaders({ 'Accept': 'application/json' }),
          ...config.headers
        }
      })

      if (!response.ok) {
        throw new Error(`GET ${url} failed with status ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      throw this.handleRestError(error, 'GET', url)
    }
  }

  /**
   * Execute POST request using Apollo Client REST link
   */
  protected async post<TData = any, TVariables = any>(
    operationName: string,
    variables: TVariables,
    config: RestRequestConfig = {}
  ): Promise<TData> {
    const mutation = this.createRestMutation(operationName, 'POST', config)

    try {
      const result = await this.client.mutate<{ [key: string]: TData }>({
        mutation,
        variables: {
          ...variables,
          ...this.buildRestConfig('POST', config)
        },
        context: {
          endpoint: this.endpoint,
          skipAuth: config.skipAuth
        }
      })

      return this.extractResponseData(result.data, operationName)
    } catch (error) {
      throw this.handleRestError(error, 'POST', operationName)
    }
  }

  /**
   * Execute PUT request using Apollo Client REST link
   */
  protected async put<TData = any, TVariables = any>(
    operationName: string,
    variables: TVariables,
    config: RestRequestConfig = {}
  ): Promise<TData> {
    const mutation = this.createRestMutation(operationName, 'PUT', config)

    try {
      const result = await this.client.mutate<{ [key: string]: TData }>({
        mutation,
        variables: {
          ...variables,
          ...this.buildRestConfig('PUT', config)
        },
        context: {
          endpoint: this.endpoint,
          skipAuth: config.skipAuth
        }
      })

      return this.extractResponseData(result.data, operationName)
    } catch (error) {
      throw this.handleRestError(error, 'PUT', operationName)
    }
  }

  /**
   * Execute DELETE request using Apollo Client REST link
   */
  protected async delete<TData = any>(
    operationName: string,
    variables: Record<string, any> = {},
    config: RestRequestConfig = {}
  ): Promise<TData> {
    const mutation = this.createRestMutation(operationName, 'DELETE', config)

    try {
      const result = await this.client.mutate<{ [key: string]: TData }>({
        mutation,
        variables: {
          ...variables,
          ...this.buildRestConfig('DELETE', config)
        },
        context: {
          endpoint: this.endpoint,
          skipAuth: config.skipAuth
        }
      })

      return this.extractResponseData(result.data, operationName)
    } catch (error) {
      throw this.handleRestError(error, 'DELETE', operationName)
    }
  }

  /**
   * Create GraphQL query document for REST operation
   */
  private createRestQuery(operationName: string, method: string, config: RestRequestConfig): DocumentNode {
    const path = config.path || this.getDefaultPath()
    return gql`
      query ${operationName} {
        rest: ${operationName} @rest(
          type: "${operationName}Response"
          path: "${path}"
          method: "${method}"
        ) {
          # Response will be handled by REST link
          __typename
        }
      }
    `
  }

  /**
   * Create GraphQL mutation document for REST operation
   */
  private createRestMutation(operationName: string, method: string, config: RestRequestConfig): DocumentNode {
    const path = config.path || this.getDefaultPath()
    return gql`
      mutation ${operationName}($input: ${operationName}Input) {
        rest: ${operationName}(input: $input) @rest(
          type: "${operationName}Response"
          path: "${path}"
          method: "${method}"
          bodyKey: "input"
        ) {
          # Response will be handled by REST link
          __typename
        }
      }
    `
  }

  /**
   * Build REST configuration for the operation
   */
  private buildRestConfig(method: string, config: RestRequestConfig): Record<string, any> {
    return {
      restConfig: {
        type: this.endpoint.toLowerCase().replace(/_/g, '-'),
        path: config.path || this.getDefaultPath(),
        method,
        responseKey: 'data',
        ...config
      }
    }
  }

  /**
   * Get default path for this service's endpoint
   * Override in subclasses for specific paths
   */
  protected getDefaultPath(): string {
    return '/api/' + this.endpoint.toLowerCase().replace(/_/g, '-')
  }

  /**
   * Extract response data from Apollo result
   */
  private extractResponseData<T>(data: { [key: string]: T } | null | undefined, operationName: string): T {
    if (!data) {
      throw new Error(`No data returned from ${operationName}`)
    }

    // Try to get data from different possible keys
    const keys = Object.keys(data)
    const responseKey = keys.find(key => key === 'rest' || key === operationName) || keys[0]

    if (!responseKey || data[responseKey] === undefined) {
      throw new Error(`Invalid response structure from ${operationName}`)
    }

    return data[responseKey]
  }

  /**
   * Handle and transform REST errors
   */
  private handleRestError(error: any, method: string, operationName: string): Error {
    const errorMessage = error?.message || 'Unknown REST error'
    const fullMessage = `${method} ${operationName} failed: ${errorMessage}`

    return new Error(fullMessage)
  }

  /**
   * Reset the client connection (useful for auth changes)
   */
  protected resetClient(): void {
    this._client = null
  }

  /**
   * Get service health/status
   */
  async getServiceHealth(): Promise<{ status: 'healthy' | 'unhealthy'; endpoint: string }> {
    try {
      // Simple health check - attempt a minimal request
      await this.get('health', {}, {
        path: '/health',
        skipAuth: true,
        timeout: 5000
      })

      return {
        status: 'healthy',
        endpoint: this.endpoint
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        endpoint: this.endpoint
      }
    }
  }
}