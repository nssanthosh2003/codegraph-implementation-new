// Service categorization rules for manage-order
export const MANAGE_ORDER_SERVICE_CATEGORY_CONFIG = {
  rules: [
    { keywords: ['meal', 'food', 'snack', 'dining', 'breakfast', 'lunch', 'dinner'], category: 'Meals' },
    { keywords: ['wifi', 'internet', 'connectivity', 'network', 'online'], category: 'Internet' },
    { keywords: ['seat', 'upgrade', 'comfort', 'premium', 'extra legroom'], category: 'Seats' },
    { keywords: ['baggage', 'luggage', 'bag', 'carry-on', 'checked'], category: 'Baggage' },
    { keywords: ['lounge', 'access', 'priority'], category: 'Lounge' }
  ],
  defaultCategory: 'Extras'
};

export const MANAGE_ORDER_STATUS_CODE_CONFIG: Record<string, string> = {
  'CONFIRMED': 'Confirmed',
  'CREATED': 'Created',
  'CANCELLED': 'Cancelled',
  'REFUNDED': 'Refunded',
  'PROCESSING': 'Processing',
  'KK': 'Confirmed',
  'HK': 'Holding Confirmed'
};

export const MANAGE_ORDER_PASSENGER_TITLE_CONFIG: Record<string, string> = {
  'MR': 'Mr.',
  'MRS': 'Mrs.',
  'MS': 'Ms.',
  'MISS': 'Miss',
  'DR': 'Dr.',
  'PROF': 'Prof.'
};

export const MANAGE_ORDER_BREADCRUMB_CONFIG = {
  manageOrdersLabel: 'Manage Orders',
};

export function extractManageOrderServiceCategory(service: any): string {
  if (service.categoryType) return service.categoryType;

  if (service.parameters && Array.isArray(service.parameters)) {
    const categoryParam = service.parameters.find(
      (param: any) => param.code === 'category' || param.code === 'categoryType'
    );
    if (categoryParam?.value) return categoryParam.value;
  }

  const serviceName = (service.description || service.name || '').toLowerCase();
  for (const rule of MANAGE_ORDER_SERVICE_CATEGORY_CONFIG.rules) {
    if (rule.keywords.some(keyword => serviceName.includes(keyword))) {
      return rule.category;
    }
  }
  return MANAGE_ORDER_SERVICE_CATEGORY_CONFIG.defaultCategory;
}

export function resolveManageOrderServiceStatus(statusCode: string, dataList?: any): string {
  if (!statusCode) return 'Unknown';
  const configured = MANAGE_ORDER_STATUS_CODE_CONFIG[statusCode.toUpperCase()];
  if (configured) return configured;
  if (dataList?.bookingStatus?.[statusCode]) {
    return dataList.bookingStatus[statusCode].name || dataList.bookingStatus[statusCode];
  }
  return statusCode.charAt(0).toUpperCase() + statusCode.slice(1).toLowerCase();
}
