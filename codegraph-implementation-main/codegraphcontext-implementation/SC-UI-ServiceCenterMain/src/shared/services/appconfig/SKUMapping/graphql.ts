// graphql.ts for SKU, SKU Category, and SKU Type - Hierarchical CRUD operations
import { gql } from '@apollo/client';

// DROPDOWN QUERIES
export const GET_SERVICES_DROPDOWN = gql`
  query GetServicesDropDown {
    getServicesDropDown {
      skuTypes {
        id
        name
        capping
        level
      }
      skuCategories {
        name
        skuTypeName
        ranking
      }
    }
  }
`;

export const GET_SERVICES_MAPPING = gql`
  query GetServicesMapping {
    getServicesMapping {
      id
      code
      description
      is_quick_action
      is_enabled
      ranking
      capping
      level
      sku_category_id
      sku_category {
        id
        name
        ranking
        sku_type {
          name
          capping
          level
        }
      }
      applicable_ptc {
        passengertypes {
          id
          name
          code
          airlineid
          airline {
            airlinecode
          }
        }
      }
    }
  }
`;

// SKU TYPE MUTATIONS
export const CREATE_SKU_TYPE = gql`
  mutation CreateSkuType($input: SKUTypeInput) {
    createSkuType(input: $input) {
      id
      name
      capping
      level
    }
  }
`;

export const UPDATE_SKU_TYPE = gql`
  mutation UpdateSkuType($input: SKUTypeInput) {
    updateSkuType(input: $input) {
      id
      name
      capping
      level
    }
  }
`;

export const DELETE_SKU_TYPE = gql`
  mutation DeleteSkuType($input: String) {
    deleteSkuType(input: $input)
  }
`;

// SKU CATEGORY MUTATIONS
export const CREATE_SKU_CATEGORY = gql`
  mutation CreateSkucategory($input: SKUCategoryInput) {
    createSkucategory(input: $input) {
      id
      name
      ranking
      sku_type_id
    }
  }
`;

export const UPDATE_SKU_CATEGORY = gql`
  mutation UpdateSkucategory($input: SKUCategoryUpdateInput) {
    updateSkucategory(input: $input) {
      id
      name
      ranking
      sku_type_id
    }
  }
`;

export const DELETE_SKU_CATEGORY = gql`
  mutation DeleteSkuCategory($input: String) {
    deleteSkuCategory(input: $input)
  }
`;

// SKU MUTATIONS
export const CREATE_SKU = gql`
  mutation CreateSku($input: SKUInput) {
    createSku(input: $input) {
      id
      code
      description
      is_quick_action
      is_enabled
      ranking
      capping
      level
      sku_category_id
    }
  }
`;

export const UPDATE_SKU = gql`
  mutation UpdateSku($input: SKUUpdateInput) {
    updateSku(input: $input) {
      id
      code
      description
      is_quick_action
      is_enabled
      ranking
      capping
      level
      sku_category_id
    }
  }
`;

export const DELETE_SKU = gql`
  mutation DeleteSku($input: [String]) {
    deleteSku(input: $input)
  }
`;

export const BULK_UPDATE_SKU_STATUS = gql`
  mutation BulkUpdateSkuStatus($codes: [String], $isEnabled: String) {
    bulkUpdateSkuStatus(codes: $codes, is_enabled: $isEnabled)
  }
`;