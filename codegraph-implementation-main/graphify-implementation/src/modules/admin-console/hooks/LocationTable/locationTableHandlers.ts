import { MutableRefObject } from 'react';
import type { Country, City, Airport } from 'src/shared/services/appconfig/types';
import {
  extractCodeFromLabel,
  validateAirportRow,
  buildCountryInput,
  buildCityInput,
  buildDeleteAirportInput,
} from '../../utils/LocationTable';

export interface SaveRowContext {
  cities: City[];
  countries: Country[];
  airports: Airport[];
  airlinecode: string;
  hierarchyData: any;
  hierarchyDataRef: MutableRefObject<any>;
  createCountryService: (opts: any) => Promise<any>;
  createCityService: (opts: any) => Promise<any>;
  createAirport: (opts: any) => Promise<any>;
  updateAirport: (opts: any) => Promise<any>;
  refetchCountries: () => void;
  refetchCities: () => void;
  refetchAllData: () => void;
}

export async function saveLocationRow(
  id: string,
  row: any,
  hierarchyDataFromTable: any,
  ctx: SaveRowContext,
): Promise<void> {
  try {
    const airportcode = row.airportcode?.trim();
    const airportname = row.airportname?.trim();

    let citycode = row.citycode?.trim();
    let cityname = row.cityname?.trim();
    let countrycode = row.countrycode?.trim();
    let countryname = row.countryname?.trim();

    // Resolve names from table hierarchy data
    if (hierarchyDataFromTable) {
      if (countrycode && !countryname) {
        const h = hierarchyDataFromTable[countrycode];
        if (h?.name) countryname = h.name;
      }
      if (citycode && !cityname) {
        const h = hierarchyDataFromTable[citycode];
        if (h?.name) cityname = h.name;
      }
    }

    // Resolve names from stored hierarchy data
    if (countrycode && !countryname) {
      const h = ctx.hierarchyDataRef.current[`country_${countrycode}`] || ctx.hierarchyData[`country_${countrycode}`];
      if (h) countryname = h.name;
    }
    if (citycode && !cityname) {
      const h = ctx.hierarchyDataRef.current[`city_${citycode}`] || ctx.hierarchyData[`city_${citycode}`];
      if (h) cityname = h.name;
    }

    // Extract code/name from "Name (CODE)" format
    if (citycode?.includes('(') && citycode.includes(')')) {
      const { name, code } = extractCodeFromLabel(citycode);
      cityname = cityname || name;
      citycode = code;
    }
    if (countrycode?.includes('(') && countrycode.includes(')')) {
      const { name, code } = extractCodeFromLabel(countrycode);
      countryname = countryname || name;
      countrycode = code;
    }

    const validation = validateAirportRow({ airportcode, airportname });
    if (!validation.valid) throw new Error(validation.errors.join(', '));

    // Look up the existing airport FIRST — used as fallback when the user renames
    // a city/country via the offcanvas "Edit City"/"Edit Country" pencil.
    // In that case the new code doesn't exist in the local list yet, so we keep
    // the airport on its current city and let onSaveHierarchyEntity do the rename.
    const existingAirport = ctx.airports.find((a) => a.airportcode === id) || null;

    // Scenario 1: existing city
    let existingCity = null;
    if (citycode) {
      existingCity = ctx.cities.find((c) => c.citycode === citycode) || null;

      // If the new citycode isn't in the list AND we're editing an existing airport,
      // the user is renaming the city (not creating a brand-new one).
      // Use the airport's current city so saveLocationRow doesn't create a duplicate.
      // onSaveHierarchyEntity will rename the city entity afterward.
      if (!existingCity && existingAirport?.city?.citycode) {
        existingCity = ctx.cities.find((c) => c.citycode === existingAirport.city!.citycode) || null;
      }

      if (existingCity) {
        citycode = existingCity.citycode;
        cityname = existingCity.cityname;
        countrycode = existingCity.country?.countrycode;
        countryname = existingCity.country?.countryname;
      }
    }

    // Scenarios 2 & 3: new city
    if (!existingCity) {
      if (!citycode) throw new Error('City Code is required when creating new city');
      if (!cityname) cityname = citycode;

      let existingCountry = countrycode
        ? ctx.countries.find((c) => c.countrycode === countrycode) || null
        : null;

      // Scenario 3: create new country
      if (!existingCountry) {
        if (!countrycode) throw new Error('Country Code is required when creating new country');
        if (!countryname) countryname = countrycode;
        await ctx.createCountryService({
          variables: { input: buildCountryInput(countrycode, countryname, ctx.airlinecode) },
        });
        await ctx.refetchCountries();
      } else {
        countrycode = existingCountry.countrycode;
        countryname = existingCountry.countryname;
      }

      await ctx.createCityService({
        variables: { input: buildCityInput(citycode, cityname, countrycode, ctx.airlinecode) },
      });
      await ctx.refetchCities();
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Update or create airport (existingAirport already resolved above)
    if (existingAirport) {
      await ctx.updateAirport({
        variables: {
          existingData: {
            airportcode: existingAirport.airportcode,
            airportname: existingAirport.airportname,
            citycode: existingAirport.city?.citycode,
            airlinecode: ctx.airlinecode,
            is_active: existingAirport.is_active,
          },
          input: {
            airportcode,
            airportname,
            citycode,
            airlinecode: ctx.airlinecode,
            is_active: typeof row.isactive === 'boolean' ? row.isactive : true,
          },
        },
      });
    } else {
      await ctx.createAirport({
        variables: {
          input: {
            airportcode,
            airportname,
            citycode,
            airlinecode: ctx.airlinecode,
            is_active: typeof row.isactive === 'boolean' ? row.isactive : true,
          },
        },
      });
    }

    ctx.refetchAllData();
  } catch (err: any) {
    const msg =
      err.graphQLErrors?.[0]?.message ||
      err.networkError?.message ||
      err.message ||
      'Save failed';
    throw new Error(msg);
  }
}

export interface UpdateOptionsContext {
  hierarchyDataRef: MutableRefObject<any>;
  setHierarchyData: (updater: (prev: any) => any) => void;
}

export function updateLocationOptions(
  fieldKey: string,
  newOptions: any[],
  ctx: UpdateOptionsContext,
): void {
  if (fieldKey === 'countrycode' && newOptions) {
    const newCountry = Array.isArray(newOptions) ? newOptions[newOptions.length - 1] : newOptions;
    if (newCountry && (newCountry.value || newCountry.code) && (newCountry.label || newCountry.name)) {
      const key = `country_${newCountry.value || newCountry.code}`;
      const data = { code: newCountry.value || newCountry.code, name: newCountry.label || newCountry.name };
      ctx.hierarchyDataRef.current = { ...ctx.hierarchyDataRef.current, [key]: data };
      ctx.setHierarchyData((prev: any) => ({ ...prev, [key]: data }));
    }
  } else if (fieldKey === 'citycode' && newOptions) {
    const newCity = Array.isArray(newOptions) ? newOptions[newOptions.length - 1] : newOptions;
    if (newCity && (newCity.value || newCity.code) && (newCity.label || newCity.name)) {
      const key = `city_${newCity.value || newCity.code}`;
      const data = {
        code: newCity.value || newCity.code,
        name: newCity.label || newCity.name,
        parentValue: newCity.parentValue || newCity.parentCode,
      };
      ctx.hierarchyDataRef.current = { ...ctx.hierarchyDataRef.current, [key]: data };
      ctx.setHierarchyData((prev: any) => ({ ...prev, [key]: data }));
    }
  }
}
