import { FlightTooltipData, FlightSegmentTooltip, LayoverInfo } from '../models/flightTooltip.models'
import { formatTime } from './flightFormatters'
import { 
  FlightResponse, 
  FlightProductData, 
  DataLists, 
  FlightData, 
  LocationData, 
  AirlineData, 
  AircraftData, 
  CountryData 
} from '../models/responseMapper.models'
import { 
  TIME_FORMAT, 
  DURATION_CONVERSION, 
  DISPLAY_TEXT, 
  FALLBACK_VALUES, 
  ERROR_MESSAGES,
  TEXT_FORMATTING
} from '../constants/tooltipConstants'

/**
 * Utility functions to extract flight tooltip data from API response
 */
export class FlightTooltipExtractor {
  
  /**
   * Format text to title case (first letter of each word capitalized)
   * Exception: preserves airport codes in their original case
   */
  private static formatToTitleCase(text: string, isAirportCode: boolean = false): string {
    if (!text || typeof text !== 'string') {
      return FALLBACK_VALUES.EMPTY_STRING
    }

    console.log('🎨 Formatting text:', text, 'isAirportCode:', isAirportCode)

    // Preserve airport codes as-is (typically 3-letter codes in uppercase)
    if (isAirportCode || (text.length === 3 && text === text.toUpperCase())) {
      console.log('✅ Preserving airport code:', text)
      return text
    }

    // Apply title case formatting
    const formatted = text
      .toLowerCase()
      .split(' ')
      .map(word => {
        if (word.length === 0) return word
        return word.charAt(0).toUpperCase() + word.slice(1)
      })
      .join(' ')
      
    console.log('✅ Title case formatted:', text, '->', formatted)
    return formatted
  }
  
  /**
   * Extract flight tooltip data for a specific flight product using unique key
   */
  static extractTooltipData(
    flightResponse: FlightResponse,
    connectionIndex: number,
    flightProductKey: string  // Use unique key instead of index
  ): FlightTooltipData | null {
    try {
      // Handle the actual API response structure: data.getOffers.response.connections
      let connections, dataLists;
      
      if (flightResponse.connections) {
        // Direct structure
        connections = flightResponse.connections
        dataLists = flightResponse.dataLists
      } else if (flightResponse.data?.getOffers?.response) {
        // Nested API response structure from your sample
        connections = flightResponse.data.getOffers.response.connections
        dataLists = flightResponse.data.getOffers.response.dataLists
      } else {
        console.error('❌ Cannot find connections or dataLists in response structure')
        return null
      }
      
      console.log('🔍 API Response structure check:', {
        hasConnections: !!connections,
        hasDataLists: !!dataLists,
        connectionsLength: connections?.length,
        dataListsKeys: dataLists ? Object.keys(dataLists) : 'missing'
      })
      
      const connection = connections[connectionIndex]
      if (!connection) {
        console.error('❌ Connection not found at index:', connectionIndex)
        return null
      }

      // Find flight product by unique key instead of index
      const flightProduct = connection.flightProducts.find((product: any) => 
        product.flightSKUs?.[0]?.SKUId === flightProductKey
      )
      
      console.log('🔍 Searching for flight product with key:', flightProductKey)
      console.log('🔍 Found flight product:', flightProduct)
      
      if (!flightProduct || !dataLists) {
        console.error('❌ Flight product not found with key:', flightProductKey)
        return null
      }

      const segments = this.extractSegments(flightProduct, dataLists)
      const layovers = this.extractLayovers(segments)
      
      // Calculate total duration from flightProduct
      const totalDurationFormatted = flightProduct.duration 
        ? this.formatDuration(flightProduct.duration)
        : undefined

      return {
        segments,
        layovers: layovers.length > 0 ? layovers : undefined,
        totalDurationFormatted
      }
    } catch (error) {
      console.error(ERROR_MESSAGES.TOOLTIP_EXTRACTION_ERROR, error)
      return null
    }
  }

  /**
   * Extract individual flight segments with detailed information
   */
  private static extractSegments(
    flightProduct: FlightProductData, 
    dataLists: DataLists
  ): FlightSegmentTooltip[] {
    console.log('🔍 Extracting segments from flightProduct:', flightProduct)
    console.log('🔍 DataLists structure:', {
      location: dataLists.location ? Object.keys(dataLists.location) : 'missing',
      flights: dataLists.flights ? Object.keys(dataLists.flights) : 'missing',
      airline: dataLists.airline ? Object.keys(dataLists.airline) : 'missing',
      aircraft: dataLists.aircraft ? Object.keys(dataLists.aircraft) : 'missing'
    })
    
    return flightProduct.segments.map(segment => {
      const flightData = dataLists.flights[segment.flightId]
      console.log('🔍 Flight data for segment:', segment.flightId, flightData)
      
      if (!flightData) {
        console.error('❌ Missing flight data for segment:', segment.flightId)
        throw new Error(`${ERROR_MESSAGES.FLIGHT_DATA_NOT_FOUND} ${segment.flightId}`)
      }

      // Extract departure location info with better fallback handling
      const departureLocation = dataLists.location[flightData.departure.locationCode]
      console.log('🔍 Departure location data:', flightData.departure.locationCode, departureLocation)
      const departureCountry = departureLocation?.countryCode ? dataLists.country[departureLocation.countryCode] : null
      
      // Extract arrival location info with better fallback handling
      const arrivalLocation = dataLists.location[flightData.arrival.locationCode]
      console.log('🔍 Arrival location data:', flightData.arrival.locationCode, arrivalLocation)
      const arrivalCountry = arrivalLocation?.countryCode ? dataLists.country[arrivalLocation.countryCode] : null
      
      // Extract airline info with fallback
      const airline = dataLists.airline[flightData.marketingAirlineCode]
      
      // Extract aircraft info with fallback
      const aircraft = dataLists.aircraft[flightData.aircraftCode]

      // Helper function to get formatted airport display name with terminal
      const getAirportDisplayName = (location: any, locationCode: string, terminal?: string) => {
        console.log('🔍 Formatting airport name:', { location, locationCode, terminal })
        
        if (!location) {
          console.log('❌ No location data, returning code:', locationCode)
          return locationCode
        }
        
        let displayName = ''
        
        // Start with airport name
        if (location.airportName && location.airportName !== FALLBACK_VALUES.EMPTY_STRING) {
          displayName = this.formatToTitleCase(location.airportName) + DISPLAY_TEXT.AIRPORT_SUFFIX
          console.log('✅ Using airport name:', displayName)
        } else if (location.cityName && location.cityName !== FALLBACK_VALUES.EMPTY_STRING) {
          displayName = this.formatToTitleCase(location.cityName) + DISPLAY_TEXT.AIRPORT_SUFFIX
          console.log('✅ Using city name as airport:', displayName)
        } else {
          displayName = locationCode
          console.log('⚠️ Fallback to location code:', displayName)
        }
        
        // City name removed per user request to keep format clean as "Airport Name Airport"
        // if (location.cityName && location.cityName !== FALLBACK_VALUES.EMPTY_STRING && 
        //     location.airportName && location.airportName !== location.cityName) {
        //   displayName += DISPLAY_TEXT.CITY_SEPARATOR + location.cityName
        //   console.log('✅ Added city name:', displayName)
        // }
        
        // Terminal moved to country name per user request
        // if (terminal && terminal !== FALLBACK_VALUES.EMPTY_STRING) {
        //   displayName += DISPLAY_TEXT.TERMINAL_PREFIX + terminal
        //   console.log('✅ Added terminal:', displayName)
        // }
        
        console.log('✅ Final airport display name:', displayName)
        return displayName
      }

      // Helper function to get city name with fallback
      const getCityName = (location: any, locationCode: string) => {
        if (!location) return locationCode
        if (location.cityName && location.cityName !== FALLBACK_VALUES.EMPTY_STRING) return this.formatToTitleCase(location.cityName)
        if (location.airportName && location.airportName !== FALLBACK_VALUES.EMPTY_STRING) return this.formatToTitleCase(location.airportName)
        return locationCode
      }

      return {
        // Departure Information
        departureTime: formatTime(flightData.departure.dateTime),
        departureAirportCode: flightData.departure.locationCode,
        departureAirportName: getAirportDisplayName(departureLocation, flightData.departure.locationCode),
        departureCountry: (departureCountry?.name ? this.formatToTitleCase(departureCountry.name) : this.formatToTitleCase(departureLocation?.countryCode || FALLBACK_VALUES.UNKNOWN_COUNTRY)) + (flightData.departure.terminal ? DISPLAY_TEXT.TERMINAL_PREFIX + flightData.departure.terminal : ''),
        departureCity: getCityName(departureLocation, flightData.departure.locationCode),
        departureTerminal: flightData.departure.terminal || FALLBACK_VALUES.EMPTY_TERMINAL,
        
        // Arrival Information
        arrivalTime: formatTime(flightData.arrival.dateTime),
        arrivalAirportCode: flightData.arrival.locationCode,
        arrivalAirportName: getAirportDisplayName(arrivalLocation, flightData.arrival.locationCode),
        arrivalCountry: (arrivalCountry?.name ? this.formatToTitleCase(arrivalCountry.name) : this.formatToTitleCase(arrivalLocation?.countryCode || FALLBACK_VALUES.UNKNOWN_COUNTRY)) + (flightData.arrival.terminal ? DISPLAY_TEXT.TERMINAL_PREFIX + flightData.arrival.terminal : ''),
        arrivalCity: getCityName(arrivalLocation, flightData.arrival.locationCode),
        arrivalTerminal: flightData.arrival.terminal || FALLBACK_VALUES.EMPTY_TERMINAL,
        
        // Flight Information
        flightNumber: `${flightData.marketingAirlineCode}${flightData.marketingFlightNumber}`,
        marketingAirlineCode: flightData.marketingAirlineCode,
        operatingAirlineCode: flightData.operatingAirlineCode,
        airlineName: airline?.name ? this.formatToTitleCase(airline.name) : this.formatToTitleCase(flightData.marketingAirlineCode, true),
        
        // Aircraft Information
        aircraftCode: flightData.aircraftCode,
        aircraftName: aircraft?.name ? this.formatToTitleCase(aircraft.name) : this.formatToTitleCase(flightData.aircraftCode, true),
        
        // Duration
        duration: flightData.duration,
        durationFormatted: this.formatDuration(flightData.duration)
      }
    })
  }

  /**
   * Extract layover information between segments
   */
  private static extractLayovers(segments: FlightSegmentTooltip[]): LayoverInfo[] {
    const layovers: LayoverInfo[] = []

    for (let i = 0; i < segments.length - 1; i++) {
      const currentSegment = segments[i]
      const nextSegment = segments[i + 1]

      // Calculate layover duration
      const arrivalTime = new Date(`${currentSegment.arrivalTime}`)
      const departureTime = new Date(`${nextSegment.departureTime}`)
      const layoverDuration = Math.floor((departureTime.getTime() - arrivalTime.getTime()) / DURATION_CONVERSION.MILLISECONDS_PER_SECOND)

      if (layoverDuration > 0) {
        layovers.push({
          city: currentSegment.arrivalCity,
          duration: layoverDuration,
          durationFormatted: this.formatDuration(layoverDuration),
          airportCode: currentSegment.arrivalAirportCode
        })
      }
    }

    return layovers
  }

  /**
   * Format duration from seconds to readable format (e.g., "2h 30m")
   */
  private static formatDuration(durationInSeconds: number): string {
    const hours = Math.floor(durationInSeconds / DURATION_CONVERSION.SECONDS_PER_HOUR)
    const minutes = Math.floor((durationInSeconds % DURATION_CONVERSION.SECONDS_PER_HOUR) / DURATION_CONVERSION.SECONDS_PER_MINUTE)
    
    if (hours > 0 && minutes > 0) {
      return `${hours}${DISPLAY_TEXT.DURATION_HOUR_SUFFIX}${DISPLAY_TEXT.DURATION_SEPARATOR}${minutes}${DISPLAY_TEXT.DURATION_MINUTE_SUFFIX}`
    } else if (hours > 0) {
      return `${hours}${DISPLAY_TEXT.DURATION_HOUR_SUFFIX}`
    } else {
      return `${minutes}${DISPLAY_TEXT.DURATION_MINUTE_SUFFIX}`
    }
  }

  /**
   * Helper method to get layover text for display
   */
  static getLayoverText(layovers: LayoverInfo[]): string {
    if (!layovers || layovers.length === 0) {
      return FALLBACK_VALUES.EMPTY_STRING
    }

    if (layovers.length === 1) {
      return `${layovers[0].durationFormatted}${DISPLAY_TEXT.DURATION_SEPARATOR}${DISPLAY_TEXT.LAYOVER_SINGLE}${DISPLAY_TEXT.DURATION_SEPARATOR}${layovers[0].city}`
    }

    return `${layovers.length}${DISPLAY_TEXT.DURATION_SEPARATOR}${DISPLAY_TEXT.STOPS_SUFFIX}`
  }

  /**
   * Helper method to get operator text
   */
  static getOperatorText(segments: FlightSegmentTooltip[]): string {
    const uniqueOperators = new Set(segments.map(s => s.airlineName))
    const operators = Array.from(uniqueOperators)
    
    if (operators.length === 1) {
      return `${DISPLAY_TEXT.OPERATOR_SINGLE_PREFIX}${DISPLAY_TEXT.DURATION_SEPARATOR}${operators[0]}`
    } else {
      return `${DISPLAY_TEXT.OPERATOR_SINGLE_PREFIX}${DISPLAY_TEXT.DURATION_SEPARATOR}${operators.join(DISPLAY_TEXT.OPERATOR_MULTIPLE_SEPARATOR)}`
    }
  }
}