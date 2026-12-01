import { Country, City, Airport } from "../types";

/**
 * Utility functions for Location hierarchical data management
 */

// === DATA FILTERING UTILITIES ===

/**
 * Filter cities by country code
 */
export const getCitiesByCountry = (cities: City[], countrycode: string): City[] => {
  return cities.filter(city => city.country?.countrycode === countrycode);
};

/**
 * Filter airports by city code
 */
export const getAirportsByCity = (airports: Airport[], citycode: string): Airport[] => {
  return airports.filter(airport => airport.city?.citycode === citycode);
};

/**
 * Filter airports by country code (through city relationship)
 */
export const getAirportsByCountry = (airports: Airport[], countrycode: string): Airport[] => {
  return airports.filter(airport => airport.city?.country?.countrycode === countrycode);
};

/**
 * Get all airports for multiple cities
 */
export const getAirportsForCities = (airports: Airport[], citycodes: string[]): Airport[] => {
  return airports.filter(airport => 
    airport.city?.citycode && citycodes.includes(airport.city.citycode)
  );
};

// === HIERARCHICAL STRUCTURE UTILITIES ===

/**
 * Build hierarchical location structure: Country -> Cities -> Airports
 */
export interface LocationHierarchy {
  country: Country;
  cities: {
    city: City;
    airports: Airport[];
  }[];
}

export const buildLocationHierarchy = (
  countries: Country[],
  cities: City[],
  airports: Airport[]
): LocationHierarchy[] => {
  return countries.map(country => ({
    country,
    cities: getCitiesByCountry(cities, country.countrycode).map(city => ({
      city,
      airports: getAirportsByCity(airports, city.citycode)
    }))
  }));
};

/**
 * Get flattened location data with full hierarchy info
 */
export interface FlatLocationData {
  countrycode: string;
  countryname: string;
  citycode?: string;
  cityname?: string;
  airportcode?: string;
  airportname?: string;
  type: 'country' | 'city' | 'airport';
  parentCountry?: string;
  parentCity?: string;
  hasChildren: boolean;
  childrenCount: number;
}

export const getFlatLocationData = (
  countries: Country[],
  cities: City[],
  airports: Airport[]
): FlatLocationData[] => {
  const flatData: FlatLocationData[] = [];

  countries.forEach(country => {
    const countryCities = getCitiesByCountry(cities, country.countrycode);
    const countryAirports = getAirportsByCountry(airports, country.countrycode);
    
    // Add country
    flatData.push({
      countrycode: country.countrycode,
      countryname: country.countryname,
      type: 'country',
      hasChildren: countryCities.length > 0,
      childrenCount: countryCities.length + countryAirports.length
    });

    // Add cities for this country
    countryCities.forEach(city => {
      const cityAirports = getAirportsByCity(airports, city.citycode);
      
      flatData.push({
        countrycode: country.countrycode,
        countryname: country.countryname,
        citycode: city.citycode,
        cityname: city.cityname,
        type: 'city',
        parentCountry: country.countrycode,
        hasChildren: cityAirports.length > 0,
        childrenCount: cityAirports.length
      });

      // Add airports for this city
      cityAirports.forEach(airport => {
        flatData.push({
          countrycode: country.countrycode,
          countryname: country.countryname,
          citycode: city.citycode,
          cityname: city.cityname,
          airportcode: airport.airportcode,
          airportname: airport.airportname,
          type: 'airport',
          parentCountry: country.countrycode,
          parentCity: city.citycode,
          hasChildren: false,
          childrenCount: 0
        });
      });
    });
  });

  return flatData;
};

// === VALIDATION UTILITIES ===

/**
 * Validate if a country can be deleted (check for dependent cities/airports)
 */
export const canDeleteCountry = (
  countrycode: string,
  cities: City[],
  airports: Airport[]
): { canDelete: boolean; dependentCities: number; dependentAirports: number } => {
  const dependentCities = getCitiesByCountry(cities, countrycode);
  const dependentAirports = getAirportsByCountry(airports, countrycode);
  
  return {
    canDelete: true, // We support cascade delete
    dependentCities: dependentCities.length,
    dependentAirports: dependentAirports.length
  };
};

/**
 * Validate if a city can be deleted (check for dependent airports)
 */
export const canDeleteCity = (
  citycode: string,
  airports: Airport[]
): { canDelete: boolean; dependentAirports: number } => {
  const dependentAirports = getAirportsByCity(airports, citycode);
  
  return {
    canDelete: true, // We support cascade delete
    dependentAirports: dependentAirports.length
  };
};

// === SEARCH AND FILTER UTILITIES ===

/**
 * Search locations by text across all levels
 */
export const searchLocations = (
  countries: Country[],
  cities: City[],
  airports: Airport[],
  searchTerm: string
): {
  countries: Country[];
  cities: City[];
  airports: Airport[];
} => {
  const term = searchTerm.toLowerCase();
  
  return {
    countries: countries.filter(country =>
      country.countrycode.toLowerCase().includes(term) ||
      country.countryname.toLowerCase().includes(term)
    ),
    cities: cities.filter(city =>
      city.citycode.toLowerCase().includes(term) ||
      city.cityname.toLowerCase().includes(term) ||
      city.country?.countryname.toLowerCase().includes(term)
    ),
    airports: airports.filter(airport =>
      airport.airportcode.toLowerCase().includes(term) ||
      airport.airportname.toLowerCase().includes(term) ||
      airport.city?.cityname.toLowerCase().includes(term) ||
      airport.city?.country?.countryname.toLowerCase().includes(term)
    )
  };
};

// === DROPDOWN/SELECT UTILITIES ===

/**
 * Get countries formatted for dropdown selection
 */
export const getCountryOptions = (countries: Country[]) => {
  return countries.map(country => ({
    value: country.countrycode,
    label: `${country.countryname} (${country.countrycode})`,
    country: country
  }));
};

/**
 * Get cities formatted for dropdown selection (filtered by country)
 */
export const getCityOptions = (cities: City[], selectedCountryCode?: string) => {
  const filteredCities = selectedCountryCode 
    ? getCitiesByCountry(cities, selectedCountryCode)
    : cities;
    
  return filteredCities.map(city => ({
    value: city.citycode,
    label: `${city.cityname} (${city.citycode})`,
    city: city,
    countrycode: city.country?.countrycode
  }));
};

/**
 * Get airports formatted for dropdown selection (filtered by city)
 */
export const getAirportOptions = (airports: Airport[], selectedCityCode?: string) => {
  const filteredAirports = selectedCityCode 
    ? getAirportsByCity(airports, selectedCityCode)
    : airports;
    
  return filteredAirports.map(airport => ({
    value: airport.airportcode,
    label: `${airport.airportname} (${airport.airportcode})`,
    airport: airport,
    citycode: airport.city?.citycode,
    countrycode: airport.city?.country?.countrycode
  }));
};

// === EXCEL/CSV EXPORT UTILITIES ===

/**
 * Prepare data for Excel export with full hierarchy
 */
export const prepareLocationDataForExport = (
  countries: Country[],
  cities: City[],
  airports: Airport[]
) => {
  const exportData: any[] = [];
  
  countries.forEach(country => {
    const countryCities = getCitiesByCountry(cities, country.countrycode);
    
    if (countryCities.length === 0) {
      // Country with no cities
      exportData.push({
        countrycode: country.countrycode,
        countryname: country.countryname,
        citycode: '',
        cityname: '',
        airportcode: '',
        airportname: '',
        type: 'country'
      });
    } else {
      countryCities.forEach(city => {
        const cityAirports = getAirportsByCity(airports, city.citycode);
        
        if (cityAirports.length === 0) {
          // City with no airports
          exportData.push({
            countrycode: country.countrycode,
            countryname: country.countryname,
            citycode: city.citycode,
            cityname: city.cityname,
            airportcode: '',
            airportname: '',
            type: 'city'
          });
        } else {
          cityAirports.forEach(airport => {
            // Full hierarchy
            exportData.push({
              countrycode: country.countrycode,
              countryname: country.countryname,
              citycode: city.citycode,
              cityname: city.cityname,
              airportcode: airport.airportcode,
              airportname: airport.airportname,
              type: 'airport'
            });
          });
        }
      });
    }
  });
  
  return exportData;
};

/**
 * Prepare separate exports for each level
 */
export const prepareLocationExportsByLevel = (
  countries: Country[],
  cities: City[],
  airports: Airport[]
) => {
  return {
    countries: countries.map(country => ({
      countrycode: country.countrycode,
      countryname: country.countryname,
      airlinecode: country.airline?.airlinecode
    })),
    cities: cities.map(city => ({
      citycode: city.citycode,
      cityname: city.cityname,
      countrycode: city.country?.countrycode,
      countryname: city.country?.countryname,
      airlinecode: city.airline?.airlinecode
    })),
    airports: airports.map(airport => ({
      airportcode: airport.airportcode,
      airportname: airport.airportname,
      citycode: airport.city?.citycode,
      cityname: airport.city?.cityname,
      countrycode: airport.city?.country?.countrycode,
      countryname: airport.city?.country?.countryname,
      airlinecode: airport.airline?.airlinecode
    }))
  };
};

// === RELATIONSHIP UTILITIES ===

/**
 * Find parent country for a city
 */
export const findParentCountry = (citycode: string, cities: City[], countries: Country[]): Country | undefined => {
  const city = cities.find(c => c.citycode === citycode);
  if (!city?.country?.countrycode) return undefined;
  
  return countries.find(country => country.countrycode === city.country.countrycode);
};

/**
 * Find parent city for an airport
 */
export const findParentCity = (airportcode: string, airports: Airport[], cities: City[]): City | undefined => {
  const airport = airports.find(a => a.airportcode === airportcode);
  if (!airport?.city?.citycode) return undefined;
  
  return cities.find(city => city.citycode === airport.city.citycode);
};

/**
 * Get full hierarchy path for an airport (Country > City > Airport)
 */
export const getAirportHierarchyPath = (
  airportcode: string,
  airports: Airport[],
  cities: City[],
  countries: Country[]
): { country?: Country; city?: City; airport?: Airport } => {
  const airport = airports.find(a => a.airportcode === airportcode);
  if (!airport) return {};
  
  const city = findParentCity(airportcode, airports, cities);
  const country = city ? findParentCountry(city.citycode, cities, countries) : undefined;
  
  return { country, city, airport };
};

// === CONSTANTS ===

export const LOCATION_TYPES = {
  COUNTRY: 'country',
  CITY: 'city',
  AIRPORT: 'airport'
} as const;

export const LOCATION_EXPORT_COLUMNS = {
  FULL_HIERARCHY: [
    { key: 'countrycode', header: 'Country Code' },
    { key: 'countryname', header: 'Country Name' },
    { key: 'citycode', header: 'City Code' },
    { key: 'cityname', header: 'City Name' },
    { key: 'airportcode', header: 'Airport Code' },
    { key: 'airportname', header: 'Airport Name' },
    { key: 'type', header: 'Type' }
  ],
  COUNTRIES_ONLY: [
    { key: 'countrycode', header: 'Country Code' },
    { key: 'countryname', header: 'Country Name' },
    { key: 'airlinecode', header: 'Airline Code' }
  ],
  CITIES_ONLY: [
    { key: 'citycode', header: 'City Code' },
    { key: 'cityname', header: 'City Name' },
    { key: 'countrycode', header: 'Country Code' },
    { key: 'countryname', header: 'Country Name' },
    { key: 'airlinecode', header: 'Airline Code' }
  ],
  AIRPORTS_ONLY: [
    { key: 'airportcode', header: 'Airport Code' },
    { key: 'airportname', header: 'Airport Name' },
    { key: 'citycode', header: 'City Code' },
    { key: 'cityname', header: 'City Name' },
    { key: 'countrycode', header: 'Country Code' },
    { key: 'countryname', header: 'Country Name' },
    { key: 'airlinecode', header: 'Airline Code' }
  ]
};

// === TABLE DISPLAY UTILITIES ===

/**
 * Format location data for table display with hierarchy indicators
 */
export const formatLocationDataForTable = (
  countries: Country[],
  cities: City[],
  airports: Airport[]
) => {
  const tableData: any[] = [];
  
  countries.forEach(country => {
    // Add country row
    tableData.push({
      id: `country-${country.countrycode}`,
      type: 'country',
      level: 0,
      countrycode: country.countrycode,
      countryname: country.countryname,
      citycode: '',
      cityname: '',
      airportcode: '',
      airportname: '',
      displayName: country.countryname,
      hasChildren: getCitiesByCountry(cities, country.countrycode).length > 0
    });
    
    // Add cities for this country
    const countryCities = getCitiesByCountry(cities, country.countrycode);
    countryCities.forEach(city => {
      tableData.push({
        id: `city-${city.citycode}`,
        type: 'city',
        level: 1,
        countrycode: country.countrycode,
        countryname: country.countryname,
        citycode: city.citycode,
        cityname: city.cityname,
        airportcode: '',
        airportname: '',
        displayName: `└ ${city.cityname}`,
        hasChildren: getAirportsByCity(airports, city.citycode).length > 0
      });
      
      // Add airports for this city
      const cityAirports = getAirportsByCity(airports, city.citycode);
      cityAirports.forEach(airport => {
        tableData.push({
          id: `airport-${airport.airportcode}`,
          type: 'airport',
          level: 2,
          countrycode: country.countrycode,
          countryname: country.countryname,
          citycode: city.citycode,
          cityname: city.cityname,
          airportcode: airport.airportcode,
          airportname: airport.airportname,
          displayName: `  └ ${airport.airportname}`,
          hasChildren: false
        });
      });
    });
  });
  
  return tableData;
};