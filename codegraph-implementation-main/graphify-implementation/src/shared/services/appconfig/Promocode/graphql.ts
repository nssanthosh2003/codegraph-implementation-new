import { gql } from "@apollo/client";

export const GET_PROMOCODES = gql`
  query GetPromocodes($airlinecode: String!) {
    getPromocodes(airlinecode: $airlinecode) {
      data {
        ... on Promocode {
          id
          code
          name
          description
          airline {
            airlinecode
            name
          }
          passengertypes {
            code
            name
          }
          startdate
          enddate
          isactive
          created_at
          created_by
          updated_at
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const CREATE_PROMOCODE = gql`
  mutation CreatePromocode($airlinecode: String!, $input: PromocodeInput!) {
    createPromocode(airlinecode: $airlinecode, input: $input) {
      data {
        ... on Promocode {
          id
          code
          name
          description
          airline {
            airlinecode
            name
          }
          passengertypes {
            code
            name
          }
          startdate
          enddate
          isactive
          created_at
          created_by
          updated_at
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const UPDATE_PROMOCODE = gql`
  mutation UpdatePromocode($code: String!, $airlinecode: String!, $passengertype: String, $input: PromocodeUpdateInput!) {
    updatePromocode(code: $code, airlinecode: $airlinecode, passengertype: $passengertype, input: $input) {
      data {
        ... on Promocode {
          id
          code
          name
          description
          airline {
            airlinecode
            name
          }
          passengertypes {
            code
            name
          }
          startdate
          enddate
          isactive
          created_at
          created_by
          updated_at
        }
      }
      warnings {
        code
        message
      }
    }
  }
`;

export const DELETE_PROMOCODE = gql`
  mutation DeletePromocode($code: String!, $airlinecode: String!, $passengertype: String) {
    deletePromocode(code: $code, airlinecode: $airlinecode, passengertype: $passengertype) {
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