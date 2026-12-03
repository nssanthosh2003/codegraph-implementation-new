/**
 * Custom REST Link for Apollo Client
 * Provides unified interface for REST calls through Apollo Client
 * Alternative to @apollo/client/link/rest
 */

import { ApolloLink, Operation, NextLink, Observable, FetchResult } from '@apollo/client'
import { getOrCreateTraceId } from '../utils/traceUtils'
import { getAuditSessionId } from '../utils/auditSession'

export interface RestDirectiveConfig {
  type: string
  path: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  bodyKey?: string
  responseKey?: string
}

/**
 * Custom REST Link that integrates with Apollo Client
 * Handles REST API calls using the same patterns as GraphQL
 */
export class RestLink extends ApolloLink {
  private baseUri: string

  constructor(baseUri: string = '') {
    super()
    this.baseUri = baseUri
  }

  public request(operation: Operation, forward?: NextLink): Observable<FetchResult> | null {
    const { query, variables = {}, getContext } = operation
    const context = getContext()

    // Check if this is a REST operation (has @rest directive)
    const isRestOperation = this.hasRestDirective(query)
    
    if (!isRestOperation) {
      // Pass GraphQL operations to the next link
      return forward ? forward(operation) : null
    }

    // Handle REST operation
    return new Observable(observer => {
      this.executeRestRequest(operation, variables, context)
        .then(result => {
          observer.next(result)
          observer.complete()
        })
        .catch(error => {
          observer.error(error)
        })
    })
  }

  private hasRestDirective(query: any): boolean {
    // Simple check - in a real implementation, you'd parse the query AST
    // For now, we'll use a convention: operations with "rest" in the name
    const queryString = query?.loc?.source?.body || query?.toString() || ''
    return queryString.includes('@rest') || queryString.includes('rest:')
  }

  private async executeRestRequest(
    operation: Operation, 
    variables: any, 
    context: any
  ): Promise<FetchResult> {
    try {
      // Extract REST configuration from operation name or variables
      const restConfig = this.extractRestConfig(operation, variables)
      
      // Build URL
      const url = this.buildUrl(restConfig, variables)
      
      // Build headers (merge context.headers so upstream links can inject values)
      const headers = await this.buildHeaders(context, restConfig)
      
      // Execute fetch request
      const response = await fetch(url, {
        method: restConfig.method || 'GET',
        headers,
        body: this.buildBody(restConfig, variables)
      })

      // Store response in operation context for downstream links (including error responses)
      operation.setContext((ctx: any) => ({
        ...ctx,
        response: {
          ...ctx.response,
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        },
      }))

      if (!response.ok) {
        throw new Error(`Response not successful: Received status code ${response.status}`)
      }

      // Handle empty response bodies (e.g., 204 No Content)
      const contentLength = response.headers.get('content-length')
      if (contentLength === '0' || response.status === 204 || response.status === 304) {
        return {
          data: this.transformResponse(null, restConfig)
        }
      }

      const data = await response.json()
      
      // Transform response to Apollo format
      return {
        data: this.transformResponse(data, restConfig)
      }

    } catch (error) {
      // Preserve error context without double-wrapping
      if (error instanceof Error) {
        throw error
      }
      throw new Error(`REST Link error: ${String(error)}`)
    }
  }

  private extractRestConfig(operation: Operation, variables: any): RestDirectiveConfig {
    const operationName = operation.operationName
    
    // Extract configuration from variables or operation name
    if (variables.restConfig) {
      return variables.restConfig
    }

    // Default configuration based on operation name pattern
    if (operationName?.includes('Token')) {
      return {
        type: 'token',
        path: '/api/token',
        method: 'POST',
        responseKey: 'authToken'
      }
    }

    if (operationName?.includes('Labels')) {
      return {
        type: 'cms',
        path: '/api/cms/home-labels/{locale}',
        method: 'GET',
        responseKey: 'data'
      }
    }

    // Default configuration
    return {
      type: 'default',
      path: variables.path || '/api/unknown',
      method: (variables.method || 'GET') as any
    }
  }

  private buildUrl(config: RestDirectiveConfig, variables: any): string {
    let url = this.baseUri + config.path
    
    // Replace path parameters
    Object.keys(variables).forEach(key => {
      url = url.replace(`{${key}}`, encodeURIComponent(variables[key]))
    })

    // Add query parameters for GET requests
    // Only include primitive values — skip config/object variables (e.g. restConfig)
    if (config.method === 'GET' || !config.method) {
      const searchParams = new URLSearchParams()
      Object.keys(variables).forEach(key => {
        const value = variables[key]
        if (
          !config.path.includes(`{${key}}`) &&
          value !== null &&
          value !== undefined &&
          typeof value !== 'object'
        ) {
          searchParams.append(key, String(value))
        }
      })
      
      if (searchParams.toString()) {
        url += '?' + searchParams.toString()
      }
    }

    return url
  }

  private async buildHeaders(context: any, config: RestDirectiveConfig): Promise<HeadersInit> {
    // Start with any headers already set on the operation context (from
    // setContext links like the AMA token or auth/trace links).
    const merged = new Headers(context?.headers || {})

    // Ensure trace id exists
    if (!merged.get('x-trace-id') && !merged.get('X-Trace-ID')) {
      merged.set('x-trace-id', getOrCreateTraceId())
    }

    if (!merged.get('x-session-id')) {
      merged.set('x-session-id', getAuditSessionId())
    }

    // Ensure content type
    if (!merged.get('content-type') && !merged.get('Content-Type')) {
      merged.set('content-type', 'application/json')
    }

    // Add authentication if required (left commented as before)
    // if (config.type !== 'token' && !context.skipAuth) {
    //   try {
    //     // const token = await TokenService.getAuthToken()
    //     if (token) {
    //       merged.set('Authorization', token)
    //     }
    //   } catch (error) {
    //     console.warn('Failed to get auth token for REST request:', error)
    //   }
    // }

    return merged
  }

  private buildBody(config: RestDirectiveConfig, variables: any): string | undefined {
    if (config.method === 'GET') {
      return undefined
    }

    if (config.bodyKey) {
      return JSON.stringify(variables[config.bodyKey])
    }

    // Filter out path parameters from body
    const bodyData = { ...variables }
    if (config.path) {
      const pathParams = config.path.match(/\{(\w+)\}/g)?.map(p => p.slice(1, -1)) || []
      pathParams.forEach(param => {
        delete bodyData[param]
      })
    }

    return JSON.stringify(bodyData)
  }

  private transformResponse(data: any, config: RestDirectiveConfig): any {
    if (config.responseKey) {
      return {
        [config.type]: data[config.responseKey] || data
      }
    }

    return {
      [config.type]: data
    }
  }
}

/**
 * Factory function to create REST link with base URI
 */
export function createRestLink(baseUri: string = ''): RestLink {
  return new RestLink(baseUri)
}