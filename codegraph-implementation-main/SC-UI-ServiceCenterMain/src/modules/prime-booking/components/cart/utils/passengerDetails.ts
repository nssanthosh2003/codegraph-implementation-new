import { capitalize } from './capitalize-utils';
import { CartPassengerDetails } from '../models/PassengerDetails/Passenger-Details.model';
import { Passenger } from '@/shared/services/passengers/api.models';
import { PassengerTypes,Country } from '@/shared/services/searchPanel/api.models';
import { PassengerData, PassengerDetails } from '@/common/models/passenger.models';

type PassengerInput = Passenger & { isPrimary?: boolean };

export function mapPassengersToCartDetails(
  groupedPassengers: { displayLabel: string; passengers: PassengerDetails }[],
  passengerTypeSummary: string,
  onEdit: () => void,
  onDelete: () => void
): CartPassengerDetails {
  return { groupedPassengers, passengerTypeSummary, onEdit, onDelete };
}

export function mapPassengersToUI(
  passengers: PassengerDetails,
  passengerTypes: PassengerTypes[]
): { displayLabel: string; passengers: PassengerDetails }[] {
  const grouped: Record<string, PassengerDetails> = {};

  passengers.forEach(passenger => {
    const typeCode = passenger.passengerType;
    if (!grouped[typeCode]) grouped[typeCode] = [];
    grouped[typeCode].push({ ...passenger });
  });

  return Object.entries(grouped)
    .filter(([, passengers]) => passengers.length > 0)
    .map(([typeCode, passengers]) => {
      const count = passengers.length;
      const typeName = passengerTypes.find(p => p?.code === typeCode)?.name || typeCode;
      const displayLabel = `${typeName} (${count})`;
      return { displayLabel, passengers };
    });
}

export function getPassengerTypeCountText(passengers: PassengerDetails): string {
  if (!passengers) return '';
  const paxMap: Record<string, number> = {};
  Object.values(passengers).forEach(t => {
    paxMap[t.passengerType] = (paxMap[t.passengerType] || 0) + 1;
  });
  return Object.entries(paxMap).map(([type, count]) => `${count} ${type}`).join(', ');
}

export function formatPassengerName(passenger: PassengerData): string {
  const { title, firstName, lastName } = passenger.personalDetails;
  const titlePart = title ? `${capitalize(title)}.` : '';
  return `${titlePart}${capitalize(firstName)} ${capitalize(lastName)}`.trim();
}

export function formatPassengerPhone(passenger: PassengerData, countries?: Country[]): string | undefined {
  const mobile = passenger.contact?.find((contact) => contact.mobileNumber);
  if (!mobile) return undefined;
//     const number = mobile.mobileNumber.mobileNumber || undefined;
//   if (!number) return undefined;
//   if (!mobile.countryCode) return number;
//   const country = countries?.find((c) => c.extension === mobile.countryCode);
//   const prefix = country?.countryname
//     ? `${country.countryname} (${mobile.countryCode})`
//     : mobile.countryCode;
//   return `${prefix} ${number}`;
// }
  return mobile.countryCode ? `${mobile.countryCode} ${mobile.mobileNumber.mobileNumber}` : mobile.mobileNumber.mobileNumber || undefined;
}
