import type {
  CheckoutRequest,
  CheckoutResponse,
  Air,
  Connections,
  Flights,
  Price,
  UnitPrices,
  Prices,
  Taxes,
  Fees,
  Passengers,
  Response,
  Error as ApiError,
  DataList,
  LocationData,
  FlightData,
  AirlineData,
  CountryData,
  AircraftData,
  TaxData,
  MealData,
  Currencydata,
  BookingStatusData,
  Maybe,
} from '@/modules/prime-booking/components/cart/models/api.models'

describe('api.models (GraphQL generated types)', () => {
  it('builds a valid CheckoutRequest', () => {
    const request: CheckoutRequest = {
      skuIds: ['sku-1', 'sku-2'],
      agentId: 'agent-1',
      airlineId: 'airline-1',
    }

    expect(request.skuIds).toHaveLength(2)
    expect(request.agentId).toBe('agent-1')
  })

  it('builds a valid Passengers entry', () => {
    const passenger: Passengers = {
      __typename: 'Passengers',
      passengerTypeCode: 'ADT',
      passengerId: 'p1',
    }

    expect(passenger.passengerTypeCode).toBe('ADT')
  })

  it('builds a valid Flights/Connections/Air chain', () => {
    const flight: Flights = {
      __typename: 'flights',
      id: 'f1',
      cabin: 'Economy',
      bookingClass: 'Y',
      statusCode: 'HK',
      connectionTime: 60,
      fareFamilyCode: 'FLEX',
    }

    const connection: Connections = {
      __typename: 'connections',
      originLocationCode: 'JFK',
      destinationLocationCode: 'LAX',
      flights: [flight],
      duration: 300,
    }

    const air: Air = {
      __typename: 'air',
      connections: [connection],
    }

    expect(air.connections?.[0]?.flights?.[0]?.id).toBe('f1')
  })

  it('builds a valid Price with unit and total prices', () => {
    const taxes: Taxes = { __typename: 'taxes', value: 10, currencyCode: 'USD', code: 'TAX' }
    const fees: Fees = { __typename: 'fees', value: 5, currencyCode: 'USD', nature: 'FEE' }

    const unitPrices: UnitPrices = {
      __typename: 'unitPrices',
      travelerIds: ['p1'],
      prices: [
        {
          __typename: 'prices',
          base: 100,
          total: 115,
          taxes: [taxes],
          totalTaxes: 10,
          fees: [fees],
          totalFees: 5,
        } as Prices,
      ],
    }

    const price: Price = { __typename: 'price', unitPrices: [unitPrices] }

    expect(price.unitPrices?.[0]?.prices?.[0]?.total).toBe(115)
  })

  it('builds a valid CheckoutResponse', () => {
    const response: CheckoutResponse = {
      __typename: 'CheckoutResponse',
      cartId: 'cart-1',
      checkoutId: 'checkout-1',
      airofferid: 'offer-1',
      passengers: [{ __typename: 'Passengers', passengerTypeCode: 'ADT', passengerId: 'p1' }],
      airlinecode: 'TA',
      air: { __typename: 'air', connections: [] },
    }

    expect(response.cartId).toBe('cart-1')
    expect(response.passengers?.[0]?.passengerTypeCode).toBe('ADT')
  })

  it('builds a valid Response wrapper with warnings', () => {
    const error: ApiError = { __typename: 'Error', code: 'E1', message: 'failed', severity: 'HIGH' }
    const response: Response = {
      __typename: 'Response',
      warnings: [error],
      response: null,
      dataList: null,
    }

    expect(response.warnings?.[0]?.code).toBe('E1')
  })

  it('builds a valid DataList with nested data', () => {
    const location: LocationData = {
      __typename: 'LocationData',
      type: 'AIRPORT',
      airportName: 'JFK Airport',
      cityName: 'New York',
      cityCode: 'NYC',
      countryCode: 'US',
      timeZone: 'EST',
    }

    const flightData: FlightData = {
      __typename: 'FlightData',
      marketingAirlineCode: 'TA',
      operatingAirlineCode: 'TA',
      marketingFlightNumber: '123',
      aircraftCode: '738',
      duration: 180,
      isOpenSegment: false,
      isSecureFlight: true,
    }

    const airline: AirlineData = { __typename: 'AirlineData', code: 'TA', name: 'Test Air' }
    const country: CountryData = { __typename: 'CountryData', code: 'US', name: 'United States' }
    const aircraft: AircraftData = { __typename: 'AircraftData', code: '738', name: 'Boeing 737' }
    const tax: TaxData = { __typename: 'TaxData', code: 'TAX', name: 'Tax' }
    const meal: MealData = { __typename: 'MealData', code: 'VGML', name: 'Vegetarian Meal' }
    const currency: Currencydata = { __typename: 'currencydata', name: 'USD', decimalPlaces: 2 }
    const bookingStatus: BookingStatusData = { __typename: 'bookingStatusData', name: 'Confirmed' }

    const dataList: DataList = {
      __typename: 'dataList',
      location,
      flights: flightData,
      currency,
      bookingStatus,
      airline,
      country,
      aircraft,
      tax,
      meal,
    }

    expect(dataList.location?.cityName).toBe('New York')
    expect(dataList.flights?.marketingAirlineCode).toBe('TA')
    expect(dataList.airline?.name).toBe('Test Air')
  })

  it('allows a Maybe<T> value to be null', () => {
    const maybeValue: Maybe<string> = null
    expect(maybeValue).toBeNull()
  })
})
