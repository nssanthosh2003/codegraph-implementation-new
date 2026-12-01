// Data resolver utilities for manage-order — independent of order-confirmation resolvers

export function resolveManageOrderLocationName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  const location = dataList.location[locationCode];
  if (!location) return '';
  if (location.cityName) return location.cityName;
  if (location.cityCode && location.cityCode !== locationCode) {
    const cityLocation = dataList.location[location.cityCode];
    if (cityLocation?.cityName) return cityLocation.cityName;
  }
  return locationCode;
}

export function resolveManageOrderAirportName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  return dataList.location[locationCode]?.airportName || '';
}

export function resolveManageOrderCityCode(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  return dataList.location[locationCode]?.cityCode || locationCode;
}

export function resolveManageOrderCountryName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  const location = dataList.location[locationCode];
  if (!location?.countryCode) return '';
  return dataList.country?.[location.countryCode] || '';
}

export function resolveManageOrderAircraftName(aircraftCode: string, dataList: any): string {
  if (!aircraftCode || !dataList?.aircraft) return aircraftCode || '';
  return dataList.aircraft[aircraftCode] || aircraftCode;
}

export function resolveManageOrderAirlineName(airlineCode: string, dataList: any): string {
  if (!airlineCode || !dataList?.airline) return airlineCode || '';
  return dataList.airline[airlineCode] || airlineCode;
}

export function resolveManageOrderLocationDetails(locationCode: string, dataList: any) {
  return {
    locationName: resolveManageOrderLocationName(locationCode, dataList),
    airportName: resolveManageOrderAirportName(locationCode, dataList),
    cityCode: resolveManageOrderCityCode(locationCode, dataList),
    countryName: resolveManageOrderCountryName(locationCode, dataList)
  };
}
