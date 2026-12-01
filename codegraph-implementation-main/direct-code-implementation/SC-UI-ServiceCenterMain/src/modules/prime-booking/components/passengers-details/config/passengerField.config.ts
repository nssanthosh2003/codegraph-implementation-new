/**
 * config/passengerField.config.ts
 *
 * Backward-compatible shim.
 * Field definitions now live in passengerFieldMapping.config.ts.
 * This file re-shapes them into the legacy fieldConfig format so all
 * existing consumers (passengerReducer, etc.) continue to work unchanged.
 */

import { passengerFieldMappings, PassengerFieldMappingKey } from './passengerFieldMapping.config'

export type PassengerDetailsFieldConfig = {
    /** equals dtoPath from passengerFieldMapping.config.ts */
    path: string
    required: boolean
    componentUIId: string
    fieldUIId: string
}

export const fieldConfig = Object.fromEntries(
    Object.entries(passengerFieldMappings).map(([key, m]) => [
        key,
        {
            path:          m.dtoPath,
            required:      m.required,
            componentUIId: m.componentUIId,
            fieldUIId:     m.fieldUIId,
        } satisfies PassengerDetailsFieldConfig,
    ])
) as Record<PassengerFieldMappingKey, PassengerDetailsFieldConfig>

export type PassengerDetailsFieldKey = PassengerFieldMappingKey