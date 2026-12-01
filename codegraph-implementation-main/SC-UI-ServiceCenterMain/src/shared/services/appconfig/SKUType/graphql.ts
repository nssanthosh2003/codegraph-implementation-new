import { gql } from "@apollo/client";

// Combined dropdown query (shared across type and category services)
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