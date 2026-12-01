type PostOrderServiceFilterMode = 'meals' | 'baggage' | 'extras';

type ServiceTitleConfig = {
  title: string;
};

export function normalizePaymentStatusValue(value?: string | null): string {
  return String(value ?? '').trim().toLowerCase();
}

export function canEnableAddService(
  enableAddService: boolean,
  paymentStatus?: string | null,
  paymentInfo?: unknown[] | null,
): boolean {
  if (!enableAddService) {
    return false;
  }

  const normalizedPaymentStatus = normalizePaymentStatusValue(paymentStatus);

  if (normalizedPaymentStatus === 'pending') {
    return Array.isArray(paymentInfo) ? paymentInfo.length > 0 : false;
  }

  return normalizedPaymentStatus === 'paid';
}

export const serviceConfig: Record<PostOrderServiceFilterMode, ServiceTitleConfig> & {
  seat: ServiceTitleConfig;
} = {
  meals: {
    title: 'Add Meals',
  },
  baggage: {
    title: 'Add Baggage',
  },
  extras: {
    title: 'Add Service',
  },
  seat: {
    title: 'Add Seat',
  },
};
