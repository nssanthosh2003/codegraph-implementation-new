/**
 * Test fixtures for Location Table module
 * Contains mock data for airports, cities, and countries
 */

export const mockAirport = {
  __typename: 'Airport',
  airportcode: 'JFK',
  airportname: 'John F. Kennedy International Airport',
  citycode: 'NYC',
  cityname: 'New York',
  countrycode: 'US',
  countryname: 'United States',
  latitude: 40.6413,
  longitude: -73.7781,
  timezone: 'America/New_York',
  isActive: true,
}

export const mockAirports = [
  {
    __typename: 'Airport',
    airportcode: 'JFK',
    airportname: 'John F. Kennedy International Airport',
    citycode: 'NYC',
    cityname: 'New York',
    countrycode: 'US',
    countryname: 'United States',
    latitude: 40.6413,
    longitude: -73.7781,
    timezone: 'America/New_York',
    isActive: true,
  },
  {
    __typename: 'Airport',
    airportcode: 'LAX',
    airportname: 'Los Angeles International Airport',
    citycode: 'LAX',
    cityname: 'Los Angeles',
    countrycode: 'US',
    countryname: 'United States',
    latitude: 33.9416,
    longitude: -118.4085,
    timezone: 'America/Los_Angeles',
    isActive: true,
  },
  {
    __typename: 'Airport',
    airportcode: 'LHR',
    airportname: 'London Heathrow Airport',
    citycode: 'LON',
    cityname: 'London',
    countrycode: 'GB',
    countryname: 'United Kingdom',
    latitude: 51.4700,
    longitude: -0.4543,
    timezone: 'Europe/London',
    isActive: true,
  },
]

export const mockCountry = {
  __typename: 'Country',
  countrycode: 'US',
  countryname: 'United States',
  continent: 'North America',
  isActive: true,
}

export const mockCountries = [
  {
    __typename: 'Country',
    countrycode: 'US',
    countryname: 'United States',
    continent: 'North America',
    isActive: true,
  },
  {
    __typename: 'Country',
    countrycode: 'GB',
    countryname: 'United Kingdom',
    continent: 'Europe',
    isActive: true,
  },
  {
    __typename: 'Country',
    countrycode: 'FR',
    countryname: 'France',
    continent: 'Europe',
    isActive: true,
  },
]
