import { gql } from '@apollo/client';

export const GET_FAREFAMILIES = gql`
  query GetFareFamilies($airlinecode: String!) {
    getFareFamilies(airlinecode: $airlinecode) {
      data {
        ... on FareFamily {
          id
          code
          name
          airline {
            airlinecode
          }
          cabintypes {
            code
            name
          }
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const CREATE_FAREFAMILY = gql`
  mutation CreateFareFamily($input: FareFamilyInput!) {
    createFareFamily(input: $input) {
      data {
        ... on FareFamily {
          id
          code
          name
          airline {
            airlinecode
          }
          cabintypes {
            code
            name
          }
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const UPDATE_FAREFAMILY = gql`
  mutation UpdateFareFamily($existingData: FareFamilyIdentifierInput!, $input: FareFamilyInput!) {
    updateFareFamily(existingData: $existingData, input: $input) {
      data {
        ... on FareFamily {
          id
          code
          name
          airline {
            airlinecode
          }
          cabintypes {
            code
            name
          }
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const DELETE_FAREFAMILY = gql`
  mutation DeleteFareFamily($input: FareFamilyDeleteInput!) {
    deleteFareFamily(input: $input) {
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