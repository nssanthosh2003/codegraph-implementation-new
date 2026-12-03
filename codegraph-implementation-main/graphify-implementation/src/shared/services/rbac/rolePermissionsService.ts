import { RBAC_QUERY } from "./queries";
import { addTraceIdToHeaders } from '../../../common/utils/traceUtils'

export class RolePermissionsService {
    private static readonly API_URL = '/api/rbac'
    private static airlinecode = process.env.NEXT_PUBLIC_AIRLINECODE ?? "AY";

    static async getRolePermissions(role: String){
        try {
            // Handle both client and server contexts
            const baseUrl = typeof window !== 'undefined' ? '' : (process.env.NEXTAUTH_URL || process.env.API_BASE_URL || '')
            const apiUrl = `${baseUrl}${this.API_URL}`
            
            const response = await fetch(apiUrl,{
                method: 'POST',
                headers: addTraceIdToHeaders({
                'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    query: RBAC_QUERY,
                    variables: {
                        role: role,
                        airlinecode: this.airlinecode
                    }
                })
            })
            
            if (!response.ok) {
                const errorText = await response.text()
                console.error('RolePermissions API error:', response.status, errorText)
                throw new Error(`RolePermissions request failed: ${response.status}`)
            }

            console.log('RolePermissions API response received')
            const result = await response.json()
            console.log(result.data)
            const permissions = result.data.getRolepermissions.response.map((item: any) => item.permission.permission);
            return permissions;

        }
        catch(error){
            console.error('RolePermissions API error:', error)
            // Re-throw the original error to preserve GraphQL error messages
            throw error
        }
    }
}
