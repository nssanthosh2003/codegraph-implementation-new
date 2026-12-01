// Utility to get initials from full name (max 3 letters)
export function getUserAbbreviation(name?: string): string {
  if (!name) return 'U';
  const words = name.trim().split(/\s+/);
  return words.slice(0, 3).map(w => w[0]?.toUpperCase() || '').join('');
}