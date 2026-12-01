import {
  mapConnectionToFlightOptions,
  mapFlightSegments,
  mapCabins,
  mapFlightSKU,
  mapSKUServices,
} from "@/modules/prime-booking/components/flights/utils/response-mapper";

jest.mock("@/modules/prime-booking/components/flights/utils/price-processor", () => ({
  mapSKUPrices: jest.fn((prices) => prices || { totalPrices: [], unitPrices: [] }),
  calculateCabinPriceRange: jest.fn(() => ({ minPrice: 0, maxPrice: 0, currency: "USD" })),
}));

const mockDataLists: any = {
  flights: {
    FL001: {
      departure: { locationCode: "JFK", dateTime: "2026-05-10T10:00:00Z" },
      arrival: { locationCode: "LAX" },
      marketingAirlineCode: "AA",
      operatingAirlineCode: "AA",
      marketingFlightNumber: "101",
    },
    FL002: {
      departure: { locationCode: "LAX", dateTime: "2026-05-10T16:00:00Z" },
      arrival: { locationCode: "SFO" },
      marketingAirlineCode: "DL",
      operatingAirlineCode: "DL",
      marketingFlightNumber: "202",
    },
  },
  airline: {
    AA: { name: "American Airlines" },
    DL: { name: "Delta Air Lines" },
  },
};

describe("Response Mapper Utils", () => {
  describe("mapConnectionToFlightOptions", () => {
    it("should return empty array when connectionData is null", () => {
      const result = mapConnectionToFlightOptions(null as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should return empty array when flightProducts is missing", () => {
      const result = mapConnectionToFlightOptions({} as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should map connection data to flight options", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 1,
            duration: 360,
            segments: [{ flightId: "FL001", connectionTime: null }],
            flightSKUs: [
              {
                SKUId: "sku1",
                SKUCode: "EC",
                SKUName: "Economy",
                cabinClass: "Economy",
                lowestFairIndication: true,
                seatsLeft: 5,
                prices: { totalPrices: [] },
                services: [],
                restrictions: [],
              },
            ],
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result).toHaveLength(1);
      expect(result[0].ranking).toBe(1);
      expect(result[0].duration).toBe(360);
      expect(result[0].isSlectedCabin).toBe("Economy");
    });

    it("should handle empty flightProducts array", () => {
      const connectionData: any = { flightProducts: [] };
      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should use first segment flightId as isSelectedFlightId", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 1,
            duration: 200,
            segments: [{ flightId: "FL001", connectionTime: null }],
            flightSKUs: [],
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result[0].isSelectedFlightId).toBe("FL001");
    });

    it("should default to Economy when no SKUs", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 1,
            duration: 200,
            segments: [{ flightId: "FL001", connectionTime: null }],
            flightSKUs: [],
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result[0].isSlectedCabin).toBe("Economy");
    });

    it("should default to Economy when flightSKUs is null", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 1,
            duration: 200,
            segments: [{ flightId: "FL001" }],
            flightSKUs: null,
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result[0].isSlectedCabin).toBe("Economy");
    });

    it("should use cabinClass from first SKU", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 1,
            duration: 200,
            segments: [{ flightId: "FL001" }],
            flightSKUs: [{ cabinClass: "Business", SKUId: "s1", prices: {}, services: [], restrictions: [] }],
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result[0].isSlectedCabin).toBe("Business");
    });

    it("should store duration as formattedDuration string", () => {
      const connectionData: any = {
        flightProducts: [
          {
            ranking: 2,
            duration: 420,
            segments: [{ flightId: "FL001" }],
            flightSKUs: [],
          },
        ],
      };

      const result = mapConnectionToFlightOptions(connectionData, mockDataLists);
      expect(result[0].formattedDuration).toBe("420");
    });
    
    it("falls back to an empty selected flight id when the first segment is missing", () => {
      const result = mapConnectionToFlightOptions({
        flightProducts: [{ duration: 100, segments: [], flightSKUs: [] }],
      } as any, mockDataLists)
      expect(result[0].isSelectedFlightId).toBe("")
    })
  });

  describe("mapFlightSegments and service fallbacks", () => {
    it("should return empty array when segments is null", () => {
      const result = mapFlightSegments(null as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should return empty array when segments is undefined", () => {
      const result = mapFlightSegments(undefined as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should map single segment correctly", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, mockDataLists);

      expect(result).toHaveLength(1);
      expect(result[0].flightId).toBe("FL001");
      expect(result[0].depatureLocationCode).toBe("JFK");
      expect(result[0].arrivalLocationCode).toBe("LAX");
      expect(result[0].marketingAirlineCode).toBe("AA");
      expect(result[0].operatorAirlineName).toBe("American Airlines");
    });

    it("should map multiple segments correctly", () => {
      const segments: any[] = [
        { flightId: "FL001", connectionTime: null },
        { flightId: "FL002", connectionTime: 60 },
      ];
      const result = mapFlightSegments(segments, mockDataLists);

      expect(result).toHaveLength(2);
      expect(result[1].depatureLocationCode).toBe("LAX");
      expect(result[1].arrivalLocationCode).toBe("SFO");
    });

    it("should handle unknown flightId gracefully", () => {
      const segments: any[] = [{ flightId: "UNKNOWN", connectionTime: null }];
      const result = mapFlightSegments(segments, mockDataLists);

      expect(result).toHaveLength(1);
      expect(result[0].depatureLocationCode).toBe("");
      expect(result[0].arrivalLocationCode).toBe("");
    });

    it("should use connectionTime from segment", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: 90 }];
      const result = mapFlightSegments(segments, mockDataLists);

      expect(result[0].connectionTime).toBe(90);
      expect(result[0].formattedConnectionTime).toBe("90");
    });

    it("should handle null connectionTime", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, mockDataLists);

      expect(result[0].connectionTime).toBeNull();
      expect(result[0].formattedConnectionTime).toBe("");
    });

    it("should handle missing dataLists", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, null as any);

      expect(result).toHaveLength(1);
      expect(result[0].depatureLocationCode).toBe("");
    });

    it("should handle airline data lookup failure gracefully", () => {
      const dataListsWithoutAirline = {
        flights: {
          FL001: {
            departure: { locationCode: "JFK", dateTime: "2026-05-10T10:00:00Z" },
            arrival: { locationCode: "LAX" },
            marketingAirlineCode: "UNKNOWN_AIRLINE",
            operatingAirlineCode: "AA",
            marketingFlightNumber: "101",
          },
        },
        airline: {},
      };

      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, dataListsWithoutAirline as any);

      expect(result[0].operatorAirlineName).toBe("");
    });

    it("should map departure dateTime to dateandtime", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, mockDataLists);
      expect(result[0].dateandtime).toBe("2026-05-10T10:00:00Z");
    });

    it("should map operating airline code", () => {
      const segments: any[] = [{ flightId: "FL001", connectionTime: null }];
      const result = mapFlightSegments(segments, mockDataLists);
      expect(result[0].operatorAirlineCode).toBe("AA");
      expect(result[0].depatureOperatorCode).toBe("AA");
    });
    
    it("handles a marketing airline code without a matching airline lookup", () => {
      const dataLists = {
        flights: { FL001: { marketingAirlineCode: 'UNKNOWN', operatingAirlineCode: 'OP' } },
        airline: {},
      }
      const [segment] = mapFlightSegments([{ flightId: 'FL001' }] as any, dataLists as any)
      expect(segment.marketingAirlineCode).toBe('UNKNOWN')
      expect(segment.operatorAirlineName).toBe('')
    })
  });

  it("maps services and lookup fallbacks safely", () => {
    expect(mapSKUServices([{ serviceId: 'S1', serviceName: 'Baggage', serviceCode: 'BG' }], null as any)).toBeDefined()
    expect(mapSKUServices(null as any, mockDataLists)).toEqual([])
    expect(mapSKUServices([{ flightId: 'F1', services: undefined }] as any, mockDataLists)).toEqual([{ flightId: 'F1', services: [] }])
  })

  describe("mapCabins", () => {
    it("should return empty array when flightSKUs is null", () => {
      const result = mapCabins(null as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should group SKUs by cabin class", () => {
      const flightSKUs: any[] = [
        { SKUId: "sku1", SKUCode: "EC", SKUName: "Eco Basic", cabinClass: "Economy", lowestFairIndication: false, seatsLeft: 5, prices: {}, services: [], restrictions: [] },
        { SKUId: "sku2", SKUCode: "EC2", SKUName: "Eco Plus", cabinClass: "Economy", lowestFairIndication: false, seatsLeft: 3, prices: {}, services: [], restrictions: [] },
        { SKUId: "sku3", SKUCode: "BC", SKUName: "Biz", cabinClass: "Business", lowestFairIndication: false, seatsLeft: 2, prices: {}, services: [], restrictions: [] },
      ];

      const result = mapCabins(flightSKUs, mockDataLists);
      expect(result).toHaveLength(2);

      const economyCabin = result.find((c) => c.cabinClass === "Economy");
      const bizCabin = result.find((c) => c.cabinClass === "Business");

      expect(economyCabin?.flightSKUs).toHaveLength(2);
      expect(bizCabin?.flightSKUs).toHaveLength(1);
    });

    it("should return single cabin for uniform class", () => {
      const flightSKUs: any[] = [
        { SKUId: "sku1", cabinClass: "First", prices: {}, services: [], restrictions: [] },
        { SKUId: "sku2", cabinClass: "First", prices: {}, services: [], restrictions: [] },
      ];

      const result = mapCabins(flightSKUs, mockDataLists);
      expect(result).toHaveLength(1);
      expect(result[0].cabinClass).toBe("First");
      expect(result[0].flightSKUs).toHaveLength(2);
    });

    it("should handle empty array", () => {
      const result = mapCabins([], mockDataLists);
      expect(result).toEqual([]);
    });

    it("should include priceRanges in cabin", () => {
      const flightSKUs: any[] = [
        { SKUId: "sku1", cabinClass: "Economy", prices: {}, services: [], restrictions: [] },
      ];

      const result = mapCabins(flightSKUs, mockDataLists);
      expect(result[0]).toHaveProperty("priceRanges");
    });
  });

  describe("mapFlightSKU", () => {
    const baseSKU: any = {
      SKUId: "sku123",
      SKUCode: "EC",
      SKUName: "Economy Basic",
      cabinClass: "Economy",
      lowestFairIndication: true,
      seatsLeft: 4,
      prices: { totalPrices: [] },
      services: [],
      restrictions: [],
    };

    it("should map a flight SKU correctly", () => {
      const result = mapFlightSKU(baseSKU, mockDataLists);

      expect(result.SKUId).toBe("sku123");
      expect(result.SKUCode).toBe("EC");
      expect(result.SKUName).toBe("Economy Basic");
      expect(result.cabinClass).toBe("Economy");
      expect(result.lowestFairIndication).toBe(true);
      expect(result.seatsLeft).toBe(4);
      expect(result.isSelected).toBe(false);
    });

    it("should use lowestFairIndication from sku", () => {
      const sku: any = { ...baseSKU, lowestFairIndication: false };
      const result = mapFlightSKU(sku, mockDataLists);
      expect(result.lowestFairIndication).toBe(false);
    });

    it("should fall back to lowestFareIndication when lowestFairIndication is undefined", () => {
      const sku: any = { ...baseSKU, lowestFairIndication: undefined, lowestFareIndication: true };
      const result = mapFlightSKU(sku, mockDataLists);
      expect(result.lowestFairIndication).toBe(true);
    });

    it("should default lowestFairIndication to false when both undefined", () => {
      const sku: any = { ...baseSKU, lowestFairIndication: undefined };
      const result = mapFlightSKU(sku, mockDataLists);
      expect(result.lowestFairIndication).toBe(false);
    });

    it("should filter null restrictions", () => {
      const sku: any = { ...baseSKU, restrictions: ["NO_CHANGES", null, "NO_REFUND", null] };
      const result = mapFlightSKU(sku, mockDataLists);
      expect(result.restrictions).toEqual(["NO_CHANGES", "NO_REFUND"]);
    });

    it("should handle empty restrictions", () => {
      const result = mapFlightSKU(baseSKU, mockDataLists);
      expect(result.restrictions).toEqual([]);
    });

    it("should set isSelected to false by default", () => {
      const result = mapFlightSKU(baseSKU, mockDataLists);
      expect(result.isSelected).toBe(false);
    });

    it("should preserve false value for lowestFairIndication using nullish coalescing", () => {
      const sku: any = { ...baseSKU, lowestFairIndication: false };
      const result = mapFlightSKU(sku, mockDataLists);
      expect(result.lowestFairIndication).toBe(false);
    });
  });

  describe("mapSKUServices", () => {
    it("should return empty array when services is null", () => {
      const result = mapSKUServices(null as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should return empty array when services is undefined", () => {
      const result = mapSKUServices(undefined as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it("should map services correctly", () => {
      const services: any[] = [
        {
          flightId: "FL001",
          services: ["BAGGAGE", "MEAL"],
        },
      ];

      const result = mapSKUServices(services, mockDataLists);
      expect(result).toHaveLength(1);
      expect(result[0].flightId).toBe("FL001");
      expect(result[0].services).toHaveLength(2);
      expect(result[0].services[0].services).toBe("BAGGAGE");
      expect(result[0].services[1].services).toBe("MEAL");
    });

    it("should handle service with no services array", () => {
      const services: any[] = [
        {
          flightId: "FL001",
          services: null,
        },
      ];

      const result = mapSKUServices(services, mockDataLists);
      expect(result[0].services).toEqual([]);
    });

    it("should map multiple service entries", () => {
      const services: any[] = [
        { flightId: "FL001", services: ["BAGGAGE"] },
        { flightId: "FL002", services: ["MEAL", "SEAT"] },
      ];

      const result = mapSKUServices(services, mockDataLists);
      expect(result).toHaveLength(2);
      expect(result[1].services).toHaveLength(2);
    });

    it("should set empty servicesData for each service", () => {
      const services: any[] = [
        { flightId: "FL001", services: ["BAGGAGE"] },
      ];

      const result = mapSKUServices(services, mockDataLists);
      expect(result[0].services[0].servicesData).toEqual([]);
    });

    it("should handle empty services array", () => {
      const result = mapSKUServices([], mockDataLists);
      expect(result).toEqual([]);
    });
  });
});
