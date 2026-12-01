import {
  extractCheckoutId,
  determineSecureFlightStatus,
  processCheckoutResponse,
  validateCheckoutResponse,
  debugCheckoutResponse,
} from '@/modules/prime-booking/components/flights/utils/checkout-data-utils';

describe('checkout-data-utils', () => {
  describe('extractCheckoutId', () => {
    it('should extract checkoutId from nested createCart structure', () => {
      const response = {
        data: {
          createCart: {
            response: { checkoutId: 'CHK_12345' },
          },
        },
      };
      expect(extractCheckoutId(response)).toBe('CHK_12345');
    });

    it('should extract checkoutId from direct response structure', () => {
      const response = {
        response: { checkoutId: 'CHK_DIRECT' },
      };
      expect(extractCheckoutId(response)).toBe('CHK_DIRECT');
    });

    it('should extract checkoutId from flat structure', () => {
      const response = { checkoutId: 'CHK_FLAT' };
      expect(extractCheckoutId(response)).toBe('CHK_FLAT');
    });

    it('should return null when checkoutId is missing', () => {
      expect(extractCheckoutId({})).toBeNull();
    });

    it('should return null for null input', () => {
      expect(extractCheckoutId(null)).toBeNull();
    });

    it('should return null for undefined input', () => {
      expect(extractCheckoutId(undefined)).toBeNull();
    });

    it('should return null when nested structure is incomplete', () => {
      const response = { data: { createCart: {} } };
      expect(extractCheckoutId(response)).toBeNull();
    });

    it('should return null for empty object', () => {
      expect(extractCheckoutId({})).toBeNull();
    });

    it('should handle response with no data property', () => {
      expect(extractCheckoutId({ other: 'value' })).toBeNull();
    });
  });

  describe('processCheckoutResponse and validation', () => {
    it('returns null when checkoutId is missing', () => {
      expect(processCheckoutResponse({})).toBeNull()
      expect(validateCheckoutResponse(null)).toBe(false)
    })

    it('processes nested checkout data', () => {
      const response = {
        data: { createCart: { response: { checkoutId: 'CHK_PROCESS' }, dataList: { flights: { F1: { isSecureFlight: true } } } } },
      }
      expect(processCheckoutResponse(response)).toEqual({ checkoutId: 'CHK_PROCESS', isSecureFlight: true })
      expect(validateCheckoutResponse(response)).toBe(true)
    })

    it('supports direct dataList and flat flight structures', () => {
      const direct = { response: { checkoutId: 'CHK_DIRECT' }, dataList: { flights: { F1: { isSecureFlight: false } } } }
      expect(validateCheckoutResponse(direct)).toBe(true)
      expect(processCheckoutResponse(direct)?.checkoutId).toBe('CHK_DIRECT')

      const flat = { checkoutId: 'CHK_FLAT', flights: { F1: { isSecureFlight: true } } }
      expect(validateCheckoutResponse(flat)).toBe(true)
    })

    it('returns false for checkout responses without flights', () => {
      expect(validateCheckoutResponse({ response: { checkoutId: 'CHK_NO_FLIGHTS' } })).toBe(false)
    })

    it('handles debug checkout response safely', () => {
      expect(() => debugCheckoutResponse(null)).not.toThrow()
      expect(() => debugCheckoutResponse({})).not.toThrow()
      expect(() => debugCheckoutResponse({ data: { createCart: { dataList: { flights: { F1: {}, F2: {} } } } } })).not.toThrow()
    })
  })

  describe('determineSecureFlightStatus', () => {
    it('should return true when any flight has isSecureFlight=true', () => {
      const response = {
        data: {
          createCart: {
            dataList: {
              flights: {
                FL001: { isSecureFlight: true },
                FL002: { isSecureFlight: false },
              },
            },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(true);
    });

    it('should return false when all flights have isSecureFlight=false', () => {
      const response = {
        data: {
          createCart: {
            dataList: {
              flights: {
                FL001: { isSecureFlight: false },
                FL002: { isSecureFlight: false },
              },
            },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(false);
    });

    it('should return false when flights object is empty', () => {
      const response = {
        data: {
          createCart: {
            dataList: { flights: {} },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(false);
    });

    it('should handle direct dataList structure', () => {
      const response = {
        dataList: {
          flights: {
            FL001: { isSecureFlight: true },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(true);
    });

    it('should handle flat flights structure', () => {
      const response = {
        flights: {
          FL001: { isSecureFlight: true },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(true);
    });

    it('should return false for null input', () => {
      expect(determineSecureFlightStatus(null)).toBe(false);
    });

    it('should return false for undefined input', () => {
      expect(determineSecureFlightStatus(undefined)).toBe(false);
    });

    it('should return false when no flights data available', () => {
      expect(determineSecureFlightStatus({})).toBe(false);
    });

    it('should return true when single flight is secure', () => {
      const response = {
        data: {
          createCart: {
            dataList: {
              flights: {
                FL001: { isSecureFlight: true },
              },
            },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(true);
    });

    it('should handle multiple flights where only last is secure', () => {
      const response = {
        data: {
          createCart: {
            dataList: {
              flights: {
                FL001: { isSecureFlight: false },
                FL002: { isSecureFlight: false },
                FL003: { isSecureFlight: true },
              },
            },
          },
        },
      };
      expect(determineSecureFlightStatus(response)).toBe(true);
    });
  });
});
