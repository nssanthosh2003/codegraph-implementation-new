import { gql } from '@apollo/client';

export const GET_FREQUENT_FLYER_PROGRAMS = gql`
  query GetFrequentFlyerPrograms($airlinecode: String!) {
    getFrequentFlyerPrograms(airlinecode: $airlinecode) {
      data {
        ... on FrequentFlyerPrograms {
          companycode
          name
          is_active
          airline {
            name
            airlinecode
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

export const CREATE_FREQUENT_FLYER_PROGRAMS = gql`
  mutation CreateFrequentFlyerPrograms($input: frequentflyerprogramsInput!) {
    createFrequentFlyerPrograms(input: $input) {
      data {
        ... on FrequentFlyerPrograms {
          companycode
          name
          is_active
          airline {
            name
            airlinecode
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

export const UPDATE_FREQUENT_FLYER_PROGRAMS = gql`
  mutation UpdateFrequentFlyerPrograms($existingData: frequentflyerprogramsInput!, $input: frequentflyerprogramsInput!) {
    updateFrequentFlyerPrograms(existingData: $existingData, input: $input) {
      data {
        ... on FrequentFlyerPrograms {
          companycode
          name
          is_active
          airline {
            name
            airlinecode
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

export const DELETE_FREQUENT_FLYER_PROGRAMS = gql`
  mutation DeleteFrequentFlyerPrograms($input: frequentflyerprogramsDeleteInput!) {
    deleteFrequentFlyerPrograms(input: $input) {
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

export const BULK_UPDATE_FREQUENT_FLYER_PROGRAMS_STATUS = gql`
  mutation BulkUpdateFrequentFlyerProgramsStatus($input: frequentflyerprogramsBulkStatusInput) {
    bulkUpdateFrequentFlyerProgramsStatus(input: $input) {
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
