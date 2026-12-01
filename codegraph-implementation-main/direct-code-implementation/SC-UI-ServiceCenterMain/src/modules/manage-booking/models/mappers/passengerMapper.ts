import type { ManageContactInfo, ManagePassenger, ManagePassengerId } from '../manageOrder-model';
import { formatManageOrderPassengerTitle, formatManageOrderContactEmail } from '../resolvers/formatResolver';

export function mapManageOrderPassengers(passengers: any[]): Record<ManagePassengerId, ManagePassenger> {
  if (!Array.isArray(passengers)) return {};

  const passengerMap: Record<ManagePassengerId, ManagePassenger> = {};
  passengers.forEach((passenger: any) => {
    if (passenger.id) {
      passengerMap[passenger.id] = mapManageOrderSinglePassenger(passenger);
    }
  });
  return passengerMap;
}

export function mapManageOrderSinglePassenger(passenger: any): ManagePassenger {
  if (!passenger) return { title: '', firstName: '', lastName: '', type: '' };

  const identity = passenger.identityDetails;
  return {
    title: formatManageOrderPassengerTitle(identity?.title || ''),
    firstName: identity?.firstName || '',
    lastName: identity?.lastName || '',
    type: passenger.passengerTypeCode || ''
  };
}

export function mapManageOrderPrimaryContact(response: any): ManageContactInfo | null {
  const passengers = response.passengers;
  const adtPassenger = passengers?.find((p: any) => p.passengerTypeCode === 'ADT');
  if (!adtPassenger) return null;

  const contactDetails = adtPassenger.contactDetails;
  return {
    name: mapManageOrderSinglePassenger(adtPassenger),
    address: extractManageOrderAddress(contactDetails?.address),
    mobile: extractManageOrderMobile(contactDetails?.mobile),
    mail: extractManageOrderEmail(contactDetails?.email)
  };
}

function extractManageOrderAddress(addresses: any[]): string {
  if (!Array.isArray(addresses) || addresses.length === 0) return '';
  const primaryAddress = addresses.find(a => a.isPrimary || a.purpose === 'standard') || addresses[0];
  if (!primaryAddress) return '';
  const components = [
    primaryAddress.streetAddress || primaryAddress.street,
    primaryAddress.city,
    primaryAddress.stateProvince || primaryAddress.state,
    primaryAddress.postalCode || primaryAddress.zipCode,
    primaryAddress.country
  ].filter(Boolean);
  return components.join(', ');
}

function extractManageOrderMobile(mobiles: any[]): string {
  if (!Array.isArray(mobiles) || mobiles.length === 0) return '';
  const primary = mobiles.find(m => m.isPrimary || m.purpose === 'standard') || mobiles[0];
  return primary?.number || '';
}

function extractManageOrderEmail(emails: any[]): string {
  if (!Array.isArray(emails) || emails.length === 0) return '';
  const primary = emails.find(e => e.isPrimary || e.purpose === 'standard') || emails[0];
  return formatManageOrderContactEmail(primary?.emailAddress || primary?.address || '');
}
