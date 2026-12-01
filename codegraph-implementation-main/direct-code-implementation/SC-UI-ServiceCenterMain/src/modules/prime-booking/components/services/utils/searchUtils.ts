/**
 * Search input utilities for service tabs
 */

/**
 * Handles search input state and filtering
 * @param searchQuery - Current search query value
 * @param setSearchQuery - State setter for search query
 * @param setClearId - State setter for clear ID to force re-render
 * @returns Object with search utilities
 */
export function useSearchInput(searchQuery: string, setSearchQuery: (query: string) => void, setClearId?: (id: number) => void) {
  
  /**
   * Clears the search input and forces immediate update
   */
  const clearSearch = () => {
    // Clear immediately
    setSearchQuery('')
    // Force component re-render by updating clearId
    if (setClearId) {
      setClearId(Date.now())
    }
  }
  
  /**
   * Checks if search input has value
   * @returns boolean indicating if search has text
   */
  const hasSearchText = (): boolean => {
    return searchQuery.trim().length > 0
  }
  
  /**
   * Handles search input change with immediate state update
   * @param value - New search value
   */
  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
  }
  
  return {
    clearSearch,
    hasSearchText,
    handleSearchChange
  }
}

/**
 * Filters services based on search query
 * @param services - Array of services to filter
 * @param searchQuery - Search query string
 * @param searchFields - Fields to search in (default: ['name'])
 * @returns Filtered services array
 */
export function filterServicesBySearch<T extends Record<string, any>>(
  services: T[], 
  searchQuery: string, 
  searchFields: string[] = ['name']
): T[] {
  if (!searchQuery.trim()) {
    return services
  }
  
  const lowercaseQuery = searchQuery.toLowerCase().trim()
  
  return services.filter(service => {
    return searchFields.some(field => {
      const fieldValue = service[field]
      if (typeof fieldValue === 'string') {
        return fieldValue.toLowerCase().includes(lowercaseQuery)
      }
      return false
    })
  })
}