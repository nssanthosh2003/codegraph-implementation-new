import { gql } from "@apollo/client";

export const GET_ROLES = gql`
  query GetRoles($airlinecode: String!) {
    getRoles(airlinecode: $airlinecode) {
      warnings {
        message
        code
      }
      response {
        role
        details
        airline {
          airlinecode
        }
      }
    }
  }
`;

export const GET_PERMISSIONS = gql`
    query GetPermissions {
        getPermissions {
            warnings {
                message
                code
            }
            response {
                permission
                description
            }
        }
    }
`;

export const GET_ROLE_PERMISSIONS = gql`
  query GetRolePermissions($airlinecode: String!) {
    getRolepermissions(airlinecode: $airlinecode) {
      warnings {
        message
        code
      }
      response {
        role {
          role
          details
          airline {
            airlinecode
          }
        }
        permission {
          permission
          description
        }
      }
    }
  }
`;

export const CREATE_ROLE = gql`
    mutation CreateRole($input: RoleInput!) {
    createRole(input: $input) {
      warnings {
        message
        code
      }
      response {
        role
        details
        airline {
          airlinecode
        }
      }
    }
  }
`;

export const CREATE_ROLE_PERMISSION = gql`
    mutation CreateRolePermission($input: RolePermissionInput!) {
    createRolePermission(input: $input) {
      warnings {
        message
        code
      }
      response {
        role {
          role
          details
          airline {
            airlinecode
          }
        }
        permission {
          permission
          description
        }
      }
    }
  }
`;

export const UPDATE_ROLE = gql`
  mutation UpdateRole($role: RoleInput!, $input: RoleInput!) {
    updateRole(role: $role, input: $input) {
      response {
        role
        details
        airline {
          name
          airlinecode
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const DELETE_ROLE = gql`
  mutation DeleteRole($input: RoleDeleteInput!) {
    deleteRole(input: $input){
      data {
        status
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const DELETE_ROLE_PERMISSION = gql`
  mutation DeleteRolePermission($input: RolePermissionInput!) {
    deleteRolePermission(input: $input){
      data {
        status
      }
      warnings {
        code
        message
      }
    }
  }
`;

