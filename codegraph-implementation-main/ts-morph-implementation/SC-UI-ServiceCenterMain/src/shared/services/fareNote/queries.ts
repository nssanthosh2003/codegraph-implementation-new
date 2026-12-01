import { gql } from '@apollo/client';

export const FARE_NOTE_QUERY = gql`
   query FareNote($checkoutId: String!,$params:FareNoteParams!) {
    fareNote(checkoutId: $checkoutId,params:$params) {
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
