// Sample services data for testing based on the actual API response
export const sampleServicesResponse = {
  "data": {
    "getServicesCatalogue": {
      "connections": [
        {
          "destination": "JFK",
          "origin": "HEL", 
          "passengers": [
            {
              "id": "EXN-1-EXN",
              "firstName": "Vijay",
              "lastName": "Manickam",
              "type": "ADT",
              "SKUs": [],
              "segments": [
                {
                  "flightId": "2730884013",
                  "SKUs": [
                    {
                      "name": "STREAMING INTERNET 1 HOUR",
                      "oncePerPassengerPerFlight": true,
                      "price": {
                        "totalPrices": [
                          {
                            "baseAmount": 4.86,
                            "currencyCode": "EUR",
                            "totalAmount": 4.86,
                            "__typename": "PriceDetail"
                          }
                        ],
                        "unitPrices": [
                          {
                            "flightIds": null,
                            "prices": [
                              {
                                "baseAmount": 4.86,
                                "currencyCode": "EUR",
                                "totalAmount": 4.86,
                                "__typename": "PriceDetail"
                              }
                            ],
                            "travelerIds": ["EXN-1-EXN"],
                            "__typename": "UnitPrice"
                          }
                        ],
                        "__typename": "Price"
                      },
                      "serviceCategory": "Wifi",
                      "unitType": "Wifi",
                      "__typename": "SKU"
                    },
                    {
                      "name": "STREAMING INTERNET FULL FLIGHT",
                      "oncePerPassengerPerFlight": true,
                      "price": {
                        "totalPrices": [
                          {
                            "baseAmount": 8.48,
                            "currencyCode": "EUR",
                            "totalAmount": 8.48,
                            "__typename": "PriceDetail"
                          }
                        ],
                        "unitPrices": [
                          {
                            "flightIds": null,
                            "prices": [
                              {
                                "baseAmount": 8.48,
                                "currencyCode": "EUR",
                                "totalAmount": 8.48,
                                "__typename": "PriceDetail"
                              }
                            ],
                            "travelerIds": ["EXN-1-EXN"],
                            "__typename": "UnitPrice"
                          }
                        ],
                        "__typename": "Price"
                      },
                      "serviceCategory": "Wifi",
                      "unitType": "Wifi",
                      "__typename": "SKU"
                    },
                    {
                      "name": "BREAKFAST COMBO",
                      "oncePerPassengerPerFlight": true,
                      "price": {
                        "totalPrices": [
                          {
                            "baseAmount": 11.9,
                            "currencyCode": "EUR",
                            "totalAmount": 11.9,
                            "__typename": "PriceDetail"
                          }
                        ],
                        "unitPrices": [
                          {
                            "flightIds": null,
                            "prices": [
                              {
                                "baseAmount": 11.9,
                                "currencyCode": "EUR",
                                "totalAmount": 11.9,
                                "__typename": "PriceDetail"
                              }
                            ],
                            "travelerIds": ["EXN-1-EXN"],
                            "__typename": "UnitPrice"
                          }
                        ],
                        "__typename": "Price"
                      },
                      "serviceCategory": "Meal",
                      "unitType": "Meal",
                      "__typename": "SKU"
                    },
                    {
                      "name": "LOUNGE NON SCHENGEN",
                      "oncePerPassengerPerFlight": true,
                      "price": {
                        "totalPrices": [
                          {
                            "baseAmount": 31.79,
                            "currencyCode": "EUR",
                            "totalAmount": 39.9,
                            "__typename": "PriceDetail"
                          }
                        ],
                        "unitPrices": [
                          {
                            "flightIds": null,
                            "prices": [
                              {
                                "baseAmount": 31.79,
                                "currencyCode": "EUR",
                                "totalAmount": 39.9,
                                "__typename": "PriceDetail"
                              }
                            ],
                            "travelerIds": ["EXN-1-EXN"],
                            "__typename": "UnitPrice"
                          }
                        ],
                        "__typename": "Price"
                      },
                      "serviceCategory": "Others",
                      "unitType": "Others",
                      "__typename": "SKU"
                    }
                  ],
                  "__typename": "Segment"
                }
              ],
              "__typename": "Passenger"
            }
          ],
          "__typename": "Connection"
        }
      ],
      "__typename": "Response"
    }
  }
};

// Function to load sample data into the services store for testing
export function loadSampleServicesData() {
  const { useServicesStore } = require('../store/servicesStore');
  useServicesStore.getState().setServicesData(sampleServicesResponse);
  console.log('🧪 Sample services data loaded for testing');
}