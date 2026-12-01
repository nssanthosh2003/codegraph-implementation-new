import type { ContactInfo, PersonalDetail } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'

export type PassengerDisplayData = {
    id: string;
    name: string;
    type: string;
    personalDetails: PersonalDetail;
    contact: ContactInfo[];
    originalIndex: number;
}

export type PassengerSummary = {
    id: string;
    name: string;
    type: string;
    originalIndex: number;
    firstName: string;
    lastName: string;
}
