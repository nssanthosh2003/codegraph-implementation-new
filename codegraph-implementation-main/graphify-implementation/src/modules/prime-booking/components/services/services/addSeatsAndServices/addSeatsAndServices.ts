import { getApolloClient } from "@/common/lib/apollo-client-manager"
import { ServiceEndpoint } from "@/shared/servicesUtils/config/endpoints"
import { ADD_SEATS_AND_SERVICES } from "./queries"
import { SeatServicesInput, SeatServicesResponse } from "./api.models"

export class AddSeatsAndServices {
    private static readonly API_URL = '/api/add-seat-and-services'

    static async addSeatsandServices(input: SeatServicesInput): Promise<SeatServicesResponse> {
        try {
            // 🚀 === API CALL TRACKING LOG ===
            console.log('🚀 === ADD SEATS AND SERVICES API CALL INITIATED ===');
            console.log('📋 Request Input:', JSON.stringify(input, null, 2));
            console.log('🔗 API URL:', this.API_URL);
            console.log('⏰ Call Time:', new Date().toISOString());
            console.log('🚀 === API CALL START ===');

            const apolloClient = getApolloClient(ServiceEndpoint.ADD_SEAT_AND_SERVICES)

            const result = await apolloClient.mutate({
                mutation: ADD_SEATS_AND_SERVICES,
                variables: {
                    input: input
                },
                operationName: 'addservices', // SSR API name for add operation
                errorPolicy: 'all', // Return both data and errors
                fetchPolicy: 'no-cache' // Don't cache mutations
            })

            // Handle GraphQL errors
            if (result.errors && result.errors.length > 0) {
                console.error('❌ GraphQL errors:', result.errors);
                const errorMessages = result.errors.map(e => e.message).join(', ')
                throw new Error(`GraphQL error: ${errorMessages}`)
            }

            // Check if we have data
            if (!result.data?.addSeatServices) {
                console.error('❌ No data returned from API')
                throw new Error('No data returned from API')
            }

            // 🎉 === API CALL SUCCESS LOG ===
            console.log('🎉 === ADD SEATS AND SERVICES API CALL SUCCESS ===');
            console.log('📊 Response Data:', JSON.stringify(result.data, null, 2));
            console.log('⏰ Success Time:', new Date().toISOString());
            console.log('🎉 === API CALL END ===');

            return result.data?.addSeatServices || null
        } catch (error) {
            // ❌ === API CALL ERROR LOG ===
            console.error('❌ === ADD SEATS AND SERVICES API CALL ERROR ===');
            console.error('💥 Error Details:', error);
            console.error('📋 Failed Request Input:', JSON.stringify(input, null, 2));
            console.error('⏰ Error Time:', new Date().toISOString());
            console.error('❌ === API CALL ERROR END ===');
            
            // Handle specific error types
            if (error instanceof Error) {
                if (error.message.includes('timeout') || error.message.includes('504')) {
                    throw new Error('Request timed out. The server may be experiencing heavy load. Please try again in a moment.')
                }
                
                if (error.message.includes('503') || error.message.includes('connect')) {
                    throw new Error('Unable to connect to the service. Please check your internet connection and try again.')
                }
                
                if (error.message.includes('401') || error.message.includes('Authentication')) {
                    throw new Error('Authentication failed. Please log in again.')
                }
                
                if (error.message.includes('GraphQL error')) {
                    // Re-throw GraphQL errors as-is since they contain specific API error messages
                    throw error
                }
            }
            
            console.error('AddSeatsAndServices API error:', error)
            // Re-throw the original error to preserve GraphQL error messages
            throw error
        }
    }
}