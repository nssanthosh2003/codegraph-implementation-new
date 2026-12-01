import { InViewHookResponse } from "react-intersection-observer"

// Passenger Form Composer Props
interface PassengerFormComposerProps {
	isSecureFlight?: boolean
}

interface PassengerAssociation {
	passengerId: string
	passengerTitle: string
	isSelected: boolean
	selectedBy: string
}

interface NavigationPillConfig {
	passengerId: string
	fetchPassengerTitle: (passengerId: string, defaultName: string) => string
	inView: InViewHookResponse
}

export type {
	PassengerFormComposerProps,
	PassengerAssociation,
	NavigationPillConfig
}