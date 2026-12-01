import { FlightSearchInfo, FlightSearchParams, FlightSearchResult, FlightSearchResponse, GraphQLResponse, OfferRequest } from './types'
import { FLIGHT_SEARCH_QUERY } from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { mapFlightSearchResponseToConnections } from '../../../modules/prime-booking/components/flights/utils/flightSearchResponseMapper'

import { ApolloError } from '@apollo/client'
import { ApiRawResponse } from '@/common/store/globalStore'

export class FlightSearchService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.FLIGHT_SEARCH

  static async searchFlights(params: FlightSearchParams): Promise<FlightSearchResult> {
    const service = new FlightSearchService()
    return service.executeSearch(params)
  }

  private async executeSearch(params: FlightSearchParams): Promise<FlightSearchResult> {
    try {
      const offerRequest = this.buildOfferRequest(params)
      const variables = { offerRequest }
      const result = await this.query(FLIGHT_SEARCH_QUERY, variables, {
         fetchPolicy: 'network-only' // Always fetch fresh flight data
        })

      const apiResponse = result.getOffers.response
      const info = (result.getOffers.info || []).filter(
        (item): item is FlightSearchInfo => Boolean(item?.message),
      )
       // Convert API response to flight domain format
      const connections = mapFlightSearchResponseToConnections(apiResponse, params)
      return {
        connections,
        dataLists: apiResponse.dataLists,
        info,
      }
    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const headers: Record<string, string> = {};
        if (networkError?.response?.headers) {
          const responseHeaders = networkError.response.headers;
          ['ama-request-id', 'ama-request-date', 'x-trace-id'].forEach(key => {
            const value = responseHeaders.get?.(key) || responseHeaders[key];
            if (value) headers[key] = value;
          });
        }
        const serverMessage =
          networkError?.result?.errors?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        const errWithHeaders = new Error(serverMessage) as Error & { headers?: Record<string, string>; rawResponse?: ApiRawResponse };
        if (Object.keys(headers).length > 0) errWithHeaders.headers = headers;
        if (networkError?.result) errWithHeaders.rawResponse = networkError.result as ApiRawResponse;
        throw errWithHeaders;
      }
      throw error
    }
  }

  private buildOfferRequest(params: FlightSearchParams) {
    const departureDate = params.departureDateTime.includes('/') 
      ? params.departureDateTime.split('/').reverse().join('-') 
      : params.departureDateTime.split('T')[0] // Remove timestamp if present
    const returnDate = params.tripType === 'RT' && params.returnDateTime
      ? (params.returnDateTime.includes('/') 
          ? params.returnDateTime.split('/').reverse().join('-')
          : params.returnDateTime.split('T')[0]) // Remove timestamp if present
      : undefined
    // Multi-purpose second-bound support:
    // - Use explicit second-bound airports when provided (open-jaw/multi flows)
    // - Otherwise default to reverse of Flight 1 for standard round-trip
    const normalizedSecondBoundOrigin = params.secondBoundOrigin?.trim()
    const normalizedSecondBoundDestination = params.secondBoundDestination?.trim()
    const secondBoundDeparture = normalizedSecondBoundOrigin || params.destination
    const secondBoundArrival = normalizedSecondBoundDestination || params.origin



    const passengers = params.passengers || Array.from({ length: params.passengerCount || 1 }, () => ({
      passengerTypeCode: params.passengerTypeCode || 'ADT',
      frequentFlyer: "null",
      discountCode: "null"
    }))

    const baseRequest = {
      tripType: params.tripType,
      passengers,
      fareTypes: params.fareTypes,
      ...(params.promoCode && { promoCode: params.promoCode })
    }

    if (params.tripType === 'OW') {
      // One-way trip
      const request = {
        ...baseRequest,
        trips: [{
          departureLocationCode: params.origin,
          arrivalLocationCode: params.destination,
          departureDateTime: departureDate,
          isRequestedBound: true
        }]
      };
      return request;
    } else {
      // Round trip
      if (params.selectedFlightProductId) {
        // Phase 2: After selecting outbound flight, request return flights
        const request = {
          ...baseRequest,
          trips: [{
            departureLocationCode: params.origin,           // ✅ Outbound: origin location
            arrivalLocationCode: params.destination,        // ✅ Outbound: destination location  
            departureDateTime: departureDate,               // ✅ Outbound: departure date
            isRequestedBound: false
          }, {
            departureLocationCode: secondBoundDeparture,
            arrivalLocationCode: secondBoundArrival,
            departureDateTime: returnDate,                  // ✅ Return: return date for departure
            isRequestedBound: true
          }],
          selectedFlightProductId: params.selectedFlightProductId
        };
        return request;
      } else {
        // Phase 1: Initial round trip search - request outbound flights
        const request = {
          ...baseRequest,
          trips: [{
            departureLocationCode: params.origin,           // ✅ Outbound: origin location
            arrivalLocationCode: params.destination,        // ✅ Outbound: destination location
            departureDateTime: departureDate,               // ✅ Outbound: departure date
            isRequestedBound: true
          }, {
            departureLocationCode: secondBoundDeparture,
            arrivalLocationCode: secondBoundArrival,
            departureDateTime: returnDate,                  // ✅ Return: return date for departure
            isRequestedBound: false
          }]
        };
        return request;
      }
    }
  }

  static async searchReturnFlights(
    originalParams: FlightSearchParams, 
    selectedFlightProductId: string
  ): Promise<FlightSearchResult> {

    const returnSearchParams: FlightSearchParams = {
      ...originalParams,
      selectedFlightProductId
    }
    // This calls searchFlights which handles token authentication identically
    return this.searchFlights(returnSearchParams)
  }
}
