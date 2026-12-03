// Format resolver utilities for manage-order — independent of order-confirmation resolvers
import { MANAGE_ORDER_PASSENGER_TITLE_CONFIG } from '../config/manageOrderConfig';

export function formatManageOrderDuration(durationInSeconds: number): string {
  if (!durationInSeconds) return '';
  const hours = Math.floor(durationInSeconds / 3600);
  const minutes = Math.floor((durationInSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

export function formatManageOrderCityName(cityName: string): string {
  if (!cityName) return '';
  return cityName
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatManageOrderPassengerTitle(title: string): string {
  if (!title) return '';
  return MANAGE_ORDER_PASSENGER_TITLE_CONFIG[title.toUpperCase()] || title;
}

export function formatManageOrderProperCase(text: string): string {
  if (!text) return '';
  return text.toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
}

export function formatManageOrderContactEmail(email: string): string {
  return email ? email.toLowerCase() : '';
}

export function formatManageOrderPaymentDeadline(paymentDeadline: string | null | undefined): string {
  if (!paymentDeadline) return '';
  try {
    const date = new Date(paymentDeadline);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}

export function formatManageOrderLocationDisplay(airportName: string, countryName: string, terminal?: number): string {
  const parts = [airportName, countryName].filter(Boolean);
  const locationStr = parts.join(', ');
  return terminal ? `${locationStr}, T${terminal}` : locationStr;
}
