/**
 * Location API Models - Service Layer
 * 
 * Simplified API models that import from appconfig and provide clean interfaces.
 * Aligned with actual LocationTable component usage.
 */

import type {
  Country,
  CountryInput,
  City,
  CityInput,
  Airport,
  AirportInput,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  Country,
  CountryInput,
  City,
  CityInput,
  Airport,
  AirportInput,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface LocationQueryVariables {
  airlinecode: string;
}

export interface CountriesQueryVariables {
  airlinecode: string;
}

export interface CitiesQueryVariables {
  airlinecode?: string;
  countrycode?: string;
}

export interface AirportsQueryVariables {
  airlinecode: string;
  citycode?: string;
}

// GraphQL Mutation Variables
export interface CreateCountryMutationVariables {
  input: CountryInput;
}

export interface UpdateCountryMutationVariables {
  input: CountryInput;
  existingData: CountryInput;
}

export interface DeleteCountryMutationVariables {
  input: CountryInput;
}

export interface CreateCityMutationVariables {
  input: CityInput;
}

export interface UpdateCityMutationVariables {
  input: CityInput;
  existingData: CityInput;
}

export interface DeleteCityMutationVariables {
  input: CityInput;
}

export interface CreateAirportMutationVariables {
  input: AirportInput;
}

export interface UpdateAirportMutationVariables {
  input: AirportInput;
  existingData: AirportInput;
}

export interface DeleteAirportMutationVariables {
  input: AirportInput;
}

// Location-specific API Response Types
export interface CountriesApiResponse {
  data: Country[];
  warnings?: Array<{ code: string; message: string; }>;
}

export interface CitiesApiResponse {
  data: City[];
  warnings?: Array<{ code: string; message: string; }>;
}

export interface AirportsApiResponse {
  data: Airport[];
  warnings?: Array<{ code: string; message: string; }>;
}

export interface CountryApiResponse {
  data: Country;
  warnings?: Array<{ code: string; message: string; }>;
}

export interface CityApiResponse {
  data: City;
  warnings?: Array<{ code: string; message: string; }>;
}

export interface AirportApiResponse {
  data: Airport;
  warnings?: Array<{ code: string; message: string; }>;
}

// GraphQL Response Types
export interface GetCountriesResponse {
  getCountries: CountriesApiResponse;
}

export interface GetCitiesResponse {
  getCities: CitiesApiResponse;
}

export interface GetAirportsResponse {
  getAirports: AirportsApiResponse;
}

export interface CreateCountryResponse {
  createCountry: CountryApiResponse;
}

export interface UpdateCountryResponse {
  updateCountry: CountryApiResponse;
}

export interface DeleteCountryResponse {
  deleteCountry: {
    data: boolean;
    warnings?: Array<{ code: string; message: string; }>;
  };
}

export interface CreateCityResponse {
  createCity: CityApiResponse;
}

export interface UpdateCityResponse {
  updateCity: CityApiResponse;
}

export interface DeleteCityResponse {
  deleteCity: {
    data: boolean;
    warnings?: Array<{ code: string; message: string; }>;
  };
}

export interface CreateAirportResponse {
  createAirport: AirportApiResponse;
}

export interface UpdateAirportResponse {
  updateAirport: AirportApiResponse;
}

export interface DeleteAirportResponse {
  deleteAirport: {
    data: boolean;
    warnings?: Array<{ code: string; message: string; }>;
  };
}

// Bulk Operations (for LocationTable functionality)
export interface BulkCreateLocationInput {
  countries?: CountryInput[];
  cities?: CityInput[];
  airports?: AirportInput[];
}

export interface BulkUpdateLocationInput {
  countries?: Array<{ input: CountryInput; existingData: CountryInput; }>;
  cities?: Array<{ input: CityInput; existingData: CityInput; }>;
  airports?: Array<{ input: AirportInput; existingData: AirportInput; }>;
}

export interface BulkDeleteLocationInput {
  countries?: CountryInput[];
  cities?: CityInput[];
  airports?: AirportInput[];
}

export interface BulkLocationResponse {
  success: boolean;
  results: {
    countries?: {
      created: number;
      updated: number;
      deleted: number;
      errors: string[];
    };
    cities?: {
      created: number;
      updated: number;
      deleted: number;
      errors: string[];
    };
    airports?: {
      created: number;
      updated: number;
      deleted: number;
      errors: string[];
    };
  };
  warnings?: Array<{ code: string; message: string; }>;
}

// Location hierarchy types for cascading operations
export interface LocationHierarchy {
  country: Country;
  cities: City[];
  airports: Airport[];
}

export interface CascadeDeleteOptions {
  deleteChildCities: boolean;
  deleteChildAirports: boolean;
  forceDelete: boolean;
}

export interface CascadeDeleteResponse {
  success: boolean;
  deletedItems: {
    countries: number;
    cities: number;
    airports: number;
  };
  warnings?: Array<{ code: string; message: string; }>;
}