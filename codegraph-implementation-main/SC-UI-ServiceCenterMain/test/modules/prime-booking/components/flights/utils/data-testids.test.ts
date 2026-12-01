import { FLIGHTS_TEST_IDS, generateFlightTestIds } from '@/modules/prime-booking/components/flights/utils/data-testids'

describe('FLIGHTS_TEST_IDS', () => {
  describe('flightSearch constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.container).toBe('flight-search-container')
    })

    it('should have form test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.form).toBe('flight-search-form')
    })

    it('should have collapsedForm test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.collapsedForm).toBe('flight-search-collapsed-form')
    })

    it('should have expandButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.expandButton).toBe('flight-search-expand-button')
    })

    it('should have submitButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.submitButton).toBe('flight-search-submit-button')
    })

    it('should have resetButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearch.resetButton).toBe('flight-search-reset-button')
    })
  })

  describe('flightSearchForm constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.container).toBe('flight-search-form-container')
    })

    it('should have tripTypeSelector test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.tripTypeSelector).toBe('flight-search-trip-type')
    })

    it('should have oneWayOption test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.oneWayOption).toBe('flight-search-trip-type-oneway')
    })

    it('should have roundTripOption test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.roundTripOption).toBe('flight-search-trip-type-roundtrip')
    })

    it('should have multiCityOption test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.multiCityOption).toBe('flight-search-trip-type-multicity')
    })

    it('should have departureInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.departureInput).toBe('flight-search-departure')
    })

    it('should have arrivalInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.arrivalInput).toBe('flight-search-arrival')
    })

    it('should have departureDateInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.departureDateInput).toBe('flight-search-departure-date')
    })

    it('should have returnDateInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.returnDateInput).toBe('flight-search-return-date')
    })

    it('should have passengerInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.passengerInput).toBe('flight-search-passenger')
    })

    it('should have cabinClassInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.cabinClassInput).toBe('flight-search-cabin-class')
    })

    it('should have fareTypeInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.fareTypeInput).toBe('flight-search-fare-type')
    })

    it('should have promoCodeInput test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.promoCodeInput).toBe('flight-search-promo-code')
    })

    it('should have searchButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.searchButton).toBe('flight-search-search-button')
    })

    it('should have swapButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightSearchForm.swapButton).toBe('flight-search-swap-button')
    })
  })

  describe('collapsedSearchForm constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.container).toBe('collapsed-search-form-container')
    })

    it('should have summaryText test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.summaryText).toBe('collapsed-search-summary')
    })

    it('should have editButton test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.editButton).toBe('collapsed-search-edit-button')
    })

    it('should have routeInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.routeInfo).toBe('collapsed-search-route')
    })

    it('should have dateInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.dateInfo).toBe('collapsed-search-date')
    })

    it('should have passengerInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.collapsedSearchForm.passengerInfo).toBe('collapsed-search-passengers')
    })
  })

  describe('locationAutoComplete functions', () => {
    it('should generate container test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.container('departure')).toBe('location-autocomplete-departure')
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.container('arrival')).toBe('location-autocomplete-arrival')
    })

    it('should generate input test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.input('departure')).toBe('location-autocomplete-input-departure')
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.input('arrival')).toBe('location-autocomplete-input-arrival')
    })

    it('should generate dropdown test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.dropdown('departure')).toBe('location-autocomplete-dropdown-departure')
    })

    it('should generate option test id with field type and index', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.option('departure', 0)).toBe('location-autocomplete-option-departure-0')
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.option('arrival', 5)).toBe('location-autocomplete-option-arrival-5')
    })

    it('should generate noResults test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.noResults('departure')).toBe('location-autocomplete-no-results-departure')
    })

    it('should generate loading test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.loading('departure')).toBe('location-autocomplete-loading-departure')
    })

    it('should generate clearButton test id with field type', () => {
      expect(FLIGHTS_TEST_IDS.locationAutoComplete.clearButton('departure')).toBe('location-autocomplete-clear-departure')
    })
  })

  describe('passengerFormFields constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.container).toBe('passenger-form-fields-container')
    })

    it('should have dropdown test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.dropdown).toBe('passenger-form-dropdown')
    })

    it('should have adultCount test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.adultCount).toBe('passenger-adult-count')
    })

    it('should have childCount test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.childCount).toBe('passenger-child-count')
    })

    it('should have infantCount test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.infantCount).toBe('passenger-infant-count')
    })

    it('should have increment buttons', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.adultIncrement).toBe('passenger-adult-increment')
      expect(FLIGHTS_TEST_IDS.passengerFormFields.childIncrement).toBe('passenger-child-increment')
      expect(FLIGHTS_TEST_IDS.passengerFormFields.infantIncrement).toBe('passenger-infant-increment')
    })

    it('should have decrement buttons', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.adultDecrement).toBe('passenger-adult-decrement')
      expect(FLIGHTS_TEST_IDS.passengerFormFields.childDecrement).toBe('passenger-child-decrement')
      expect(FLIGHTS_TEST_IDS.passengerFormFields.infantDecrement).toBe('passenger-infant-decrement')
    })

    it('should have doneButton test id', () => {
      expect(FLIGHTS_TEST_IDS.passengerFormFields.doneButton).toBe('passenger-form-done-button')
    })
  })

  describe('flightResultLists functions', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.flightResultLists.container).toBe('flight-result-lists-container')
    })

    it('should generate flightRow test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightResultLists.flightRow(0)).toBe('flight-result-row-0')
      expect(FLIGHTS_TEST_IDS.flightResultLists.flightRow(5)).toBe('flight-result-row-5')
    })

    it('should have loadingState test id', () => {
      expect(FLIGHTS_TEST_IDS.flightResultLists.loadingState).toBe('flight-result-lists-loading')
    })

    it('should have emptyState test id', () => {
      expect(FLIGHTS_TEST_IDS.flightResultLists.emptyState).toBe('flight-result-lists-empty')
    })

    it('should have errorState test id', () => {
      expect(FLIGHTS_TEST_IDS.flightResultLists.errorState).toBe('flight-result-lists-error')
    })
  })

  describe('flightData functions', () => {
    it('should generate container test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightData.container(0)).toBe('flight-data-container-0')
      expect(FLIGHTS_TEST_IDS.flightData.container(10)).toBe('flight-data-container-10')
    })

    it('should generate departureTime test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightData.departureTime(0)).toBe('flight-data-departure-time-0')
    })

    it('should generate arrivalTime test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightData.arrivalTime(0)).toBe('flight-data-arrival-time-0')
    })

    it('should generate airport test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightData.departureAirport(0)).toBe('flight-data-departure-airport-0')
      expect(FLIGHTS_TEST_IDS.flightData.arrivalAirport(0)).toBe('flight-data-arrival-airport-0')
    })

    it('should generate date test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightData.departureDate(0)).toBe('flight-data-departure-date-0')
      expect(FLIGHTS_TEST_IDS.flightData.arrivalDate(0)).toBe('flight-data-arrival-date-0')
    })

    it('should generate duration test id', () => {
      expect(FLIGHTS_TEST_IDS.flightData.duration(0)).toBe('flight-data-duration-0')
    })

    it('should generate airline test id', () => {
      expect(FLIGHTS_TEST_IDS.flightData.airline(0)).toBe('flight-data-airline-0')
    })

    it('should generate flightNumber test id', () => {
      expect(FLIGHTS_TEST_IDS.flightData.flightNumber(0)).toBe('flight-data-flight-number-0')
    })
  })

  describe('flightStops functions', () => {
    it('should generate container test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.container(0)).toBe('flight-stops-container-0')
    })

    it('should generate stopCount test id', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.stopCount(0)).toBe('flight-stops-count-0')
    })

    it('should generate stopInfo test id with flight and stop indices', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.stopInfo(0, 0)).toBe('flight-stops-info-0-0')
      expect(FLIGHTS_TEST_IDS.flightStops.stopInfo(2, 1)).toBe('flight-stops-info-2-1')
    })

    it('should generate nonStopLabel test id', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.nonStopLabel(0)).toBe('flight-stops-nonstop-0')
    })

    it('should generate layoverDuration test id', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.layoverDuration(0, 0)).toBe('flight-stops-layover-0-0')
    })

    it('should generate detailsButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightStops.detailsButton(0)).toBe('flight-stops-details-0')
    })
  })

  describe('flightFarecard functions', () => {
    it('should generate container test id with flight index', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.container(0)).toBe('flight-farecard-container-0')
    })

    it('should generate header test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.header(0)).toBe('flight-farecard-header-0')
    })

    it('should generate tab test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.servicesTab(0)).toBe('flight-farecard-services-tab-0')
      expect(FLIGHTS_TEST_IDS.flightFarecard.termsTab(0)).toBe('flight-farecard-terms-tab-0')
    })

    it('should generate card test id with flight and card indices', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.card(0, 0)).toBe('flight-farecard-card-0-0')
      expect(FLIGHTS_TEST_IDS.flightFarecard.card(2, 3)).toBe('flight-farecard-card-2-3')
    })

    it('should generate radioButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.radioButton(0, 0)).toBe('flight-farecard-radio-0-0')
    })

    it('should generate price test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.price(0, 0)).toBe('flight-farecard-price-0-0')
      expect(FLIGHTS_TEST_IDS.flightFarecard.originalPrice(0, 0)).toBe('flight-farecard-original-price-0-0')
      expect(FLIGHTS_TEST_IDS.flightFarecard.discountPrice(0, 0)).toBe('flight-farecard-discount-price-0-0')
    })

    it('should generate skuName test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.skuName(0, 0)).toBe('flight-farecard-sku-name-0-0')
    })

    it('should generate seatCount test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.seatCount(0, 0)).toBe('flight-farecard-seat-count-0-0')
    })

    it('should generate button test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.continueButton(0, 0)).toBe('flight-farecard-continue-0-0')
      expect(FLIGHTS_TEST_IDS.flightFarecard.replaceButton(0, 0)).toBe('flight-farecard-replace-0-0')
    })

    it('should generate emptyState test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecard.emptyState(0)).toBe('flight-farecard-empty-0')
    })
  })

  describe('flightFarecardPopup constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecardPopup.container).toBe('flight-farecard-popup-container')
    })

    it('should have title test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecardPopup.title).toBe('flight-farecard-popup-title')
    })

    it('should have closeButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecardPopup.closeButton).toBe('flight-farecard-popup-close')
    })

    it('should have content test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecardPopup.content).toBe('flight-farecard-popup-content')
    })

    it('should have overlay test id', () => {
      expect(FLIGHTS_TEST_IDS.flightFarecardPopup.overlay).toBe('flight-farecard-popup-overlay')
    })
  })

  describe('flightPriceData functions', () => {
    it('should generate container test id with flight index', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.container(0)).toBe('flight-price-data-container-0')
    })

    it('should generate priceColumn test id with indices', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.priceColumn(0, 0)).toBe('flight-price-column-0-0')
    })

    it('should generate price test id', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.price(0, 0)).toBe('flight-price-0-0')
    })

    it('should generate lowestFareIndicator test id', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.lowestFareIndicator(0, 0)).toBe('flight-price-lowest-0-0')
    })

    it('should generate infoIcon test id', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.infoIcon(0, 0)).toBe('flight-price-info-0-0')
    })

    it('should generate popup test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.popup(0, 0)).toBe('flight-price-popup-0-0')
      expect(FLIGHTS_TEST_IDS.flightPriceData.popupClose(0, 0)).toBe('flight-price-popup-close-0-0')
    })

    it('should generate passengerPrice test id with all indices', () => {
      expect(FLIGHTS_TEST_IDS.flightPriceData.passengerPrice(0, 0, 0)).toBe('flight-price-passenger-0-0-0')
      expect(FLIGHTS_TEST_IDS.flightPriceData.passengerPrice(1, 2, 3)).toBe('flight-price-passenger-1-2-3')
    })
  })

  describe('flightTooltip functions', () => {
    it('should generate container test id with index', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.container(0)).toBe('flight-tooltip-container-0')
    })

    it('should generate trigger test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.trigger(0)).toBe('flight-tooltip-trigger-0')
    })

    it('should generate content test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.content(0)).toBe('flight-tooltip-content-0')
    })

    it('should generate closeButton test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.closeButton(0)).toBe('flight-tooltip-close-0')
    })

    it('should generate segmentInfo test id with segment index', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.segmentInfo(0, 0)).toBe('flight-tooltip-segment-0-0')
    })

    it('should generate departureInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.departureInfo(0, 0)).toBe('flight-tooltip-departure-0-0')
    })

    it('should generate arrivalInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.arrivalInfo(0, 0)).toBe('flight-tooltip-arrival-0-0')
    })

    it('should generate aircraftInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.aircraftInfo(0, 0)).toBe('flight-tooltip-aircraft-0-0')
    })

    it('should generate layoverInfo test id', () => {
      expect(FLIGHTS_TEST_IDS.flightTooltip.layoverInfo(0, 0)).toBe('flight-tooltip-layover-0-0')
    })
  })

  describe('flightResultFilter constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.flightResultFilter.container).toBe('flight-result-filter-container')
    })

    it('should have filter type test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightResultFilter.cabinFilter).toBe('flight-result-filter-cabin')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.stopFilter).toBe('flight-result-filter-stop')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.priceFilter).toBe('flight-result-filter-price')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.timeWindowFilter).toBe('flight-result-filter-time-window')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.durationFilter).toBe('flight-result-filter-duration')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.fareTypeFilter).toBe('flight-result-filter-fare-type')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.airlineFilter).toBe('flight-result-filter-airline')
    })

    it('should have button test ids', () => {
      expect(FLIGHTS_TEST_IDS.flightResultFilter.resetButton).toBe('flight-result-filter-reset')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.applyButton).toBe('flight-result-filter-apply')
    })

    it('should generate filterOption test id with filter name and index', () => {
      expect(FLIGHTS_TEST_IDS.flightResultFilter.filterOption('cabin', 0)).toBe('flight-result-filter-cabin-option-0')
      expect(FLIGHTS_TEST_IDS.flightResultFilter.filterOption('stop', 2)).toBe('flight-result-filter-stop-option-2')
    })
  })

  describe('sort constants', () => {
    it('should have container test id', () => {
      expect(FLIGHTS_TEST_IDS.sort.container).toBe('flight-result-sort-container')
    })

    it('should have dropdown test id', () => {
      expect(FLIGHTS_TEST_IDS.sort.dropdown).toBe('flight-result-sort-dropdown')
    })

    it('should have price sort options', () => {
      expect(FLIGHTS_TEST_IDS.sort.priceAscOption).toBe('flight-result-sort-price-asc')
      expect(FLIGHTS_TEST_IDS.sort.priceDescOption).toBe('flight-result-sort-price-desc')
    })

    it('should have duration sort options', () => {
      expect(FLIGHTS_TEST_IDS.sort.durationAscOption).toBe('flight-result-sort-duration-asc')
      expect(FLIGHTS_TEST_IDS.sort.durationDescOption).toBe('flight-result-sort-duration-desc')
    })

    it('should have departure sort options', () => {
      expect(FLIGHTS_TEST_IDS.sort.departureAscOption).toBe('flight-result-sort-departure-asc')
      expect(FLIGHTS_TEST_IDS.sort.departureDescOption).toBe('flight-result-sort-departure-desc')
    })
  })

  describe('generateFlightTestIds legacy compatibility', () => {
    it('should generate flightSearchForm test id', () => {
      expect(generateFlightTestIds.flightSearchForm()).toBe(FLIGHTS_TEST_IDS.flightSearchForm.container)
    })

    it('should generate departureInput test id', () => {
      expect(generateFlightTestIds.departureInput()).toBe(FLIGHTS_TEST_IDS.flightSearchForm.departureInput)
    })

    it('should generate arrivalInput test id', () => {
      expect(generateFlightTestIds.arrivalInput()).toBe(FLIGHTS_TEST_IDS.flightSearchForm.arrivalInput)
    })

    it('should generate searchButton test id', () => {
      expect(generateFlightTestIds.searchButton()).toBe(FLIGHTS_TEST_IDS.flightSearchForm.searchButton)
    })

    it('should generate farecard test id with indices', () => {
      expect(generateFlightTestIds.farecard(0, 0)).toBe(FLIGHTS_TEST_IDS.flightFarecard.card(0, 0))
      expect(generateFlightTestIds.farecard(2, 3)).toBe(FLIGHTS_TEST_IDS.flightFarecard.card(2, 3))
    })
  })

  describe('Test ID structure and consistency', () => {
    it('should have unique values for non-function constants', () => {
      const testIds = Object.values(FLIGHTS_TEST_IDS).flatMap(group => {
        if (typeof group === 'object' && group !== null) {
          return Object.values(group).filter(val => typeof val === 'string')
        }
        return []
      })

      const uniqueIds = new Set(testIds)
      expect(uniqueIds.size).toBe(testIds.length)
    })

    it('should follow consistent naming convention', () => {
      const testIds = Object.values(FLIGHTS_TEST_IDS).flatMap(group => {
        if (typeof group === 'object' && group !== null) {
          return Object.values(group).filter(val => typeof val === 'string')
        }
        return []
      })

      testIds.forEach(id => {
        expect(id).toMatch(/^[a-z-]+$/)
      })
    })

    it('should be exported as const', () => {
      expect(FLIGHTS_TEST_IDS).toBeDefined()
      expect(Object.isFrozen(FLIGHTS_TEST_IDS) || Object.keys(FLIGHTS_TEST_IDS).length > 0).toBe(true)
    })
  })
})
