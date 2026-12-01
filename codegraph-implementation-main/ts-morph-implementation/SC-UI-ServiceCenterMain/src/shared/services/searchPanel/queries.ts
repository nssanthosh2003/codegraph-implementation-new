import { gql } from "@apollo/client";

export const SEARCH_PANEL_QUERY = gql`
  query GetSearchPanelData($airlinecode: String) {

    getSearchPanelData(airlinecode: $airlinecode) {

      warnings {

        code

        message

      }

      data {

        passengerConfig {

            passengerTypeCode

            passengerTypeName

            fieldGroup {

                configuredFields {

                    config

                    fieldAlias

                    fieldName

                    fieldName

                    path

                    range {

                        max

                        min

                    }

                    ranking

                    required

                }

                groupName

            }

        }

        name

        airlinecode

        passengertypes {

        code

        name

        age_lower_bound

        age_upper_bound

        count

        is_seated

        can_travel_alone

        is_loyalty_required

        passengerAssociations

        fields {

          field_name

          visible

          required

          is_secure

        }

      }

        faretype {

          cffcode

          farename

          country {

            countrycode

            countryname

          }

        }

        frequentflyerprograms {

          companycode

          name

        }

        cabintypes {

          code

          name

          cffcode

        }

        ptcdiscountcodes {

          discountcode

          name

          passengertypes {

            code

            name

          }

        }

        promoCode {

          code

          description

          name

          passengertypes {

            code

            name

          }

        }

        countries {

          countrycode

          countryname

          extension

          phnolength

          cities {

            citycode

            cityname

            airports {

              airportcode

              airportname

            }

          }

        }

        apisfields {

          regulatoryApis_type

          fields {

            field_name

            visible

            required

          }

        }

      }

    }

  }
 
`;