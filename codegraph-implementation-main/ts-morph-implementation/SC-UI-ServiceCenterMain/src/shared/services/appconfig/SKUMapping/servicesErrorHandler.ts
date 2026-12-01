// servicesErrorHandler.ts - Error handling utilities for SKU management services
import { ApolloError } from '@apollo/client';

interface ServiceError {
  message: string;
  code?: string;
  statusCode?: number;
  originalError?: any;
}

interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  backoff?: boolean;
}

export class ServicesErrorHandler {
  /**
   * Handle GraphQL errors from Apollo Client
   */
  static handleGraphQLError(error: ApolloError): ServiceError {
    console.error('GraphQL Error Details:', {
      message: error.message,
      graphQLErrors: error.graphQLErrors,
      networkError: error.networkError,
      errorInfo: error.extraInfo
    });

    // Handle GraphQL validation errors
    if (error.graphQLErrors && error.graphQLErrors.length > 0) {
      const graphQLError = error.graphQLErrors[0];
      return {
        message: graphQLError.message || 'GraphQL validation error',
        code: graphQLError.extensions?.code || 'GRAPHQL_ERROR',
        statusCode: graphQLError.extensions?.statusCode || 400,
        originalError: error
      };
    }

    // Handle network errors
    if (error.networkError) {
      return {
        message: 'Network error: Unable to connect to server',
        code: 'NETWORK_ERROR',
        statusCode: 500,
        originalError: error.networkError
      };
    }

    // Default error
    return {
      message: error.message || 'Unknown error occurred',
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
      originalError: error
    };
  }

  /**
   * Handle general service errors
   */
  static handleServiceError(error: any, context?: string): ServiceError {
    console.error(`Service Error${context ? ` in ${context}` : ''}:`, error);

    if (error instanceof Error) {
      return {
        message: error.message,
        code: 'SERVICE_ERROR',
        originalError: error
      };
    }

    return {
      message: typeof error === 'string' ? error : 'Unknown service error',
      code: 'SERVICE_ERROR',
      originalError: error
    };
  }

  /**
   * Format error for user display
   */
  static formatUserError(error: ServiceError, operation?: string): string {
    const operationText = operation ? ` ${operation}` : '';
    
    // User-friendly messages for common error codes
    switch (error.code) {
      case 'GRAPHQL_VALIDATION_FAILED':
        return `Invalid data provided for${operationText}. Please check your inputs.`;
      case 'NETWORK_ERROR':
        return `Unable to connect to server. Please check your internet connection and try again.`;
      case 'UNAUTHORIZED':
        return 'You are not authorized to perform this action.';
      case 'NOT_FOUND':
        return `Requested resource not found for${operationText}.`;
      default:
        return error.message || `An error occurred during${operationText}.`;
    }
  }
}

/**
 * Retry a service operation with exponential backoff
 */
export async function retryServiceOperation<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const { maxAttempts = 3, delay = 1000, backoff = true } = options;
  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`Attempting operation (${attempt}/${maxAttempts})...`);
      return await operation();
    } catch (error) {
      lastError = error;
      console.warn(`Operation attempt ${attempt} failed:`, error);

      if (attempt < maxAttempts) {
        const waitTime = backoff ? delay * Math.pow(2, attempt - 1) : delay;
        console.log(`Retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError;
}

export default ServicesErrorHandler;