import { CodegenConfig } from "./codegen.type";

export const config: CodegenConfig = {
    schema: [
        // {
        //     name: "flight-result",
        //     filepath: "src/services/flightSearch/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.FLIGHT_API_URL}`
        // },
        // {
        //     name: "checkout-initiate",
        //     filepath: "src/services/initiateCheckout/api.types.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.CHECKOUT_INITIATE_API_URL}`
        // },
        // {
        //     name: "passengers",
        //     filepath: "src/services/passengers/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.PASSENGER_API_URL}`
        // },
        // {
        //     name: "search-panel",
        //     filepath: "src/shared/services/searchPanel/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.SEARCHPANEL_API_URL}`
        // },
        // {
        //     name: "seat-map",
        //     filepath: "src/services/seatMap/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.SEATMAP_API_URL}`
        // },
        // {
        //     name: "add-seat-and-services",
        //     filepath: "src/shared/services/addService/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.ADD_SEAT_AND_SERVICES_API_URL}`
        // },
        // {
        //     name: "add-seat-and-services",
        //     filepath: "src/shared/services/addService/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.ADD_SEAT_AND_SERVICES_API_URL}`
        // },
        // {
        //     name: "order-retrieve",
        //     filepath: "src/services/order-retrieve/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.ORDER_RETRIEVE_API_URL}`
        // },
        {
            name: "app-config",
            filepath: "src/shared/services/appconfig/api.models.ts",
            schemaURL: `${process.env.API_BASE_URL}${process.env.APP_CONFIG_API_URL}`,
            config: {
                scalars: {
          JSON: "any",
          FeatureJSON: "Record<string, Feature>",
          ComponentJSON: "Record<string, Component>",
          FieldJSON: "Record<string, Field>",
          ChildrenJSON: "Record<string, Children>"
        }
            }
        },
        // {
        //     name: "one-shot-cart",
        //     filepath: "src/services/one-shot-cart/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.ONE_SHOT_CART_API_URL}`,
        //     config: {
        //         scalars: {
        //             JSON: "Record<string, any>",
        //             LocationDataJson: "Record<string, LocationData>",
        //             FlightDataJson: "Record<string, FlightData>",
        //             CurrencyDataJson: "Record<string, CurrencyData>",
        //             BookingStatusJson: "Record<string, BookingStatusData>",
        //             AirlineDataJson: "Record<string, AirlineData>",
        //             CountryDataJson: "Record<string, CountryData>",
        //             AircraftDataJson: "Record<string, AircraftData>",
        //             TaxDataJson: "Record<string, TaxData>",
        //             MealDataJson: "Record<string, MealData>"
        //         }
        //     }
        // },
        // {
        //     name: "app-config",
        //     filepath: "src/services/appconfig/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.APP_CONFIG_API_URL}`,
        //     config: {
        //         scalars: {
        //             JSON: "any",
        //             FeatureJSON: "Record<string, Feature>",
        //             ComponentJSON: "Record<string, Component>",
        //             FieldJSON: "Record<string, Field>"
        //         }
        //     }
        // },
        {
            name: "one-shot-cart",
            filepath: "src/shared/services/one-shot-cart/api.models.ts",
            schemaURL: `${process.env.API_BASE_URL}${process.env.ONE_SHOT_CART_API_URL}`,
            config: {
                scalars: {
                    JSON: "Record<string, any>",
                    LocationDataJson: "Record<string, LocationData>",
                    FlightDataJson: "Record<string, FlightData>",
                    CurrencyDataJson: "Record<string, CurrencyData>",
                    BookingStatusJson: "Record<string, BookingStatusData>",
                    AirlineDataJson: "Record<string, AirlineData>",
                    CountryDataJson: "Record<string, CountryData>",
                    AircraftDataJson: "Record<string, AircraftData>",
                    TaxDataJson: "Record<string, TaxData>",
                    MealDataJson: "Record<string, MealData>"
                }
            }
        },
        // {
        //     name: "services",
        //     filepath: "src/shared/services/ancillary/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.SERVICES_API_URL}`,
        //     config: {
        //         scalars: {
        //         JSON: "Record<string, any>",
        //         ServiceJSON: "Record<string, Service>",
        //         LocationDataJson: "Record<string, LocationData>",
        //         FlightDataJson: "Record<string, FlightData>",
        //         CurrencyDataJson: "Record<string, CurrencyData>",
        //         BookingStatusJson: "Record<string, BookingStatusData>",
        //         AirlineDataJson: "Record<string, AirlineData>",
        //         CountryDataJson: "Record<string, CountryData>",
        //         AircraftDataJson: "Record<string, AircraftData>",
        //         TaxDataJson: "Record<string, TaxData>",
        //         MealDataJson: "Record<string, MealData>",
   
        //         // v2 config
        //         PassengerJSON: "Record<string, PassengerV2>",
        //         SegmentJSON: "Record<string, Array<SKU>>",
        //         UnitTypeJSON: "Record<string, Unit>",
        //         PassengerServiceJSON: "Record<string, Record<string, Unit>>"
        //     }
        //     }
        // },
        // {
        //     name: "retrieve-cart",
        //     filepath: "src/services/retrieveCart/api.models.ts",
        //     schemaURL: `${process.env.API_BASE_URL}${process.env.RETRIEVE_CART_API_URL}`,
        //     config: {
        //         scalars: {
        //             JSON: "Record<string, any>",
        //             LocationDataJson: "Record<string, LocationData>",
        //             FlightDataJson: "Record<string, FlightData>",
        //             CurrencyDataJson: "Record<string, CurrencyData>",
        //             BookingStatusJson: "Record<string, BookingStatusData>",
        //             AirlineDataJson: "Record<string, AirlineData>",
        //             CountryDataJson: "Record<string, CountryData>",
        //             AircraftDataJson: "Record<string, AircraftData>",
        //             TaxDataJson: "Record<string, TaxData>",
        //             MealDataJson: "Record<string, MealData>"
        //         }
        //     }
        // }
    ],
    autoTokenFetch: true,
    tokenURL: `${process.env.API_BASE_URL}${process.env.TOKEN_API_URL}`,
};