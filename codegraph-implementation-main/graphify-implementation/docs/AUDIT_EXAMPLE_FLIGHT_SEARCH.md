/**
 * Example: Flight Search Component with Audit Trail Integration
 * 
 * This file demonstrates how to add audit tracking to an existing component
 * without modifying the core business logic
 * 
 * File: src/modules/prime-booking/components/flights/components/flight-search/FlightSearchForm.tsx
 */

'use client'

import React, { useState } from 'react'
import { useAuditTrailFlightSearch } from '@/common/hooks/useAuditTrail'

interface FlightSearchFormProps {
  searchPanelData?: any
  isSearchFormCollapsed?: boolean
  setSearchFormCollapsed?: (collapsed: boolean) => void
  setSearchMode?: (mode: string) => void
  searchMode?: string
}

/**
 * BEFORE: Component without audit trail
 * AFTER: Component with audit trail tracking
 */
export function FlightSearchForm({
  searchPanelData,
  isSearchFormCollapsed,
  setSearchFormCollapsed,
  setSearchMode,
  searchMode,
}: FlightSearchFormProps) {
  // Get audit tracking function
  const { trackSearch } = useAuditTrailFlightSearch()

  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    departDate: '',
    returnDate: '',
    passengers: 1,
    tripType: 'OW', // OW = One Way, RT = Round Trip
  })

  /**
   * Handle search form submission
   * Track the search event before/along with the actual search
   */
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate inputs
    if (!searchParams.origin || !searchParams.destination) {
      return
    }

    try {
      // Track the search operation with metadata
      // The trackSearch function will:
      // 1. Send an event to /api/audit/track
      // 2. Log to App Insights with all search parameters
      // 3. Include execution duration and success status
      await trackSearch(searchParams)

      // Then perform your actual search logic
      // (this could be an API call, store update, etc.)
      if (setSearchMode) {
        setSearchMode('results')
      }

      // TODO: Uncomment when you have actual search implementation
      // const results = await performFlightSearch(searchParams)
      // updateResultsInStore(results)
    } catch (error) {
      console.error('Search failed:', error)
      // Error will be automatically tracked by trackSearch
    }
  }

  /**
   * Handle form input changes
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setSearchParams((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  if (isSearchFormCollapsed) {
    return (
      <button
        onClick={() => setSearchFormCollapsed?.(!isSearchFormCollapsed)}
        className="w-full p-4 bg-blue-50 text-left hover:bg-blue-100"
      >
        ▼ Show Search Form
      </button>
    )
  }

  return (
    <form onSubmit={handleSearch} className="p-6 bg-white border border-gray-200 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Flight Search</h2>

      <div className="grid grid-cols-2 gap-4">
        {/* Origin */}
        <div>
          <label className="block text-sm font-medium mb-2">From</label>
          <select
            name="origin"
            value={searchParams.origin}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="">Select Origin</option>
            {searchPanelData?.airports?.map((airport: any) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} - {airport.city}
              </option>
            ))}
          </select>
        </div>

        {/* Destination */}
        <div>
          <label className="block text-sm font-medium mb-2">To</label>
          <select
            name="destination"
            value={searchParams.destination}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="">Select Destination</option>
            {searchPanelData?.airports?.map((airport: any) => (
              <option key={airport.code} value={airport.code}>
                {airport.code} - {airport.city}
              </option>
            ))}
          </select>
        </div>

        {/* Depart Date */}
        <div>
          <label className="block text-sm font-medium mb-2">Depart</label>
          <input
            type="date"
            name="departDate"
            value={searchParams.departDate}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>

        {/* Return Date (for round trip) */}
        {searchParams.tripType === 'RT' && (
          <div>
            <label className="block text-sm font-medium mb-2">Return</label>
            <input
              type="date"
              name="returnDate"
              value={searchParams.returnDate}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
        )}

        {/* Trip Type */}
        <div>
          <label className="block text-sm font-medium mb-2">Trip Type</label>
          <select
            name="tripType"
            value={searchParams.tripType}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="OW">One Way</option>
            <option value="RT">Round Trip</option>
          </select>
        </div>

        {/* Passengers */}
        <div>
          <label className="block text-sm font-medium mb-2">Passengers</label>
          <input
            type="number"
            name="passengers"
            value={searchParams.passengers}
            onChange={handleInputChange}
            min="1"
            max="9"
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>
      </div>

      {/* Search Button */}
      <button
        type="submit"
        className="mt-6 w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition"
      >
        Search Flights
      </button>

      {/* Collapse Button */}
      <button
        type="button"
        onClick={() => setSearchFormCollapsed?.(!isSearchFormCollapsed)}
        className="mt-2 w-full text-gray-600 text-sm hover:text-gray-800"
      >
        ▲ Hide Search Form
      </button>
    </form>
  )
}

/**
 * What's being tracked:
 * 
 * Event: FLIGHT_SEARCH
 * Properties:
 *   - userId: Current logged-in user ID
 *   - sessionId: Browser session ID
 *   - origin: Departure airport code
 *   - destination: Arrival airport code
 *   - tripType: 'OW' (One Way) or 'RT' (Round Trip)
 *   - passengers: Number of passengers
 *   - duration: Time taken to execute search (ms)
 *   - success: true/false if operation completed
 * 
 * How to query in Azure App Insights:
 * 
 * customEvents
 * | where name == "FLIGHT_SEARCH"
 * | extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
 * | summarize SearchCount = count() by tostring(customDimensions.userId), Date
 * | order by SearchCount desc
 * 
 * This tells you: How many searches each user performed per day
 */

export default FlightSearchForm
