"use client";

import { useState, useEffect , useRef } from "react";
import { useGlobalStore } from "@/common/store/globalStore";
import { type Country } from "@/shared/services/searchPanel";
import { InputField } from "@nevioservicecenter/design-system";
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { LocationAutoCompleteProps } from "../../models/flight-search.model";
import { fieldMiddleWare } from "@/shared/services/middleware";

// Resolve airport code to "CityName (AirportCode)" display string
const resolveDisplayValue = (code: string, countries: Country[]): string => {
  if (!code || !countries.length) return code;
  const upper = code.trim().toUpperCase();

  // 1) Direct airport code lookup
  for (const country of countries) {
    for (const city of country.cities) {
      for (const airport of city.airports) {
        if (airport.airportcode.toUpperCase() === upper) {
          return `${city.cityname} (${airport.airportcode})`;
        }
      }
    }
  }

  // 2) If payload stored city code for an ALL-airport selection, restore UI as "CityName (ALL)"
  for (const country of countries) {
    for (const city of country.cities) {
      if (city.citycode.toUpperCase() !== upper) continue;
      const allAirport = city.airports.find(
        (airport) => airport.airportcode.toUpperCase() === "ALL",
      );
      if (allAirport) {
        return `${city.cityname} (${allAirport.airportcode})`;
      }
    }
  }

  return code;
};



export default function LocationAutocomplete({
  value,
  onChange,
  placeholder = "e.g. LHR",
  label,
  className = "",
  testId,
  hasError = false,
  disabled = false,
  isEnable = true,
  isRequired = true,
  isVisible = true,
  componentUI_ID,
  featureUI_ID,
  fieldUI_ID,
  requiredFieldColor,
}: LocationAutoCompleteProps & { requiredFieldColor?: string }) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [displayValue, setDisplayValue] = useState("");
  const [inputError, setInputError] = useState<string | undefined>();
  const isSelectedRef = useRef(false);
  const isExternalUpdateRef = useRef(true);

  useEffect(() => {
    if (!isExternalUpdateRef.current) {
      isExternalUpdateRef.current = true;
      return;
    }
    if (!value) {
      // Always clear when value is explicitly set to empty (e.g., clear button)
      setDisplayValue("");
      setInputError(undefined);
      isSelectedRef.current = false;
      return;
    }
    if (countries.length > 0) {
      setDisplayValue(resolveDisplayValue(value, countries));
      isSelectedRef.current = true;
    }
  }, [value, countries]);

  // Get cached search panel data from store
  const {
    searchPanelData,
    isSearchPanelLoaded,
    featureMapping,
    isFeatureMappingLoaded,
  } = useGlobalStore();

  // Calculate field states reactively when feature mapping changes
  const isFieldEnabled =
    featureMapping && featureUI_ID && componentUI_ID && fieldUI_ID
      ? fieldMiddleWare.isEnabled(
          featureUI_ID,
          componentUI_ID,
          fieldUI_ID,
          isEnable,
        )
      : isEnable;

  const isFieldRequired =
    featureMapping && featureUI_ID && componentUI_ID && fieldUI_ID
      ? fieldMiddleWare.isRequired(
          featureUI_ID,
          componentUI_ID,
          fieldUI_ID,
          isRequired,
        )
      : isRequired;

  const isFieldVisible =
    featureMapping && featureUI_ID && componentUI_ID && fieldUI_ID
      ? fieldMiddleWare.isVisible(
          featureUI_ID,
          componentUI_ID,
          fieldUI_ID,
          isVisible,
        )
      : isVisible;

  // Final disabled state combines loading, parent disabled prop, and feature mapping
  const finalDisabled = isLoading || !isFieldEnabled || disabled;

  // Use cached data when available
  useEffect(() => {
    if (isSearchPanelLoaded && searchPanelData?.countries) {
      setCountries(searchPanelData.countries);
      setIsLoading(false);
    }
  }, [isSearchPanelLoaded, searchPanelData]);

  // Filter function for searchable-dropdown with priority-based search
  const filterFunction = (input: string) => {
    const searchText = input.toLowerCase().trim();
    if (!searchText) return [];
    if (isSelectedRef.current && input === displayValue && displayValue.includes('(')) return [];

    const cityAndAirportCodeMatches: any[] = [];
    const cityCodeExactMatches: any[] = [];
    const airportCodeExactMatches: any[] = [];
    const cityCodeStartsWithMatches: any[] = [];
    const airportCodeStartsWithMatches: any[] = [];
    const cityNameStartsWithMatches: any[] = [];
    const airportNameStartsWithMatches: any[] = [];

    countries.forEach((country) => {
      const countryNameLower = country.countryname.toLowerCase();
      const countryCodeLower = country.countrycode.toLowerCase();

      country.cities.forEach((city) => {
        const cityNameLower = city.cityname.toLowerCase();
        const cityCodeLower = city.citycode.toLowerCase();

        city.airports.forEach((airport) => {
          const airportNameLower = airport.airportname.toLowerCase();
          const airportCodeLower = airport.airportcode.toLowerCase();
          const normalizedAirportCode = airport.airportcode.toUpperCase();
          const normalizedCityCode = city.citycode.toUpperCase();
          const payloadCode =
            normalizedAirportCode === "ALL"
              ? normalizedCityCode
              : normalizedAirportCode;

          const resultObj = {
            label: `${city.cityname} (${city?.citycode})- ${airport.airportname} (${airport.airportcode}), ${country.countrycode}`,
            code: normalizedAirportCode,
            payloadCode,
            cityCode: normalizedCityCode,
            cityName: city.cityname,
            countryCode: country.countrycode,
            uniqueKey: `${normalizedCityCode}-${normalizedAirportCode}`,
          };

          // in strict priority order 
          if (cityCodeLower === searchText && airportCodeLower === searchText) {
            cityAndAirportCodeMatches.push(resultObj);
          } else if (cityCodeLower === searchText) {
            cityCodeExactMatches.push(resultObj);
          } else if (airportCodeLower === searchText) {
            airportCodeExactMatches.push(resultObj);
          } else if (cityCodeLower.startsWith(searchText)) {
            cityCodeStartsWithMatches.push(resultObj);
          } else if (airportCodeLower.startsWith(searchText)) {
            airportCodeStartsWithMatches.push(resultObj);
          } else if (cityNameLower.startsWith(searchText)) {
            cityNameStartsWithMatches.push(resultObj);
          } else if (airportNameLower.startsWith(searchText)) {
            airportNameStartsWithMatches.push(resultObj);
          }
        });
      });
    });

    // Combine results in priority order and remove duplicates
    const allMatches = [
      ...cityAndAirportCodeMatches.sort((a, b) => a.code.localeCompare(b.code)),
      ...cityCodeExactMatches.sort((a, b) => a.code.localeCompare(b.code)),
      ...airportCodeExactMatches.sort((a, b) => a.code.localeCompare(b.code)),
      ...cityCodeStartsWithMatches.sort((a, b) => a.cityCode.localeCompare(b.cityCode) || a.code.localeCompare(b.code)),
      ...airportCodeStartsWithMatches.sort((a, b) => a.code.localeCompare(b.code)),
      ...cityNameStartsWithMatches.sort((a, b) => a.cityName.localeCompare(b.cityName) || a.code.localeCompare(b.code)),
      ...airportNameStartsWithMatches.sort((a, b) => a.cityName.localeCompare(b.cityName) || a.code.localeCompare(b.code)),
    ];

    // Remove duplicates based on airport code
    const uniqueMatches = allMatches.filter(
      (match, index, arr) =>
        arr.findIndex((m) => m.uniqueKey === match.uniqueKey) === index,
    );

    return uniqueMatches.slice(0, 25);
  };

  // When user selects an option, show "CityName (AirportCode)" in input but pass only airport code
  const handleDropdownChange = (selected: any) => {
    // Check if selected is an object (from dropdown selection) or string (from typing)
    if (typeof selected === 'object' && selected !== null) {
      // Direct selection from dropdown - use the stored metadata
      isSelectedRef.current = true;
      isExternalUpdateRef.current = false;
      setDisplayValue(`${selected.cityName} (${selected.code})`);
      setInputError(undefined);
      onChange((selected.payloadCode || selected.code).toUpperCase());
      return;
    }

    const selectedText = String(selected ?? "");

    const match = selectedText.match(/^(.+?)\s*\((.+?)\)\s*-\s*.+?\(([A-Z0-9]+)\)(?:,\s*([A-Z]+))?/i);
    if (match) {
      const airportCode = match[3].toUpperCase();
      const cityCode = match[2].trim().toUpperCase();
      const payloadCode = airportCode === "ALL" ? cityCode : airportCode;
      isSelectedRef.current = true;
      isExternalUpdateRef.current = false;
      setDisplayValue(`${match[1].trim()} (${airportCode})`);
      setInputError(undefined);
      onChange(payloadCode);
    } else {
      isSelectedRef.current = false;
      isExternalUpdateRef.current = false;
      setDisplayValue(selectedText);
      setInputError(undefined);
      // Do not keep the previously selected airport while the user clears
      // or edits the visible value without selecting a new airport.
      onChange("");
    }
  };

  // Handle Tab-out: auto-select first match.
  const validateSelection = () => {
    if (!displayValue) {
      setInputError(undefined);
      return;
    }

    if (isSelectedRef.current) {
      setInputError(undefined);
      return;
    }

    const firstMatch = filterFunction(displayValue)[0];
    if (firstMatch) {
      isSelectedRef.current = true;
      isExternalUpdateRef.current = false;
      setDisplayValue(`${firstMatch.cityName} (${firstMatch.code})`);
      onChange((firstMatch.payloadCode || firstMatch.code).toUpperCase());
      setInputError(undefined);
      return;
    }

    setInputError("Please select a location from the list");
  };

  return (
    <div className={className} onKeyDown={(e) => e.key === 'Tab' && validateSelection()}>
      <InputField
        type="searchable-dropdown"
        label={label || ""}
        value={displayValue}
        placeholder={isLoading ? "Loading airports..." : placeholder}
        onChange={handleDropdownChange}
        required={isFieldRequired}
        requiredFieldColor={themeVars.color.primary3}
        disabled={finalDisabled}
        error={inputError}
        size="medium"
        testId={testId}
        filterFunction={filterFunction}
        optionKey="label"
        iconVisible={false}
        disableSort={true}
        hoverBorderWidth="1.5px"
        hoverBorderColor="#000000"
      />
    </div>
  );
}
