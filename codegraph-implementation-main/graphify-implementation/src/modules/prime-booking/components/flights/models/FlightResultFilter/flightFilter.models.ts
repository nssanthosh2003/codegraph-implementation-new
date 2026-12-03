export interface Filters {
  filter: FiltersData[];
}

export interface FilterOption {
  label: string;
  value: string;
  timeRange?: string;
}

export interface TimeWindowFilter {
  departure: FilterOption[];
  arrival: FilterOption[];
}

export interface FiltersData {
  cabin: FilterOption[];
  stop: FilterOption[];
  price: FilterOption[];
  timeWindow: TimeWindowFilter;
  duration: FilterOption[];
  fareType: FilterOption[];
}
