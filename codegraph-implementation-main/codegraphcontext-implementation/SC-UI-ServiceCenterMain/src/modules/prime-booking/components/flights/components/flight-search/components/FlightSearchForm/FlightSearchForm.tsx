"use client"

import { useFlightSearchStore } from "../../stores/store"
import { useGlobalStore } from "@/common/store/globalStore"
import { useGlobalStore as useNewGlobalStore, useUiLocked } from "@/common/store/store/globalStore"
import { useFlightResultStore } from "@/modules/prime-booking/components/flight-result/stores/store"
import LocationAutocomplete from "../LocationAutoComplete/LocationAutocomplete"
import PassengerFormFields from "../PassengerFormFields/PassengerFormFields"
import { CollapsedSearchForm } from "../CollapsedSearchForm/CollapsedSearchForm"
import { useI18n } from "@/common/contexts/i18n-context"
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils"
import { useEffect, useRef, useState } from "react"
import { Button, InputField, RadioButton, DatePicker, Icon } from "@nevioservicecenter/design-system";
import { themeVars } from "@nevioservicecenter/design-system/theme";

import * as styles from "./FlightSearchForm.css";
import { fieldMiddleWare } from "@/shared/services/middleware/feature-mapping/field.middleware"
import { useFieldPermission } from "@/shared/hooks/useFieldPermission"
import { ComponentVisibilityWrapper } from "../../../../../visibility-wrapper/ComponentVisibilityWrapper"
import {
  validateFlightSearchForm,
  isFlightSearchFormValid,
  getFieldError,
  hasLocationError,
  validateDepartureLocationRealTime,
  validateArrivalLocationRealTime,
  validateDifferentLocations,
  type ValidationError
} from "../../utils/flight-search-validation"
import {
  getAvailableFareTypes,
  getAvailablePassengerTypes,
  isFormValid as validateForm,
  getTotalPassengerCount,
  handleSearch as performSearch,
  handleClear as performClear,
  handleCollapse as performCollapse,
  getAvailablePromocodes
} from "../../utils"
import { FlightSearchFormProps } from "../../models/flight-search.model"
import { FLIGHTS_TEST_IDS } from "../../../../utils/data-testids"

import UI_KEY_Translation from "@/ui-key-translation.json";

type BoundState = {
  from: string
  to: string
  departureDate: string
}

type FormSnapshot = {
  from: string
  to: string
  departureDate: string
  returnDate: string
  classTypes: string[]
  promoCode: string
  guestType: string
  count: number
  discountCode: string
  loyaltyProgram: string
  memberId: string
  isRoundTrip: boolean
  isMulticity: boolean
  secondBound: BoundState
  additionalPassengers: Array<{
    guestType: string
    count: number
    discountCode: string
    loyaltyProgram: string
    memberId: string
  }>
}

export function FlightSearchForm({ searchPanelData, isSearchFormCollapsed, searchMode, setSearchFormCollapsed, setSearchMode }: FlightSearchFormProps) {
  const { getHomeLabel } = useI18n();
  const currentFeatureUIID = useCurrentFeatureUIID();
  const [roundTripSecondBound, setRoundTripSecondBound] = useState<BoundState>({
    from: '',
    to: '',
    departureDate: ''
  })
  const [multiCitySecondBound, setMultiCitySecondBound] = useState<BoundState>({
    from: '',
    to: '',
    departureDate: ''
  })
  const [locationClearKey, setLocationClearKey] = useState(0)
  const [swapKey, setSwapKey] = useState(0)
  const [secondSwapKey, setSecondSwapKey] = useState(0)
  const [selectedOutboundDate, setSelectedOutboundDate] = useState('')
  const [calendarResetKey, setCalendarResetKey] = useState(0)
  const [isFormEdited, setIsFormEdited] = useState(false)
  const initialFormSnapshotRef = useRef<string | null>(null)
  const [isInitialSnapshotReady, setIsInitialSnapshotReady] = useState(false)

  // Get feature mapping loading state to trigger re-renders
  const featureMapping = useGlobalStore(state => state.featureMapping)
  const isFeatureMappingLoaded = useGlobalStore(state => state.isFeatureMappingLoaded)
  // Listen for global clear trigger and reset local form
  const { clearFlightSearchFormTrigger } = useGlobalStore();
  useEffect(() => {
    // Only reset if trigger changes (ignore initial mount)
    if (clearFlightSearchFormTrigger > 0 && searchMode === 'new') {
      resetForm();
      clearAdditionalPassengers();
      setRoundTripSecondBound({ from: '', to: '', departureDate: '' })
      setMultiCitySecondBound({ from: '', to: '', departureDate: '' })
      setSelectedOutboundDate('')
      setCalendarResetKey((k) => k + 1)
      setIsFormEdited(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearFlightSearchFormTrigger]);

  const {
    flightSearch,
    updateFlightSearch,
    additionalPassengers,
    addAdditionalPassenger,
    updateAdditionalPassenger,
    removeAdditionalPassenger,
    clearAdditionalPassengers,
    validationErrors,
    setValidationErrors,
    hasTriedToSubmit,
    setHasTriedToSubmit,
    clearSearch,
    resetForm,
    setSearchPanelData,
    swapLocations,
  } = useFlightSearchStore()

  const {
    isSearching,
    setSearching,
    updateFlightSearchParams,
    setFlightResults,
    setLastSearchPassengers,
    setIsRoundTripSearch,
    setCurrentTripPhase,
    setFlightSearch,
    setLocale,
    setSearchError,
    setSearchedPassengers
  } = useGlobalStore()


  // FlightResult store for original search params
  const { setOriginalSearchParams: setFlightResultOriginalSearchParams } = useFlightResultStore()
  const [loading, setLoading] = useState<boolean>(false);
  const uiLocked = useUiLocked();
  const oneWayPermission = useFieldPermission(UI_KEY_Translation.components.onewayRadioBtn);
  const roundTripPermission = useFieldPermission(UI_KEY_Translation.components.roundTripRadioBtn);
  const multiCityPermission = useFieldPermission(UI_KEY_Translation.components.multicityRadioBtn);

  const isTripTypeAvailable = (permission: typeof oneWayPermission) =>
    permission.isVisible && permission.isEnabled;

  // The search store defaults to Round Trip. If that option is unavailable,
  // select the first permitted trip type so the form always has a valid mode.
  useEffect(() => {
    const currentTripTypeAvailable = flightSearch.isMulticity
      ? isTripTypeAvailable(multiCityPermission)
      : flightSearch.isRoundTrip
        ? isTripTypeAvailable(roundTripPermission)
        : isTripTypeAvailable(oneWayPermission);

    if (currentTripTypeAvailable) {
      return;
    }

    if (isTripTypeAvailable(oneWayPermission)) {
      updateFlightSearch('isRoundTrip', false);
      updateFlightSearch('isMulticity', false);
    } else if (isTripTypeAvailable(roundTripPermission)) {
      updateFlightSearch('isRoundTrip', true);
      updateFlightSearch('isMulticity', false);
    } else if (isTripTypeAvailable(multiCityPermission)) {
      updateFlightSearch('isRoundTrip', false);
      updateFlightSearch('isMulticity', true);
    }
  }, [
    flightSearch.isMulticity,
    flightSearch.isRoundTrip,
    oneWayPermission.isEnabled,
    oneWayPermission.isVisible,
    roundTripPermission.isEnabled,
    roundTripPermission.isVisible,
    multiCityPermission.isEnabled,
    multiCityPermission.isVisible,
    updateFlightSearch,
  ]);

  // Set default class type to Economy if none selected
  useEffect(() => {
    const fareTypes = getAvailableFareTypes(searchPanelData)
    if (!fareTypes.length) {
      return
    }

    const selectedClassTypes = flightSearch.classTypes || []
    const hasValidSelection =
      selectedClassTypes.length > 0 &&
      selectedClassTypes.every((selectedType) =>
        fareTypes.some((type: any) => type.name === selectedType),
      )

    if (!hasValidSelection) {
      const economyType = fareTypes.find((type: any) => type.name.toLowerCase().includes('economy'))
      if (economyType) {
        updateFlightSearch('classTypes', [economyType.name])
      }
    }
  }, [searchPanelData, flightSearch.classTypes, updateFlightSearch])

  // Set search panel data and update default guestType
  useEffect(() => {
    if (searchPanelData?.passengertypes) {
      setSearchPanelData(searchPanelData)
    }
  }, [searchPanelData, setSearchPanelData])

  // Round-trip Flight 2 should always mirror Flight 1 in reverse (to -> from).
  // Keep this in sync so Flight 2 is pre-populated and displayed correctly.
  useEffect(() => {
    if (!flightSearch.isRoundTrip) {
      return
    }

    setRoundTripSecondBound({
      from: flightSearch.to || '',
      to: flightSearch.from || '',
      departureDate: flightSearch.returnDate || '',
    })
  }, [
    flightSearch.isRoundTrip,
    flightSearch.from,
    flightSearch.to,
    flightSearch.returnDate,
  ])

  // Real-time validation effect with debounce
  useEffect(() => {
    if (searchPanelData?.countries && searchPanelData.countries.length > 0) {
      // Add a small delay to avoid showing errors while user is typing
      const timeoutId = setTimeout(() => {

        if (hasTriedToSubmit) {
          // Show all errors after submit attempt
          const errors = validateFlightSearchForm(flightSearch, searchPanelData.countries)
          setValidationErrors(errors)
        } else {
          // Show only real-time location validation errors
          const errors: ValidationError[] = []

          // Real-time validation for invalid options only
          const fromErrors = validateDepartureLocationRealTime(flightSearch.from, searchPanelData.countries)
          const toErrors = validateArrivalLocationRealTime(flightSearch.to, searchPanelData.countries)

          errors.push(...fromErrors)
          errors.push(...toErrors)

          // Also check if locations are different (if both have values)
          if (flightSearch.from && flightSearch.to) {
            errors.push(...validateDifferentLocations(flightSearch.from, flightSearch.to))
          }

          setValidationErrors(errors)
        }
      }, 300) // 300ms delay

      return () => clearTimeout(timeoutId)
    }
  }, [flightSearch.from, flightSearch.to, flightSearch.departureDate, flightSearch.returnDate, flightSearch.isRoundTrip, flightSearch.classTypes, searchPanelData, hasTriedToSubmit])


  // Check if all mandatory fields are filled using imported function
  const parseDateValue = (value: string): Date | null => {
    if (!value) return null
    const trimmed = value.trim()
    if (!trimmed) {
      return null
    }

    if (trimmed.includes('/')) {
      const [day, month, year] = trimmed.split('/')
      if (!day || !month || !year) {
        return null
      }

      const parsed = new Date(Number(year), Number(month) - 1, Number(day))
      return Number.isNaN(parsed.getTime()) ? null : parsed
    }

    const isoDatePart = trimmed.includes('T') ? trimmed.split('T')[0] : trimmed
    const isoParsed = new Date(isoDatePart)
    if (Number.isNaN(isoParsed.getTime())) {
      return null
    }

    return new Date(
      isoParsed.getFullYear(),
      isoParsed.getMonth(),
      isoParsed.getDate(),
    )
  }

  const isSecondDateBeforeFirstDate = (
    firstDateValue: string,
    secondDateValue: string,
  ) => {
    const firstDate = parseDateValue(firstDateValue)
    const secondDate = parseDateValue(secondDateValue)

    if (!firstDate || !secondDate) {
      return false
    }

    return secondDate.getTime() < firstDate.getTime()
  }

  const isFormValid = () => {
    const baseFormValid = validateForm(
      flightSearch,
      additionalPassengers,
      searchPanelData,
      isFlightSearchFormValid,
      {
        loyaltyProgram: isLoyaltyProgramRequired,
        memberId: isMemberIdRequired,
      },
    )
    const requiredPassengerFieldsValid =
      requiredPassengerFieldsAreFilled(flightSearch) &&
      additionalPassengers.every(requiredPassengerFieldsAreFilled)
    const requiredPromoCodeValid = !isPromoCodeRequired || !!flightSearch.promoCode.trim()

    if (!requiredPassengerFieldsValid || !requiredPromoCodeValid) {
      return false
    }

    const requiresSecondBound = flightSearch.isRoundTrip || flightSearch.isMulticity
    const activeSecondBound = flightSearch.isMulticity ? multiCitySecondBound : roundTripSecondBound

    if (!requiresSecondBound) {
      return baseFormValid
    }

    if (flightSearch.isRoundTrip) {
      return baseFormValid && !!flightSearch.returnDate?.trim()
    }

    const boundTwoFrom = activeSecondBound.from.trim()
    const boundTwoTo = activeSecondBound.to.trim()
    const boundTwoDate = activeSecondBound.departureDate.trim()

    const hasRequiredFields = !!boundTwoFrom && !!boundTwoTo && !!boundTwoDate
    const hasDifferentLocations = boundTwoFrom.toUpperCase() !== boundTwoTo.toUpperCase()
    const hasValidDateOrder = !isSecondDateBeforeFirstDate(
      flightSearch.departureDate,
      boundTwoDate,
    )

    const countries = searchPanelData?.countries || []
    const fromValid = countries.length > 0 ? validateDepartureLocationRealTime(boundTwoFrom, countries).length === 0 : true
    const toValid = countries.length > 0 ? validateArrivalLocationRealTime(boundTwoTo, countries).length === 0 : true

    return baseFormValid && hasRequiredFields && hasDifferentLocations && hasValidDateOrder && fromValid && toValid
  }

  const isPromoCodeRequired = fieldMiddleWare.isRequired(
    currentFeatureUIID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["promoCodeFlightSerach"],
    false,
  )
  const isDiscountCodeRequired = fieldMiddleWare.isRequired(
    currentFeatureUIID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerDiscountCode"],
    false,
  )
  const isLoyaltyProgramRequired = fieldMiddleWare.isRequired(
    currentFeatureUIID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerLoyaltyProgramCode"],
    false,
  )
  const isMemberIdRequired = fieldMiddleWare.isRequired(
    currentFeatureUIID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerMemberId"],
    false,
  )

  const requiredPassengerFieldsAreFilled = (passenger: {
    guestType: string
    discountCode: string
    loyaltyProgram: string
    memberId: string
  }) => {
    if (passenger.guestType.toLowerCase().includes('infant')) {
      return true
    }

    return (
      (!isDiscountCodeRequired || !!passenger.discountCode.trim()) &&
      (!isLoyaltyProgramRequired || !!passenger.loyaltyProgram.trim()) &&
      (!isMemberIdRequired || !!passenger.memberId.trim())
    )
  }

  const handleSearch = async () => {
    if (!isFormValid()) {
      setHasTriedToSubmit(true);
      return;
    }
    setLoading(true);
    useNewGlobalStore.getState().setUiLocked(true);
    try {
    // Trigger isNewSearch flag for data clearing
    const { handleNewSearchClick, setIsSidebarCollapsed } = useNewGlobalStore.getState();
    handleNewSearchClick();
    setIsSidebarCollapsed(true);
    
    // // Continue with original search functionality
    await performSearch(
      flightSearch,
      additionalPassengers,
      flightSearch.isRoundTrip
        ? roundTripSecondBound
        : flightSearch.isMulticity
          ? multiCitySecondBound
          : null,
      searchPanelData,
      setHasTriedToSubmit,
      isFormValid,
      setSearchError,
      setSearching,
      (key: string, fallback: string) => getHomeLabel(key as any, fallback),
      (key: string, value: any) => Promise.resolve(updateFlightSearchParams(key as any, value)),
      setIsRoundTripSearch,
      setCurrentTripPhase,
      setFlightResultOriginalSearchParams,
      setLastSearchPassengers,
      setFlightResults,
      setFlightSearch,
      setSearchFormCollapsed,
      setLocale,
      setSearchedPassengers,
      useGlobalStore
    )
    } finally {
      setLoading(false);
      useNewGlobalStore.getState().setUiLocked(false);
    }
  }

  const onChange = (type: string) => {
    setIsFormEdited(true)
    if (type === 'roundTrip') {
      updateFlightSearch("isRoundTrip", true)
      updateFlightSearch("isMulticity", false)
    }
    else if (type === 'multiCity') {
      updateFlightSearch("isRoundTrip", false)
      updateFlightSearch("isMulticity", true)
      updateFlightSearch("returnDate", '')
    } else {
      updateFlightSearch("isRoundTrip", false)
      updateFlightSearch("isMulticity", false)
      updateFlightSearch("returnDate", '')
      setRoundTripSecondBound({ from: '', to: '', departureDate: '' })
      setMultiCitySecondBound({ from: '', to: '', departureDate: '' })
    }
  }

  const normalizeLocationValue = (value: string) => value.trim().toUpperCase()
  const sameLocationMessage = 'Departure and arrival locations must be different'

  const removeSameLocationError = () => {
    setValidationErrors(
      validationErrors.filter((error) => error.message !== sameLocationMessage),
    )
  }

  const addSameLocationError = (field: 'from' | 'to') => {
    const errorsWithoutSameLocation = validationErrors.filter(
      (error) => error.message !== sameLocationMessage,
    )
    setValidationErrors([
      ...errorsWithoutSameLocation,
      { field, message: sameLocationMessage },
    ])
  }

  const handleMainLocationChange = (field: 'from' | 'to', value: string) => {
    setIsFormEdited(true)
    const otherValue = field === 'from' ? flightSearch.to : flightSearch.from
    const isSameLocation =
      !!value.trim() &&
      !!otherValue.trim() &&
      normalizeLocationValue(value) === normalizeLocationValue(otherValue)

    if (isSameLocation) {
      if (field === 'from') {
        updateFlightSearch('from', value)
        updateFlightSearch('to', '')
        addSameLocationError('to')
      } else {
        updateFlightSearch('to', value)
        updateFlightSearch('from', '')
        addSameLocationError('from')
      }
      return
    }

    removeSameLocationError()
    updateFlightSearch(field, value)
  }

  const handleSwap = (isSecondRow: boolean) => {
    setIsFormEdited(true)
    if (isSecondRow) {
      const setter = flightSearch.isMulticity ? setMultiCitySecondBound : setRoundTripSecondBound
      setter((prev) => {
        const next = { ...prev, from: prev.to, to: prev.from }
        return next
      })
      setSecondSwapKey((k) => k + 1)
    } else {
      swapLocations()
      setSwapKey((k) => k + 1)
    }
  }

  const handleSecondBoundLocationChange = (
    field: 'from' | 'to',
    value: string,
  ) => {
    setIsFormEdited(true)
    if (flightSearch.isRoundTrip) {
      return
    }

    const activeSecondBound = flightSearch.isMulticity ? multiCitySecondBound : roundTripSecondBound
    const setActiveSecondBound = flightSearch.isMulticity ? setMultiCitySecondBound : setRoundTripSecondBound
    const otherValue = field === 'from' ? activeSecondBound.to : activeSecondBound.from
    const isSameLocation =
      !!value.trim() &&
      !!otherValue.trim() &&
      normalizeLocationValue(value) === normalizeLocationValue(otherValue)

    if (isSameLocation) {
      setActiveSecondBound((prev) =>
        field === 'from'
          ? { ...prev, from: value, to: '' }
          : { ...prev, to: value, from: '' },
      )
      return
    }

    setActiveSecondBound((prev) => ({ ...prev, [field]: value }))
  }



  const tripRowsCount = flightSearch.isRoundTrip || flightSearch.isMulticity ? 2 : 1
  const isMainSwapEnabled = !!flightSearch.from.trim() || !!flightSearch.to.trim()

  const countries = searchPanelData?.countries || []
  const activeSecondBound = flightSearch.isMulticity ? multiCitySecondBound : roundTripSecondBound
  const isSecondSwapEnabled = !!activeSecondBound.from.trim() || !!activeSecondBound.to.trim()

  const getCurrentFormSnapshot = (): FormSnapshot => ({
    from: flightSearch.from,
    to: flightSearch.to,
    departureDate: flightSearch.departureDate,
    returnDate: flightSearch.returnDate || '',
    classTypes: [...flightSearch.classTypes],
    promoCode: flightSearch.promoCode,
    guestType: flightSearch.guestType,
    count: flightSearch.count,
    discountCode: flightSearch.discountCode,
    loyaltyProgram: flightSearch.loyaltyProgram,
    memberId: flightSearch.memberId,
    isRoundTrip: flightSearch.isRoundTrip,
    isMulticity: flightSearch.isMulticity,
    secondBound: {
      from: activeSecondBound.from,
      to: activeSecondBound.to,
      departureDate: activeSecondBound.departureDate,
    },
    additionalPassengers: additionalPassengers.map((passenger: any) => ({
      guestType: passenger.guestType,
      count: passenger.count,
      discountCode: passenger.discountCode,
      loyaltyProgram: passenger.loyaltyProgram,
      memberId: passenger.memberId,
    })),
  })

  useEffect(() => {
    if (isInitialSnapshotReady) {
      return
    }

    if (!searchPanelData?.passengertypes) {
      return
    }

    // Wait for auto-initialized defaults (class type + round-trip mirror values)
    // before taking the baseline snapshot used by Clear button dirty-state logic.
    const availableFareTypes = getAvailableFareTypes(searchPanelData)
    const selectedClassTypes = flightSearch.classTypes || []
    const hasValidInitialClassSelection =
      availableFareTypes.length === 0 ||
      (selectedClassTypes.length > 0 &&
        selectedClassTypes.every((selectedType) =>
          availableFareTypes.some((type: any) => type.name === selectedType),
        ))

    const isRoundTripSecondBoundSynced =
      !flightSearch.isRoundTrip ||
      (
        roundTripSecondBound.from === (flightSearch.to || '') &&
        roundTripSecondBound.to === (flightSearch.from || '') &&
        roundTripSecondBound.departureDate === (flightSearch.returnDate || '')
      )

    if (!hasValidInitialClassSelection || !isRoundTripSecondBoundSynced) {
      return
    }

    initialFormSnapshotRef.current = JSON.stringify(getCurrentFormSnapshot())
    setIsInitialSnapshotReady(true)
    setIsFormEdited(false)
  }, [
    isInitialSnapshotReady,
    searchPanelData?.passengertypes,
    flightSearch.from,
    flightSearch.to,
    flightSearch.departureDate,
    flightSearch.returnDate,
    flightSearch.classTypes,
    flightSearch.promoCode,
    flightSearch.guestType,
    flightSearch.count,
    flightSearch.discountCode,
    flightSearch.loyaltyProgram,
    flightSearch.memberId,
    flightSearch.isRoundTrip,
    flightSearch.isMulticity,
    roundTripSecondBound.from,
    roundTripSecondBound.to,
    roundTripSecondBound.departureDate,
    activeSecondBound.from,
    activeSecondBound.to,
    activeSecondBound.departureDate,
    additionalPassengers,
  ])

  useEffect(() => {
    if (!isInitialSnapshotReady || !initialFormSnapshotRef.current) {
      setIsFormEdited(false)
      return
    }

    const hasChanges = JSON.stringify(getCurrentFormSnapshot()) !== initialFormSnapshotRef.current
    setIsFormEdited(hasChanges)
  }, [
    isInitialSnapshotReady,
    flightSearch.from,
    flightSearch.to,
    flightSearch.departureDate,
    flightSearch.returnDate,
    flightSearch.classTypes,
    flightSearch.promoCode,
    flightSearch.guestType,
    flightSearch.count,
    flightSearch.discountCode,
    flightSearch.loyaltyProgram,
    flightSearch.memberId,
    flightSearch.isRoundTrip,
    flightSearch.isMulticity,
    activeSecondBound.from,
    activeSecondBound.to,
    activeSecondBound.departureDate,
    additionalPassengers,
  ])

  const currentFormSnapshotString = JSON.stringify(getCurrentFormSnapshot())
  const isClearEnabled =
    isInitialSnapshotReady &&
    !!initialFormSnapshotRef.current &&
    currentFormSnapshotString !== initialFormSnapshotRef.current

  const boundTwoFromError = flightSearch.isMulticity
    ? (!activeSecondBound.from.trim() && hasTriedToSubmit
      ? 'Departure is required'
      : (activeSecondBound.from.trim() && validateDepartureLocationRealTime(activeSecondBound.from, countries).length > 0
        ? validateDepartureLocationRealTime(activeSecondBound.from, countries)[0].message
        : undefined))
    : undefined
  const boundTwoToError = flightSearch.isMulticity
    ? (!activeSecondBound.to.trim() && hasTriedToSubmit
      ? 'Arrival is required'
      : (activeSecondBound.to.trim() && validateArrivalLocationRealTime(activeSecondBound.to, countries).length > 0
        ? validateArrivalLocationRealTime(activeSecondBound.to, countries)[0].message
        : undefined))
    : undefined
  const boundTwoLocationError = (flightSearch.isRoundTrip || flightSearch.isMulticity) && activeSecondBound.from.trim() && activeSecondBound.to.trim() &&
    activeSecondBound.from.trim().toUpperCase() === activeSecondBound.to.trim().toUpperCase()
    ? 'Departure and arrival locations must be different'
    : undefined
  const boundTwoDateBeforeDepartureError =
    (flightSearch.isRoundTrip || flightSearch.isMulticity) &&
    activeSecondBound.departureDate?.trim() &&
    flightSearch.departureDate?.trim() &&
    isSecondDateBeforeFirstDate(
      flightSearch.departureDate,
      activeSecondBound.departureDate,
    )
      ? (() => {
          const d = parseDateValue(flightSearch.departureDate)
          const formatted = d
            ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : flightSearch.departureDate
          return `Select the date after ${formatted}`
        })()
      : undefined
  const boundTwoDateError = (flightSearch.isRoundTrip || flightSearch.isMulticity) && hasTriedToSubmit && !activeSecondBound.departureDate.trim()
    ? 'Departure date is required'
    : boundTwoDateBeforeDepartureError


  // Collapsed view
  if (isSearchFormCollapsed) {
    return (
      <ComponentVisibilityWrapper
        type="component"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        defaultVisible={true}
        defaultEnable={true}
      >
        <CollapsedSearchForm
          flightSearch={flightSearch}
          additionalPassengers={additionalPassengers}
          secondBoundData={activeSecondBound}
          setSearchMode={setSearchMode}
          setSearchFormCollapsed={setSearchFormCollapsed}
          resetForm={resetForm}
        />
      </ComponentVisibilityWrapper>
    )
  }

  // Expanded view
  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <main role="main" aria-label="Flight search form" className={styles.container} data-track-view="flight_search">
        <section aria-label="Trip type selection">
          <div className={styles.topControlsRow}>
            <div className={styles.radioButtons} role="radiogroup" aria-label="Select trip type" aria-required="true">
              <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["onewayRadioBtn"]}
                // fieldUI_ID={UI_KEY_Translation.fields["onewayRadioBtn"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div className={`${styles.tripTypeOption} ${!flightSearch.isRoundTrip && !flightSearch.isMulticity ? styles.tripTypeOptionSelected : ''}`}>
                  <RadioButton
                    label={getHomeLabel("one_way", "Oneway")}
                    checked={!flightSearch.isRoundTrip && !flightSearch.isMulticity}
                    onChange={() => onChange('oneWay')}
                    testId="oneWay-radio"
                    disabled={loading}
                    aria-label="Select one way flight - book a single journey to your destination"
                  />
                </div>
              </ComponentVisibilityWrapper>

              <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["roundTripRadioBtn"]}
                // fieldUI_ID={UI_KEY_Translation.fields["roundTripRadioBtn"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div className={`${styles.tripTypeOption} ${flightSearch.isRoundTrip ? styles.tripTypeOptionSelected : ''}`}>
                  <RadioButton
                    label={getHomeLabel("round_trip", "Round Trip")}
                    checked={flightSearch.isRoundTrip}
                    onChange={() => onChange('roundTrip')}
                    testId="roundTrip-radio"
                    disabled={loading}
                    aria-label="Select round trip flight - book flights to and from your destination"
                  />
                </div>
              </ComponentVisibilityWrapper>

              <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["multicityRadioBtn"]}
                // fieldUI_ID={UI_KEY_Translation.fields["multicityRadioBtn"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div className={`${styles.tripTypeOption} ${flightSearch.isMulticity ? styles.tripTypeOptionSelected : ''}`}>
                  <RadioButton
                    label={getHomeLabel("multicity", "Multicity")}
                    checked={flightSearch.isMulticity}
                    onChange={() => onChange('multiCity')}
                    testId="multicity-radio"
                    disabled={loading}
                    aria-label="Select multicity flight - book two bounds in one trip"
                  />
                </div>
              </ComponentVisibilityWrapper>
            </div>

            <div className={styles.classPromoGroup}>
              <div className={styles.classTypeField}>
                <ComponentVisibilityWrapper
                  type="field"
                  featureUI_ID={currentFeatureUIID}
                  componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                  fieldUI_ID={UI_KEY_Translation.fields["classTypeSelectionFlightSearch"]}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <InputField
                    type="checkbox-dropdown"
                    placeholder="Select Class Type"
                    value={flightSearch.classTypes}
                    options={getAvailableFareTypes(searchPanelData)}
                    optionKey="name"
                    maxSelections={3}
                    disableSort={true}
                    testId="class-types"
                    disabled={loading}
                    hoverBorderWidth="1.5px"
                    hoverBorderColor="#000000"
                    required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components["flightSearch"], UI_KEY_Translation.fields["classTypeSelectionFlightSearch"], false)}
                    requiredFieldColor={themeVars.color.primary3}
                    error={[
                      { condition: flightSearch.classTypes.length > 3, message: 'Maximum 3 CFFs can be selected' }
                    ]}
                    onChange={(value) => {
                      setIsFormEdited(true)
                      updateFlightSearch("classTypes", value)
                    }}
                  />
                </ComponentVisibilityWrapper>
              </div>

              <div className={styles.promoCodeField}>
                <ComponentVisibilityWrapper
                  type="field"
                  featureUI_ID={currentFeatureUIID}
                  componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                  fieldUI_ID={UI_KEY_Translation.fields["promoCodeFlightSerach"]}
                  defaultVisible={true}
                  defaultEnable={true}
                >
                  <InputField
                    type="searchable-dropdown"
                    placeholder={getHomeLabel("placeholder_promo", "Promo Code")}
                    iconVisible={false}
                    value={flightSearch.promoCode}
                    hoverBorderWidth="1.5px"
                    hoverBorderColor="#000000"
                    onChange={(value) => {
                      setIsFormEdited(true)
                      updateFlightSearch("promoCode", value)
                    }}
                    disabled={loading}
                    filterFunction={(input: string) =>
                      getAvailablePromocodes(searchPanelData).filter((promo: any) =>
                        promo.code.toLowerCase().includes(input.toLowerCase())
                      )
                    }
                    optionKey="code"
                    // label={getHomeLabel("promo_code", "Promo Code")}
                    testId="promocode"
                    error={[
                      { condition: (flightSearch.promoCode && !getAvailablePromocodes(searchPanelData).map((promo: any) => promo.code)) as boolean, message: `No results found for ${flightSearch.promoCode}` }
                    ]}
                    required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components["flightSearch"], UI_KEY_Translation.fields["promoCodeFlightSerach"], false)}                    requiredFieldColor={themeVars.color.primary3}
                  /> 
                </ComponentVisibilityWrapper>
              </div>
            </div>
          </div>

        {Array.from({ length: tripRowsCount }).map((_, rowIndex) => {
          const isFirstRow = rowIndex === 0
          const isReturnRow = rowIndex > 0
          const isSecondRow = rowIndex === 1
          const flightNumber = rowIndex + 1

          if (isSecondRow && flightSearch.isRoundTrip) return null

          return (
            <div key={`trip-row-${rowIndex}`}>
              <div className={styles.sectionLabel}>Flight {flightNumber}</div>
              {/* {flightSearch.isMulticity && (
                <div className={styles.boundLabel}>{`BOUND ${rowIndex + 1}`}</div>
              )} */}
              <div className={`${styles.grid} ${additionalPassengers.length > 0 ? styles.gridSpace : ''}`}>
              <div className={styles.locationSwapGroup}>
                <div className={styles.locationFieldsGrid}>
                  <ComponentVisibilityWrapper
                    type="field"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                    fieldUI_ID={UI_KEY_Translation.fields["origin"]}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <div>
                      <LocationAutocomplete
                        key={`from-${rowIndex}-${flightSearch.isRoundTrip ? 'rt' : flightSearch.isMulticity ? 'mc' : 'ow'}-${locationClearKey}-${isFirstRow ? swapKey : secondSwapKey}`}
                        label={getHomeLabel("departure", "Departure")}
                        placeholder={getHomeLabel("placeholder_from", "e.g. LHR")}
                        value={isSecondRow ? activeSecondBound.from : flightSearch.from}
                        isEnable={!(isSecondRow && flightSearch.isRoundTrip) && !uiLocked}
                        disabled={loading}
                        onChange={(value) => {
                          if (isSecondRow) {
                            handleSecondBoundLocationChange('from', value)
                            return
                          }
                          handleMainLocationChange('from', value)
                        }}
                        testId={isFirstRow ? "from-input" : `from-input-${rowIndex + 1}`}
                        hasError={isSecondRow ? !!boundTwoFromError : hasLocationError(validationErrors, 'from')}
                        featureUI_ID={currentFeatureUIID}
                        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                        fieldUI_ID={UI_KEY_Translation.fields["origin"]}
                        requiredFieldColor={themeVars.color.primary3}
                      />
                      {isSecondRow && boundTwoFromError && (
                        <p className="text-red-500 text-xs mt-1" role="alert">
                          {boundTwoFromError}
                        </p>
                      )}
                      {!isSecondRow && getFieldError(validationErrors, 'from') && (
                        <p className="text-red-500 text-xs mt-1" role="alert">
                          {getFieldError(validationErrors, 'from')}
                        </p>
                      )}
                    </div>
                  </ComponentVisibilityWrapper>

                  <ComponentVisibilityWrapper
                    type="field"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                    fieldUI_ID={UI_KEY_Translation.fields["destination"]}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <div>
                      <LocationAutocomplete
                        key={`to-${rowIndex}-${flightSearch.isRoundTrip ? 'rt' : flightSearch.isMulticity ? 'mc' : 'ow'}-${locationClearKey}-${isFirstRow ? swapKey : secondSwapKey}`}
                        label={getHomeLabel("arrival", "Arrival")}
                        placeholder={getHomeLabel("placeholder_to", "e.g. CDG")}
                        value={isSecondRow ? activeSecondBound.to : flightSearch.to}
                        isEnable={!(isSecondRow && flightSearch.isRoundTrip) && !uiLocked}
                        disabled={loading}
                        onChange={(value) => {
                          if (isSecondRow) {
                            handleSecondBoundLocationChange('to', value)
                            return
                          }
                          handleMainLocationChange('to', value)
                        }}
                        testId={isFirstRow ? "to-input" : `to-input-${rowIndex + 1}`}
                        hasError={isSecondRow ? !!boundTwoToError || !!boundTwoLocationError : hasLocationError(validationErrors, 'to')}
                        featureUI_ID={currentFeatureUIID}
                        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                        fieldUI_ID={UI_KEY_Translation.fields["destination"]}
                        requiredFieldColor={themeVars.color.primary3}
                      />
                      {isSecondRow && (boundTwoToError || boundTwoLocationError) && (
                        <p className="text-red-500 text-xs mt-1" role="alert">
                          {boundTwoToError || boundTwoLocationError}
                        </p>
                      )}
                      {!isSecondRow && getFieldError(validationErrors, 'to') && (
                        <p className="text-red-500 text-xs mt-1" role="alert">
                          {getFieldError(validationErrors, 'to')}
                        </p>
                      )}
                    </div>
                  </ComponentVisibilityWrapper>
                </div>

                {(isFirstRow || (isSecondRow && flightSearch.isMulticity)) && (
                  <button
                    type="button"
                    onClick={() => handleSwap(isSecondRow)}
                    className={styles.swapButton}
                    disabled={loading || (isSecondRow ? !isSecondSwapEnabled : !isMainSwapEnabled)}
                    aria-label="Swap departure and arrival"
                    data-testid={isSecondRow
                      ? `${FLIGHTS_TEST_IDS.flightSearchForm.swapButton}-2`
                      : FLIGHTS_TEST_IDS.flightSearchForm.swapButton}
                  >
                    <Icon
                      variant="swaphoriz"
                      size="large "
                      color={(isSecondRow ? isSecondSwapEnabled : isMainSwapEnabled) ? '#FFFFFF' : '#B3B3B3'}
                    />
                  </button>
                )}
              </div>

              <ComponentVisibilityWrapper
                type="field"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
                fieldUI_ID={UI_KEY_Translation.fields["datePickerFlightSearch"]}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div style={loading ? { pointerEvents: 'none' } : undefined}>
                  <DatePicker
                    key={isSecondRow ? `second-bound-${selectedOutboundDate}` : `first-bound-${calendarResetKey}-${flightSearch.isRoundTrip ? 'rt' : flightSearch.isMulticity ? 'mc' : 'ow'}`}
                    defaultMonth={isSecondRow ? selectedOutboundDate : undefined}
                    value={{
                      startDate: (isSecondRow
                        ? activeSecondBound.departureDate
                        : isReturnRow
                        ? flightSearch.returnDate
                        : flightSearch.departureDate),
                      endDate: (!isSecondRow && !isReturnRow && flightSearch.isRoundTrip)
                        ? (flightSearch.returnDate || null)
                        : null
                    }}
                    minDate={
                      isSecondRow && flightSearch.departureDate
                        ? flightSearch.departureDate
                        : undefined
                    }
                    onDateSelect={({ startDate, endDate }) => {
                      setIsFormEdited(true)
                      if (isSecondRow) {
                        if (flightSearch.isMulticity) {
                          setMultiCitySecondBound((prev) => ({ ...prev, departureDate: startDate ?? '' }))
                        } else {
                          setRoundTripSecondBound((prev) => ({ ...prev, departureDate: startDate ?? '' }))
                        }
                        if (flightSearch.isRoundTrip) {
                          updateFlightSearch('returnDate', startDate)
                        }
                        return
                      }

                      if (isReturnRow) {
                        updateFlightSearch('returnDate', startDate)
                      } else {
                        updateFlightSearch('departureDate', startDate)
                        setSelectedOutboundDate(startDate ?? '')
                        if (flightSearch.isRoundTrip) {
                          updateFlightSearch('returnDate', endDate ?? null)
                        }
                      }
                    }}
                    label={getHomeLabel("date", "Date")}
                    initialTripType={flightSearch.isRoundTrip ? 'round-trip' : 'one-way'}
                    setTrip={() => {}}
                    disabled={loading}
                    testId={isFirstRow ? "travel-date" : `travel-date-${rowIndex + 1}`}
                    required={fieldMiddleWare.isRequired(currentFeatureUIID, UI_KEY_Translation.components["flightSearch"], UI_KEY_Translation.fields["datePickerFlightSearch"], true)}
                    requiredFieldColor={themeVars.color.primary3}
                  />
                  {isSecondRow && boundTwoDateError && (
                    <p className="text-red-500 text-xs mt-1" role="alert">
                      {boundTwoDateError}
                    </p>
                  )}
                </div>
              </ComponentVisibilityWrapper>
              {/* <div className={styles.separatorContainer}>
                <hr className={styles.separator} />
              </div> */}

             
              </div>
            </div>
          )
        })}
        
        </section>

        <section aria-label="Passenger information">
          <div className={styles.sectionLabel}>Passenger Type</div>
          <div className={`${styles.grid} ${additionalPassengers.length > 0 ? styles.gridSpace : ''}`}>
            <PassengerFormFields
            passenger={flightSearch}
            searchPanelData={searchPanelData}
            flightSearch={flightSearch}
            additionalPassengers={additionalPassengers}
            disabled={loading}
            onPassengerChange={(field, value) => {
              setIsFormEdited(true)
              updateFlightSearch(field, value)
            }}
            featureUI_ID={currentFeatureUIID}
          />
          </div>

          {/* Additional Passenger Rows */}
          {additionalPassengers.map((passenger: any, index: number) => (
          <div className={styles.addPassContainer}>
            <div key={index} className={styles.grid}>
              <PassengerFormFields
                passenger={passenger}
                searchPanelData={searchPanelData}
                flightSearch={flightSearch}
                additionalPassengers={additionalPassengers}
                index={index}
                disabled={loading}
                onPassengerChange={(field, value) => {
                  setIsFormEdited(true)
                  updateAdditionalPassenger(index, field, value)
                }}
                featureUI_ID={currentFeatureUIID}
              />
            </div>
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={currentFeatureUIID}
              componentUI_ID={UI_KEY_Translation.components["removePassengerBtn"]}
              defaultVisible={true}
              defaultEnable={true}
            >
              <button
                type="button"
                onClick={() => {
                  setIsFormEdited(true)
                  removeAdditionalPassenger(index)
                }}
                className={styles.deleteButton}
                disabled={loading}
                title="Remove passenger"
                data-testid={`remove-passenger-${index + 1}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="#666666"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" /></svg>
              </button>
            </ComponentVisibilityWrapper>
          </div>
          ))}

          {/* Add button positioned under passengers field */}
          <div className={styles.addPassButton}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["addPassengerBtn"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              variant="teritary"
              onClick={() => {
                setIsFormEdited(true)
                addAdditionalPassenger()
              }}
              disabled={loading || getTotalPassengerCount(flightSearch.count, additionalPassengers) >= 18}
              testId="add-passengers"
            >
              {getHomeLabel("add_passengers", "Add Passengers")}
            </Button>
          </ComponentVisibilityWrapper>
          </div>
        </section>

        <section aria-label="Search actions">
          <div className={styles.buttonGroup}>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["clearBtnFlightSearch"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              variant="secondary"
              size="medium"
              onClick={() => {
                performClear(resetForm, clearAdditionalPassengers, clearSearch, setSearchMode, setHasTriedToSubmit, setValidationErrors)
                setRoundTripSecondBound({ from: '', to: '', departureDate: '' })
                setMultiCitySecondBound({ from: '', to: '', departureDate: '' })
                setSelectedOutboundDate('')
                setCalendarResetKey((k) => k + 1)
                setLocationClearKey((k) => k + 1)
                setIsFormEdited(false)
              }}
              disabled={loading || !isClearEnabled}
              testId="clear-button"
            >
              {getHomeLabel("clear", "Clear")}
            </Button>
          </ComponentVisibilityWrapper>

          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              size="medium"
              variant="primary"
              onClick={handleSearch}
              disabled={loading || !isFormValid()}
              loading={loading}
              testId="search-button"
            >
              {loading ? getHomeLabel("searching", "Searching...") : getHomeLabel("search", "Search")}
            </Button>
          </ComponentVisibilityWrapper>
          </div>
        </section>
      </main>
    </ComponentVisibilityWrapper>
  )
}