/**
 * Capitalize operator names with proper title case
 */
export const capitalizeOperatorName = (name: string): string => {
  if (!name || typeof name !== 'string') return '';
  
  const trimmedName = name.trim();
  
  return trimmedName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Capitalize first letter and after spaces for model values
 */
export const capitalizeModelValue = (value: string): string => {
  if (!value || typeof value !== 'string') return '';
  
  const trimmed = value.trim();
  
  // Handle camelCase preservation for cabin types like 'ecoPremium'
  if (trimmed.includes('eco') && trimmed.toLowerCase() === 'ecopremium') {
    return 'ecoPremium';
  }
  
  // Handle space-separated words
  if (trimmed.includes(' ')) {
    return trimmed
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  
  // For single words, just capitalize first letter, preserving the rest
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

/**
 * Capitalize cabin name with special case handling
 */
export const capitalizeCabinName = (cabinName: string): string => {
  if (!cabinName || typeof cabinName !== 'string') {
    return '';
  }
  
  const trimmedName = cabinName.trim();
  if (trimmedName.length === 0) {
    return '';
  }
  
  const specialCases: Record<string, string> = {
    'economy': 'Economy',
    'business': 'Business',
    'first': 'First Class',
    'firstclass': 'First Class', 
    'first_class': 'First Class',
    'premium_economy': 'Premium Economy',
    'premiumeconomy': 'Premium Economy',
    'eco': 'Economy',
    'bus': 'Business',
    'fc': 'First Class'
  };
  
  const lowerCaseName = trimmedName.toLowerCase();
  
  if (specialCases[lowerCaseName]) {
    return specialCases[lowerCaseName];
  }
  
  return trimmedName
    .split(/[_\s-]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};
