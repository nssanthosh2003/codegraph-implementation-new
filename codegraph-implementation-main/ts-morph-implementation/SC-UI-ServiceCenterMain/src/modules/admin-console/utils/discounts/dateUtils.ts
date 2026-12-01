export const convertTimestampToDate = (timestamp: string | undefined): string => {
  if (!timestamp || timestamp === '') return '';
  const date = new Date(parseInt(timestamp));
  return date.toISOString().split('T')[0];
};

export const convertDateToBackend = (dateStr: string | undefined): string => {
  if (!dateStr || dateStr === '') return '';
  return dateStr;
};
