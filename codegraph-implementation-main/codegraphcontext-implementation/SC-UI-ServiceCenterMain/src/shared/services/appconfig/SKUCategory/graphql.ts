import { gql } from "@apollo/client";

// Combined dropdown query (shared across type and category services)
export const GET_SERVICES_DROPDOWN = gql`
  query GetServicesDropDown {
    getServicesDropDown {
      skuTypes {
        id
        name
        capping
      }
      skuCategories {
        name
        skuTypeName
        ranking
      }
    }
  }
`;

export const CREATE_SKU_CATEGORY = gql`
  mutation CreateSkucategory($input: SKUCategoryInput) {
    createSkucategory(input: $input) {
      name
      ranking
      sku_type_id
    }
  }
`;

export const UPDATE_SKU_CATEGORY = gql`
  mutation UpdateSkucategory($input: SKUCategoryUpdateInput) {
    updateSkucategory(input: $input) {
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