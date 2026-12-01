// graphql.ts - Updated GraphQL queries and mutations for Feature Mapping V2
import { gql } from '@apollo/client';

// QUERIES (Updated response types)
export const GET_DEFAULT_FEATURE_MAPPING = gql`
  query GetDefaultFeatureMappingV2 {
    getDefaultFeatureMappingV2 {
      featureMapping {
        role
        description
        isDefaultRole  # Added by backend team - indicates if this is the default role
        feature {
          featureName
          path
          permission
          canMakeAction
          action {
            id
            action
            description
          }
          children
        }
      }
      datalist {
        applicableFieldActions {
          type
          action
        }
        applicableComponentActions {
          type
          action
        }
        applicableFeatureActions {
          type
          action
        }
      }
    }
  }
`;

export const GET_ROLE_FEATURE_MAPPING = gql`
  query GetRoleFeatureMappingV2(
    $isAdminPanelRequest: Boolean!
    $withDefaultRulesApplied: Boolean
    $role: String
  ) {
    getRoleFeatureMappingV2(
      isAdminPanelRequest: $isAdminPanelRequest
      withDefaultRulesApplied: $withDefaultRulesApplied
      role: $role
    ) {
      featureMapping {
        role
        description
        isDefaultRole  # Added by backend team - indicates if this is the default role
        isActive
        feature {
          featureName
          path
          permission
          canMakeAction
          action {
            id
            action
            description
          }
          children
        }
      }
      datalist {
        applicableFieldActions {
          type
          action
        }
        applicableComponentActions {
          type
          action
        }
        applicableFeatureActions {
          type
          action
        }
      }
    }
  }
`;

// MUTATIONS
export const UPDATE_FEATURE_MAPPING_ACTION = gql`
  mutation UpdateFeatureMappingActionUpdate($input: [FeatureMappingActionUpdateInput!]!) {
    updateFeatureMappingActionUpdate(input: $input) {
      role
      actionEntry {
        path
        action
      }
    }
  }
`;

// NEW: Add New Role mutation
export const ADD_NEW_ROLE = gql`
  mutation AddNewRole($input: NewRoleInput!) {
    addNewRole(input: $input) {
      featureMapping {
        role
        description
        isDefaultRole
        feature {
          featureName
          path
          permission
          canMakeAction
          action {
            id
            action
            description
          }
          children
        }
      }
      datalist {
        applicableFieldActions {
          type
          action
        }
        applicableComponentActions {
          type
          action
        }
        applicableFeatureActions {
          type
          action
        }
      }
    }
  }
`;

// Delete Role mutation
export const DELETE_ROLE = gql`
  mutation DeleteRole($input: DeleteRoleInput!) {
    deleteRole(input: $input) {
      role
      details
      success
      message
    }
  }
`;

// Deactivate/Activate Role mutation
export const DEACTIVATE_ROLE = gql`
  mutation DeactivateRole($input: DeactivateRoleInput!) {
    deactivateRole(input: $input) {
      role
      details
      isActive
      success
      message
    }
  }
`;