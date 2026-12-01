import { gql } from '@apollo/client';

export const FARE_NOTE_QUERY = gql`
  query FareNote($input: FareNoteInput!) {
    fareNote(input: $input) {
      data {
        response {
          travellerID
          fareRules {
            outbound {
              origin
              destination
              rules {
                category
                description
              }
            }
            inbound {
              origin
              destination
              rules {
                category
                description
              }
            }
          }
        }
        warnings {
          code
          title
          detail
        }
        errors {
          code
          title
          detail
        }
      }
      dataLists
    }
  }
`;
