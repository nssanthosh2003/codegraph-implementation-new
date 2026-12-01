import { useMutation, useQuery } from "@apollo/client";
import { useState } from "react";
import { client } from "../client";
import {
  // Country operations
  GET_COUNTRIES,
  CREATE_COUNTRY,
  UPDATE_COUNTRY,
  DELETE_COUNTRY,
  // City operations
  GET_CITIES,
  CREATE_CITY,
  UPDATE_CITY,
  DELETE_CITY,
  // Airport operations
  GET_AIRPORTS,
  CREATE_AIRPORT,
  UPDATE_AIRPORT,
  DELETE_AIRPORT,
} from "./graphql";
import { Country, CountryInput, City, CityInput, Airport, AirportInput } from "../types";

// === COUNTRY HOOKS ===
export const useCountries = (airlinecode: string) => {
  return useQuery(GET_COUNTRIES, {
    variables: { airlinecode },
    client: client,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true
  });
};

export const useCreateCountry = () => {
  return useMutation(CREATE_COUNTRY, {
    client: client
  });
};

export const useUpdateCountry = () => {
  return useMutation(UPDATE_COUNTRY, {
    client: client
  });
};

export const useDeleteCountry = () => {
  return useMutation(DELETE_COUNTRY, {
    client: client
  });
};

// === CITY HOOKS ===
export const useCities = (airlinecode: string) => {
  return useQuery(GET_CITIES, {
    variables: { airlinecode },
    client: client,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true
  });
};

export const useCreateCity = () => {
  return useMutation(CREATE_CITY, {
    client: client
  });
};

export const useUpdateCity = () => {
  return useMutation(UPDATE_CITY, {
    client: client
  });
};

export const useDeleteCity = () => {
  return useMutation(DELETE_CITY, {
    client: client
  });
};

// === AIRPORT HOOKS ===
export const useAirports = (airlinecode: string) => {
  return useQuery(GET_AIRPORTS, {
    variables: { airlinecode },
    client: client,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true
  });
};

export const useCreateAirport = () => {
  return useMutation(CREATE_AIRPORT, {
    client: client
  });
};

export const useUpdateAirport = () => {
  return useMutation(UPDATE_AIRPORT, {
    client: client
  });
};

export const useDeleteAirport = () => {
  return useMutation(DELETE_AIRPORT, {
    client: client
  });
};

// === BULK/CASCADE OPERATIONS ===

/**
 * Custom hook for cascade delete country (deletes country + all cities + all airports)
 */
export const useCascadeDeleteCountry = () => {
  const [deleteAirport] = useDeleteAirport();
  const [deleteCity] = useDeleteCity();
  const [deleteCountry] = useDeleteCountry();
  const [mutationLoading, setMutationLoading] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const cascadeDeleteCountry = async (countryData: Country, airlinecode: string, cities: City[], airports: Airport[]) => {
    setMutationLoading(true);
    setMutationError(null);
    
    try {
      // Step 1: Delete all airports in this country (single bulk call)
      const countryAirports = airports.filter(airport => 
        airport.city?.country?.countrycode === countryData.countrycode
      );
      
      if (countryAirports.length > 0) {
        await deleteAirport({
          variables: {
            input: {
              airlinecode,
              airportcodes: countryAirports.map(a => a.airportcode)
            }
          }
        });
      }
      
      // Step 2: Delete all cities in this country
      const countryCities = cities.filter(city => 
        city.country?.countrycode === countryData.countrycode
      );
      
      for (const city of countryCities) {
        await deleteCity({
          variables: {
            input: {
              airlinecode: airlinecode,
              citycode: city.citycode,
              cityname: city.cityname,
              countrycode: countryData.countrycode
            }
          }
        });
      }
      
      // Step 3: Delete the country itself
      await deleteCountry({
        variables: {
          input: {
            airlinecode: airlinecode,
            countrycode: countryData.countrycode,
            countryname: countryData.countryname
          }
        }
      });
      
      return { success: true, deletedAirports: countryAirports.length, deletedCities: countryCities.length };
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || 
                          error.networkError?.message || 
                          error.message || 
                          'Cascade delete failed';
      setMutationError(errorMessage);
      throw error;
    } finally {
      setMutationLoading(false);
    }
  };

  return {
    cascadeDeleteCountry,
    loading: mutationLoading,
    error: mutationError
  };
};

/**
 * Custom hook for cascade delete city (deletes city + all airports in that city)
 */
export const useCascadeDeleteCity = () => {
  const [deleteAirport] = useDeleteAirport();
  const [deleteCity] = useDeleteCity();
  const [mutationLoading, setMutationLoading] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const cascadeDeleteCity = async (cityData: City, airlinecode: string, airports: Airport[]) => {
    setMutationLoading(true);
    setMutationError(null);
    
    try {
      // Step 1: Delete all airports in this city (single bulk call)
      const cityAirports = airports.filter(airport => 
        airport.city?.citycode === cityData.citycode
      );
      
      if (cityAirports.length > 0) {
        await deleteAirport({
          variables: {
            input: {
              airlinecode,
              airportcodes: cityAirports.map(a => a.airportcode)
            }
          }
        });
      }
      
      // Step 2: Delete the city itself
      await deleteCity({
        variables: {
          input: {
            airlinecode: airlinecode,
            citycode: cityData.citycode,
            cityname: cityData.cityname,
            countrycode: cityData.country?.countrycode
          }
        }
      });
      
      return { success: true, deletedAirports: cityAirports.length };
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || 
                          error.networkError?.message || 
                          error.message || 
                          'Cascade delete failed';
      setMutationError(errorMessage);
      throw error;
    } finally {
      setMutationLoading(false);
    }
  };

  return {
    cascadeDeleteCity,
    loading: mutationLoading,
    error: mutationError
  };
};

// === BULK CREATE OPERATIONS ===

/**
 * Custom hook for bulk create operations
 */
export const useBulkCreateLocation = () => {
  const [createCountry] = useCreateCountry();
  const [createCity] = useCreateCity();
  const [createAirport] = useCreateAirport();
  const [mutationLoading, setMutationLoading] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const bulkCreateLocation = async (
    airlinecode: string,
    countryData?: CountryInput,
    cityData?: CityInput,
    airportData?: AirportInput
  ) => {
    setMutationLoading(true);
    setMutationError(null);
    
    try {
      let createdCountry, createdCity, createdAirport;
      
      // Step 1: Create country if provided
      if (countryData) {
        const countryResult = await createCountry({
          variables: {
            input: {
              ...countryData,
              airlinecode
            }
          }
        });
        createdCountry = countryResult.data?.createCountry?.data;
      }
      
      // Step 2: Create city if provided
      if (cityData) {
        const cityResult = await createCity({
          variables: {
            input: {
              ...cityData,
              airlinecode,
              countrycode: countryData?.countrycode || cityData.countrycode
            }
          }
        });
        createdCity = cityResult.data?.createCity?.data;
      }
      
      // Step 3: Create airport if provided
      if (airportData) {
        const airportResult = await createAirport({
          variables: {
            input: {
              ...airportData,
              airlinecode,
              citycode: cityData?.citycode || airportData.citycode
            }
          }
        });
        createdAirport = airportResult.data?.createAirport?.data;
      }
      
      return {
        success: true,
        country: createdCountry,
        city: createdCity,
        airport: createdAirport
      };
    } catch (error: any) {
      const errorMessage = error.graphQLErrors?.[0]?.message || 
                          error.networkError?.message || 
                          error.message || 
                          'Bulk create failed';
      setMutationError(errorMessage);
      throw error;
    } finally {
      setMutationLoading(false);
    }
  };

  return {
    bulkCreateLocation,
    loading: mutationLoading,
    error: mutationError
  };
};