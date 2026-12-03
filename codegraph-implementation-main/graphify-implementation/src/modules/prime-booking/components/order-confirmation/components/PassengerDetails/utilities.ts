import { formatPassengerTitle } from '../../utils/orderConfirmationUtils'
import type { Passenger } from '../../models/orderConfirmation-model'
import type { SearchDetails } from '@/shared/services/searchPanel'
import type { CombinedPassengerDetails } from '@/common/models/passenger.models'
import { FormType, type FieldConfig } from '@/modules/prime-booking/components/passengers-details/models/Config.models'
import type { ContactInfo, PersonalDetail } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import passengerConfigData from '@/modules/prime-booking/components/passengers-details/store/passenger.config.json'
import type { PassengerDisplayData, PassengerSummary } from './types'

export function mapToDisplayPassengers(passengers: CombinedPassengerDetails): PassengerDisplayData[] {
    if (!Array.isArray(passengers)) return []

    return passengers
        .filter((passenger): passenger is NonNullable<typeof passenger> => Boolean(passenger?.id && passenger?.personalDetails))
        .map((passenger, index) => {
            const personalDetails = passenger.personalDetails as PersonalDetail
            const formattedName = `${formatPassengerTitle(personalDetails.title)} ${personalDetails.firstName} ${personalDetails.lastName}`.trim()

            return {
                id: passenger.id as string,
                name: formattedName,
                type: passenger.passengerType as string,
                personalDetails,
                contact: passenger.contact as ContactInfo[],
                originalIndex: index
            }
        })
}

export function getCountryNameFromExtension(extension: string, searchPanelData: SearchDetails | null): string | null {
    if (!extension || !searchPanelData?.countries) return null

    const trimmedExtension = extension.trim()

    for (const country of searchPanelData.countries) {
        if (country && country.extension === trimmedExtension) {
            return country.countryname || null
        }
    }

    return null
}

export function createEmptyContact(): ContactInfo {
    const timestamp = Date.now()

    return {
        contactCategory: 'personal',
        purpose: 'standard',
        contactType: 'mobile',
        mobileNumber: {
            tid: `contact_${timestamp}`,
            mobileNumber: ''
        },
        countryCode: '',
        email: {
            tid: `email_${timestamp}`,
            email: ''
        }
    }
}

export function mapOrderConfirmationPassengers(passengers: Record<string, Passenger> | undefined): PassengerSummary[] {
    return Object.entries(passengers || {}).map(([id, passenger], index) => ({
        id,
        name: `${formatPassengerTitle(passenger.title)} ${passenger.firstName} ${passenger.lastName}`.trim(),
        type: passenger.type,
        originalIndex: index,
        firstName: passenger.firstName,
        lastName: passenger.lastName
    }))
}

export function buildFieldConfigs(passengerType: string): FieldConfig[] {
    const passengerTypeConfig = passengerConfigData.passengerTypes.find((config) => config.code === passengerType)
        ?? passengerConfigData.passengerTypes.find((config) => config.code === 'ADT')
        ?? passengerConfigData.passengerTypes[0]

    return passengerTypeConfig.fields.map(({ field }) => ({
        ui_id: field.ui_id,
        formType: field.formType as FormType,
        fieldName: field.fieldName,
        label: field.fieldName,
        placeholder: `Enter ${field.fieldName.toLowerCase()}`,
        validation: [],
        allowedValues: field.config?.dropdown || undefined,
        range: {
            min: passengerTypeConfig.age_lower_bound,
            max: passengerTypeConfig.age_upper_bound
        }
    }))
}
