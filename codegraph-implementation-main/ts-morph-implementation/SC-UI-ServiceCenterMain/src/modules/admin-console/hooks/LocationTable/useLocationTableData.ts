import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { Country, City, Airport, CountryInput, CityInput } from 'src/shared/services/appconfig/types';
import {
  GET_COUNTRIES,
  GET_CITIES,
  GET_AIRPORTS,
} from 'src/shared/services/appconfig/Location/graphql';
import { 
  useCountries, 
  useCities, 
  useAirports,
  useCreateCountry,
  useUpdateCountry,
  useDeleteCountry,
  useCreateCity,
  useUpdateCity,
  useDeleteCity,
  useCreateAirport,
  useUpdateAirport,
  useDeleteAirport,
  useCascadeDeleteCountry,
  useCascadeDeleteCity,
  useBulkCreateLocation
} from 'src/shared/services/appconfig/Location/useLocation';
import { useCreateCountry as useCreateCountryService } from 'src/shared/services/appconfig/Country/useCountry';
import { useCreateCity as useCreateCityService } from 'src/shared/services/appconfig/Cities/useCities';
import {
  saveLocationRow,
  updateLocationOptions,
} from './locationTableHandlers';
import {
  createCountryOptions,
  createCityOptions,
  createAirportOptions,
  processLocationHierarchyData,
  transformAirportsToTableData,
} from '../../utils/LocationTable';

/**
 * Custom hook for managing LocationTable data operations
 * Consolidates all GraphQL operations, state management, and business logic
 */

interface UseLocationTableDataProps {
  airlinecode: string;
}

export function useLocationTableData({ airlinecode }: UseLocationTableDataProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [hierarchyData, setHierarchyData] = useState<any>({});
  const hierarchyDataRef = useRef<any>({});

  // Stores the editing context captured at the START of handleSaveRow.
  // handleSaveHierarchyEntity reads from this ref so it always has pre-refetch data.
  const editingContextRef = useRef<{ row: any; countries: Country[]; cities: City[]; airports: Airport[] }>({ row: null, countries: [], cities: [], airports: [] });

  // GraphQL hooks
  const { data: countriesData, loading: countriesLoading, error: countriesError, refetch: refetchCountries } = useCountries(airlinecode);
  const { data: citiesData, loading: citiesLoading, error: citiesError, refetch: refetchCities } = useCities(airlinecode);
  const { data: airportsData, loading: airportsLoading, error: airportsError, refetch: refetchAirports } = useAirports(airlinecode);

  // Mutation hooks
  const [createCountry] = useCreateCountry();
  const [updateCountry] = useUpdateCountry();
  const [deleteCountry] = useDeleteCountry();
  const [createCity] = useCreateCity();
  const [updateCity] = useUpdateCity();
  const [deleteCity] = useDeleteCity();
  const [createAirport] = useCreateAirport();
  const [updateAirport] = useUpdateAirport();
  const [deleteAirport] = useDeleteAirport();

  // Individual service mutation hooks for Add New functionality
  const [createCountryService] = useCreateCountryService({ airlinecode: '', countrycode: '', countryname: '' });
  const [createCityService] = useCreateCityService({ airlinecode: '', citycode: '', cityname: '', countrycode: '' });

  // Cascade operations
  const { cascadeDeleteCountry } = useCascadeDeleteCountry();
  const { cascadeDeleteCity } = useCascadeDeleteCity();
  const { bulkCreateLocation } = useBulkCreateLocation();

  // Extract data from GraphQL responses
  const countries: Country[] = countriesData?.getCountries?.data || [];
  const cities: City[] = citiesData?.getCities?.data || [];
  const airports: Airport[] = airportsData?.getAirports?.data || [];

  // Create dropdown options using domain service
  const countryOptions = useMemo(() => createCountryOptions(countries), [countries]);
  const cityOptions = useMemo(() => createCityOptions(cities), [cities]);
  const airportOptions = useMemo(() => createAirportOptions(airports), [airports]);

  // Combined options object for hierarchical functionality
  const options = useMemo(() => ({
    countrycode: countryOptions,
    citycode: cityOptions,
    airportcode: airportOptions,
  }), [countryOptions, cityOptions, airportOptions]);

  // Process hierarchy data when cities change
  useEffect(() => {
    const processedHierarchy = processLocationHierarchyData(cities);
    setHierarchyData(processedHierarchy);
    hierarchyDataRef.current = processedHierarchy;
  }, [cities]);

  // Transform airports data for table display
  const tableData = useMemo(() => {
    return transformAirportsToTableData(airports, searchTerm);
  }, [airports, searchTerm]);

  // Loading state
  const loading = countriesLoading || citiesLoading || airportsLoading;

  // Refresh all data — fires all three GET queries simultaneously.
  // Used as a fire-and-forget at the end of saveLocationRow.
  // For hierarchy entity saves (handleSaveHierarchyEntity), refetchQueries +
  // awaitRefetchQueries on the mutation itself is used instead for guaranteed sync refresh.
  const refetchAllData = useCallback(() => {
    refetchCountries();
    refetchCities();
    refetchAirports();
  }, [refetchCountries, refetchCities, refetchAirports]);

  const handleSaveRow = useCallback(async (id: string, row: any, hierarchyDataFromTable?: any) => {
    // Capture editing context BEFORE any mutation or refetch.
    // handleSaveHierarchyEntity reads from this ref to get pre-refetch country/city data.
    editingContextRef.current = { row, countries, cities, airports };
    return saveLocationRow(id, row, hierarchyDataFromTable, {
      cities, countries, airports, airlinecode, hierarchyData, hierarchyDataRef,
      createCountryService, createCityService, createAirport, updateAirport,
      refetchCountries, refetchCities, refetchAllData,
    });
  }, [
    cities, countries, airports, airlinecode, hierarchyData,
    createCountryService, createCityService, createAirport, updateAirport,
    refetchCountries, refetchCities, refetchAllData,
  ]);

  // Delete row handler — single airport uses array with one element
  const handleDeleteRow = useCallback(async (id: string) => {
    try {
      await deleteAirport({
        variables: {
          input: {
            airportcodes: [id.trim()],
            airlinecode,
          },
        },
      });
      refetchAllData();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message ||
        err.networkError?.message ||
        err.message ||
        'Delete failed';
      throw new Error(errorMessage);
    }
  }, [deleteAirport, refetchAllData, airlinecode]);

  // Bulk delete handler — sends all selected codes in a single API call
  const handleBulkDeleteRows = useCallback(async (ids: string[]) => {
    try {
      await deleteAirport({
        variables: {
          input: {
            airportcodes: ids.map(id => id.trim()),
            airlinecode,
          },
        },
      });
      refetchAllData();
    } catch (err: any) {
      const errorMessage = err.graphQLErrors?.[0]?.message ||
        err.networkError?.message ||
        err.message ||
        'Bulk delete failed';
      throw new Error(errorMessage);
    }
  }, [deleteAirport, refetchAllData, airlinecode]);

  const handleUpdateOptions = useCallback(async (fieldKey: string, newOption: { value: string; label: string }) => {
    updateLocationOptions(fieldKey, newOption as any, { hierarchyDataRef, setHierarchyData });
  }, []);

  // Handle save of hierarchical entity (country/city) from offcanvas edit panel.
  // newData  = values the user typed (new)
  // oldData  = values when the offcanvas opened (original) — passed by design system v2+
  //            Falls back to editingContextRef row data for older design system versions.
  const handleSaveHierarchyEntity = useCallback(async (
    fieldKey: string,
    newData: Record<string, string>,
    oldData?: Record<string, string>,
  ) => {
    if (fieldKey === 'countrycode') {
      // Use oldData (original values) for existingData so the API can find the record,
      // even when the user changes the countrycode itself.
      const originalCode = oldData?.countrycode ?? editingContextRef.current.row?.countrycode ?? newData.countrycode;
      const originalName = oldData?.countryname ?? editingContextRef.current.row?.countryname;
      // awaitRefetchQueries: true ensures the table only re-renders once all three
      // GET queries return fresh data — no stale city/airport codes in the table.
      await updateCountry({
        variables: {
          existingData: { countrycode: originalCode, countryname: originalName, airlinecode },
          input: { countrycode: newData.countrycode, countryname: newData.countryname, airlinecode },
        },
        refetchQueries: [
          { query: GET_COUNTRIES, variables: { airlinecode } },
          { query: GET_CITIES, variables: { airlinecode } },
          { query: GET_AIRPORTS, variables: { airlinecode } },
        ],
        awaitRefetchQueries: true,
      });
    } else if (fieldKey === 'citycode') {
      // For city: originalCode identifies the record; countrycode comes from the snapshot
      // (the city's country association does not change when editing the city name/code).
      const originalCode = oldData?.citycode ?? editingContextRef.current.row?.citycode ?? newData.citycode;
      const originalName = oldData?.cityname ?? editingContextRef.current.row?.cityname;
      const citiesSnapshot = editingContextRef.current.cities;
      const existingCity = citiesSnapshot.find(c => c.citycode === originalCode)
        ?? citiesSnapshot.find(c => c.citycode.toLowerCase() === originalCode.toLowerCase());
      // Use the row's countrycode (the new value from the form) as priority.
      // If updateCountry already ran before updateCity (which is the call order when both
      // country + city codes change), the old countrycode no longer exists in the backend.
      // row.countrycode reflects the user's latest intent (e.g. 'YY' after XX→YY rename).
      // Fall back to the snapshot city's countrycode for the case where only city changes.
      const countrycode = editingContextRef.current.row?.countrycode
        ?? existingCity?.country?.countrycode;
      await updateCity({
        variables: {
          existingData: { citycode: originalCode, cityname: originalName, airlinecode },
          input: { citycode: newData.citycode, cityname: newData.cityname, countrycode, airlinecode },
        },
        refetchQueries: [
          { query: GET_COUNTRIES, variables: { airlinecode } },
          { query: GET_CITIES, variables: { airlinecode } },
          { query: GET_AIRPORTS, variables: { airlinecode } },
        ],
        awaitRefetchQueries: true,
      });

      // After renaming the city (XXX→ZZZ), explicitly update the airport's citycode to ZZZ.
      // The backend cascade (city rename → airport.citycode) may not finish before our
      // refetch fires, causing getAirports to still return the old citycode.
      // Identifying by airportcode+airlinecode only avoids a citycode mismatch in existingData
      // regardless of whether the backend has already cascaded the rename.
      // awaitRefetchQueries: true ensures all three GET queries complete before
      // the promise resolves — table shows correct data immediately.
      const airportcode = editingContextRef.current.row?.airportcode;
      if (airportcode) {
        await updateAirport({
          variables: {
            existingData: { airportcode, airlinecode },
            input: {
              airportcode,
              airportname: editingContextRef.current.row?.airportname,
              citycode: newData.citycode,
              airlinecode,
              is_active: typeof editingContextRef.current.row?.isactive === 'boolean'
                ? editingContextRef.current.row.isactive
                : true,
            },
          },
          refetchQueries: [
            { query: GET_COUNTRIES, variables: { airlinecode } },
            { query: GET_CITIES, variables: { airlinecode } },
            { query: GET_AIRPORTS, variables: { airlinecode } },
          ],
          awaitRefetchQueries: true,
        });
      } else {
        // No airport to update (edge case) — still need to refresh all data.
        refetchAllData();
      }
    }
  }, [airlinecode, updateCountry, updateCity, updateAirport, refetchAllData]);

  // Handle column filter changes
  const handleColumnFilterChange = useCallback((columnKey: string, value: string) => {
    if (columnKey === 'search' || columnKey === 'global') {
      setSearchTerm(value);
    }
  }, []);

  return {
    // Data
    countries,
    cities,
    airports,
    tableData,
    options,
    
    // State
    searchTerm,
    loading,
    
    // Handlers
    handleSaveRow,
    handleDeleteRow,
    handleBulkDeleteRows,
    handleUpdateOptions,
    handleColumnFilterChange,
    refetchAllData,
    
    // Mutations for external use
    createAirport,
    bulkCreateLocation,
    handleSaveHierarchyEntity,
  };
}
