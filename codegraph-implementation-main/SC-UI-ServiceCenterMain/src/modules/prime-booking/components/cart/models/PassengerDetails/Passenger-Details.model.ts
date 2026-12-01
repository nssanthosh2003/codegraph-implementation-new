import { PassengerDetails } from '@/common/models/passenger.models';

export interface CartPassenger extends PassengerDetails {
  isPrimary?: boolean
}

export interface CartPassengerDetails {
  groupedPassengers: { displayLabel: string; passengers: PassengerDetails }[]
  passengerTypeSummary: string
  onEdit: () => void
  onDelete: () => void
}
