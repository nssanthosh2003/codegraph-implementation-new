export const RBAC_QUERY = `
    query RBACQuery($role: String!, $airlinecode: String!){
    getRolepermissions(input:{role:$role, airlinecode: $airlinecode}){
        response{
            role{
                role
            }
            permission{
                permission
            }
        }
    }
}`
;