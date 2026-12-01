import { getApolloClient } from "@/common/lib/apollo-client-manager"
import { ServiceEndpoint } from "@/shared/servicesUtils/config/endpoints"
import { DELETE_SERVICES } from "./queries"
import { DeleteSeatServicesInput, DeleteSeatServicesResponse } from "./api.models"

export class ServicesDelete {
    private static readonly API_URL = '/api/add-seat-and-services' // Same endpoint, different GraphQL operation

    static async deleteServices(input: DeleteSeatServicesInput): Promise<DeleteSeatServicesResponse> {
        try {
            // 🔍 CONSOLE LOG: Show exact request being sent
            console.log('🚀 === DELETE SERVICES API REQUEST ===');
            console.log('📤 Request Input:', JSON.stringify(input, null, 2));
            console.log('📋 Expected Format:');
            console.log('   {');
            console.log('     "checkoutId": "c6ae563907a84811",');
            console.log('     "serviceIds": ["41","80"]');
            console.log('   }');
            console.log('🔍 === ACTUAL REQUEST BEING SENT ===');
            
            const apolloClient = getApolloClient(ServiceEndpoint.ADD_SEAT_AND_SERVICES)

            const result = await apolloClient.mutate({
                mutation: DELETE_SERVICES,
                variables: {
                    input: input
                },
                context: {
                    headers: {
                        'X-Operation-Type': 'DELETE_SERVICES' // Additional identifier in headers
                    }
                },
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
            if (!result.data?.deleteSeatServices) {
                console.error('❌ No data returned from deleteSeatServices mutation');
                throw new Error('No data returned from API')
            }

            const response = result.data.deleteSeatServices as DeleteSeatServicesResponse;

            return response;

        } catch (error) {
            // Re-throw the error to be handled by the calling code
            throw error;
        }
    }
}