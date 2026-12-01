/**
 * Permissions.queries.ts
 * 
 * GraphQL query for fetching field-level permissions from backend
 * Based on backend schema: query { getPermissions }
 */

import { gql } from '@apollo/client'

/**
 * Query to fetch all field-level permissions from the database
 * Returns permission configuration for each field path
 * 
 * Backend builds this from feature_component_field_mapping table
 * with support for DEFAULT permissions and role-specific permissions
 */
export const GET_PERMISSIONS = gql`
  query GetPermissions {
    getFieldConfiguration {
      fieldPermissions
      requiredFields
      dataList {
        subApplicationName
      }
    }
  }
`

/**
 * Alternative: If backend supports role-specific filtering
 * (uncomment if needed)
 */
/*
export const GET_PERMISSIONS_FOR_ROLE = gql`
  query GetPermissionsForRole($role: String) {
    getPermissions(role: $role) {
      fieldPermissions
      dataList {
        subApplicationName
      }
    }
  }
`
*/
