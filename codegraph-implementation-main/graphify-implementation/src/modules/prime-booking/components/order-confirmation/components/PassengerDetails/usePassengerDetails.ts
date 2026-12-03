import { useEffect, useMemo, useState } from 'react'
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore'
import { mapPassengerCrossellDetails } from '../../models/mappers/PassengerCrossellMapper'
import { mapOrderConfirmationPassengers, mapToDisplayPassengers } from './utilities'
import type { PassengerDetailsProps } from '../../types'
import type { PassengerDisplayData } from './types'

export function usePassengerDetails(orderConfirmation: PassengerDetailsProps['orderConfirmation']) {
    const retrieveOrderDetails = useNewGlobalStore((state) => state.retrieveOrderDetails)

    const [expandedPassengerIndex, setExpandedPassengerIndex] = useState<number | null>(null)
    const [passengerData, setPassengerData] = useState<Record<number, PassengerDisplayData>>({})
    const [isLoading, setIsLoading] = useState<Record<number, boolean>>({})
    const [isUnavailable, setIsUnavailable] = useState<Record<number, boolean>>({})

    useEffect(() => {
        if (!retrieveOrderDetails) return

        const mapped = mapToDisplayPassengers(mapPassengerCrossellDetails(retrieveOrderDetails))
        const dataByIndex = mapped.reduce<Record<number, PassengerDisplayData>>((accumulator, passenger) => {
            accumulator[passenger.originalIndex] = passenger
            return accumulator
        }, {})

        setPassengerData(dataByIndex)
    }, [retrieveOrderDetails])

    const togglePassenger = (index: number, passengerId: string) => {
        setExpandedPassengerIndex((previous) => (previous === index ? null : index))

        if (passengerData[index]) return

        if (!retrieveOrderDetails) {
            setIsUnavailable((previous) => ({ ...previous, [index]: true }))
            return
        }

        setIsLoading((previous) => ({ ...previous, [index]: true }))

        try {
            const mapped = mapToDisplayPassengers(mapPassengerCrossellDetails(retrieveOrderDetails))
            const match = mapped.find((passenger) => passenger.id === passengerId) || mapped[index]

            if (match) {
                setPassengerData((previous) => ({ ...previous, [index]: match }))
            } else {
                setIsUnavailable((previous) => ({ ...previous, [index]: true }))
            }
        } catch {
            setIsUnavailable((previous) => ({ ...previous, [index]: true }))
        } finally {
            setIsLoading((previous) => ({ ...previous, [index]: false }))
        }
    }

    const passengers = useMemo(
        () => mapOrderConfirmationPassengers(orderConfirmation?.passenger),
        [orderConfirmation?.passenger]
    )

    return {
        expandedPassengerIndex,
        isLoading,
        isUnavailable,
        passengerData,
        passengers,
        togglePassenger
    }
}
