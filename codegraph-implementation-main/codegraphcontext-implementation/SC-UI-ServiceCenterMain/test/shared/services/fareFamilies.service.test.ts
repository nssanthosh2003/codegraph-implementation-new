import { fetchFareFamilies } from '@/shared/services/fareFamilies/fareFamilies.service';
import { FareFamiliesResponse } from '@/modules/prime-booking/components/flights/models/FlightResultLists/fareFamilies.models';

// Mock fetch globally
global.fetch = jest.fn();

describe('fetchFareFamilies Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Successful API Response', () => {
    it('should fetch and transform fare families with grouped benefits structure', async () => {
      const mockResponse = {
        data: [
          {
            id: 7,
            documentId: 'test-doc-id',
            farefamily: {
              BFLEX1: {
                FareFamilyName: 'Business Flex',
                AirlineCode: 'AY',
                benefits: {
                  Ancillaries: {
                    loungeAccess: {
                      flag: 'green',
                      value: 'Yes, if available',
                    },
                    priorityCheckIn: {
                      flag: 'green',
                      value: 'Yes',
                    },
                  },
                  Baggage: {
                    carryOnBaggage: {
                      flag: 'green',
                      value: '1 pc (12 kg)',
                    },
                    checkedBaggage: {
                      flag: 'green',
                      value: '1 pc (23 kg) priority bags',
                    },
                  },
                },
                termsAndConditions: {
                  refundOfUnusedTicket: {
                    flag: 'green',
                    value: 'Yes',
                  },
                  changeTicketDateOrFlight: {
                    flag: 'green',
                    value: 'Yes',
                  },
                },
              },
              ECLASIC2: {
                FareFamilyName: 'Economy Classic',
                AirlineCode: 'AY',
                benefits: {
                  Ancillaries: {
                    loungeAccess: {
                      flag: 'red',
                      value: 'For a fee',
                    },
                    priorityCheckIn: {
                      flag: 'red',
                      value: 'No',
                    },
                  },
                  Baggage: {
                    carryOnBaggage: {
                      flag: 'green',
                      value: '1 pc (8 kg)',
                    },
                    checkedBaggage: {
                      flag: 'green',
                      value: '1 pc (23 kg)',
                    },
                  },
                },
                termsAndConditions: {
                  refundOfUnusedTicket: {
                    flag: 'red',
                    value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
                  },
                  changeTicketDateOrFlight: {
                    flag: 'green',
                    value: 'Yes',
                  },
                },
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result).toHaveLength(2);
      expect(result![0].SKUCode).toBe('BFLEX1');
      expect(result![0].FareFamilyName).toBe('Business Flex');
      expect(result![0].AirlineCode).toBe('AY');
      expect(result![1].SKUCode).toBe('ECLASIC2');
    });

    it('should correctly map benefits with Ancillaries and Baggage groups', async () => {
      const mockResponse = {
        data: [
          {
            farefamily: {
              PECLASI1: {
                FareFamilyName: 'Premium Economy Classic',
                AirlineCode: 'AY',
                benefits: {
                  Ancillaries: {
                    internetAccessOnBoard: {
                      flag: 'red',
                      value: 'For a fee',
                    },
                    advanceSeatReservation: {
                      flag: 'green',
                      value: 'Yes, on flights operated by Finnair',
                    },
                  },
                  Baggage: {
                    carryOnBaggage: {
                      flag: 'green',
                      value: '2 pc (8 kg)',
                    },
                    checkedBaggage: {
                      flag: 'green',
                      value: '2 pc (23 kg)',
                    },
                  },
                },
                termsAndConditions: {
                  refundOfUnusedTicket: {
                    flag: 'red',
                    value: 'Refund for 90 EUR fee before departure of first flight, no refund after departure',
                  },
                  changeTicketDateOrFlight: {
                    flag: 'green',
                    value: 'For a fee',
                  },
                },
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result![0].benefits).toHaveProperty('Ancillaries');
      expect(result![0].benefits).toHaveProperty('Baggage');
      expect(result![0].benefits.Ancillaries).toHaveProperty('internetAccessOnBoard');
      expect(result![0].benefits.Baggage).toHaveProperty('carryOnBaggage');
    });

    it('should handle nested Strapi response structure', async () => {
      const mockNestedResponse = {
        data: [
          {
            farefamily: {
              data: [
                {
                  farefamily: {
                    EFLEX3: {
                      FareFamilyName: 'Economy Flex',
                      AirlineCode: 'AY',
                      benefits: {
                        Ancillaries: {},
                        Baggage: {},
                      },
                      termsAndConditions: {},
                    },
                  },
                },
              ],
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockNestedResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result![0].SKUCode).toBe('EFLEX3');
      expect(result![0].FareFamilyName).toBe('Economy Flex');
    });

    it('should handle fallback Strapi structure with attributes.FareFamilies', async () => {
      const mockFallbackResponse = {
        data: [
          {
            attributes: {
              FareFamilies: {
                BMAR1: {
                  FareFamilyName: 'Business Marine',
                  AirlineCode: 'AY',
                  benefits: {},
                  termsAndConditions: {},
                },
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockFallbackResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result![0].SKUCode).toBe('BMAR1');
      expect(result![0].FareFamilyName).toBe('Business Marine');
    });

    it('should handle empty benefits and termsAndConditions', async () => {
      const mockResponse = {
        data: [
          {
            farefamily: {
              TEST1: {
                FareFamilyName: 'Test Fare',
                AirlineCode: 'AY',
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result![0].benefits).toEqual({});
      expect(result![0].termsAndConditions).toEqual({});
    });
  });

  describe('Error Handling', () => {
    it('should return null when fetch fails', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        statusText: 'Not Found',
      });

      const result = await fetchFareFamilies();

      expect(result).toBeNull();
    });

    it('should return null when network error occurs', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await fetchFareFamilies();

      expect(result).toBeNull();
    });

    it('should return null when response is invalid JSON', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      const result = await fetchFareFamilies();

      expect(result).toBeNull();
    });

    it('should return null when response structure is unexpected', async () => {
      const mockInvalidResponse = {
        invalid: 'structure',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockInvalidResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeNull();
    });
  });

  describe('URL Construction', () => {
    it('should handle URL with https:// prefix', async () => {
      const mockResponse = {
        data: [{ farefamily: {} }],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      await fetchFareFamilies();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('https://')
      );
    });
  });

  describe('Multiple Fare Families', () => {
    it('should handle large number of fare families', async () => {
      const fareFamilies: Record<string, any> = {};
      for (let i = 1; i <= 100; i++) {
        fareFamilies[`TEST${i}`] = {
          FareFamilyName: `Test Fare ${i}`,
          AirlineCode: 'AY',
          benefits: { Ancillaries: {}, Baggage: {} },
          termsAndConditions: {},
        };
      }

      const mockResponse = {
        data: [{ farefamily: fareFamilies }],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result).toBeDefined();
      expect(result!.length).toBe(100);
      expect(result![0].SKUCode).toBe('TEST1');
      expect(result![99].SKUCode).toBe('TEST100');
    });
  });

  describe('Value Mapping Validation', () => {
    it('should preserve all flag values (green, red, yellow)', async () => {
      const mockResponse = {
        data: [
          {
            farefamily: {
              TESTFLAG: {
                FareFamilyName: 'Test Flags',
                AirlineCode: 'AY',
                benefits: {
                  Ancillaries: {
                    greenItem: {
                      flag: 'green',
                      value: 'Included',
                    },
                    redItem: {
                      flag: 'red',
                      value: 'Not available',
                    },
                    yellowItem: {
                      flag: 'yellow',
                      value: 'For a fee',
                    },
                  },
                  Baggage: {},
                },
                termsAndConditions: {},
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result![0].benefits.Ancillaries.greenItem.flag).toBe('green');
      expect(result![0].benefits.Ancillaries.redItem.flag).toBe('red');
      expect(result![0].benefits.Ancillaries.yellowItem.flag).toBe('yellow');
    });

    it('should preserve complex termsAndConditions values', async () => {
      const mockResponse = {
        data: [
          {
            farefamily: {
              TESTTERMS: {
                FareFamilyName: 'Test Terms',
                AirlineCode: 'AY',
                benefits: { Ancillaries: {}, Baggage: {} },
                termsAndConditions: {
                  refundOfUnusedTicket: {
                    flag: 'red',
                    value: 'Refund for 120 EUR fee before departure of first flight, no refund after departure',
                  },
                  changeTicketDateOrFlight: {
                    flag: 'yellow',
                    value: 'For a fee',
                  },
                },
              },
            },
          },
        ],
        meta: {},
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchFareFamilies();

      expect(result![0].termsAndConditions.refundOfUnusedTicket.value).toContain('120 EUR');
      expect(result![0].termsAndConditions.changeTicketDateOrFlight.flag).toBe('yellow');
    });
  });
});
