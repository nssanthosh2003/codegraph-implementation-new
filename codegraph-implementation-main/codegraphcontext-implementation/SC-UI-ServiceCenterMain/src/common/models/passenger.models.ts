import { CombinedPassengerData, PassengerData } from "@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models";

type PassengerDetails = Partial<PassengerData>[];
type CombinedPassengerDetails = Partial<CombinedPassengerData>[]

export type {
	PassengerData,
	PassengerDetails,
	CombinedPassengerDetails
};