import { capitalizeOperatorName } from './stringFormatters';

/**
 * Extract and format operator information from flight segments
 */
export const extractOperatorInfo = (segments: any[]) => {
  const allOperators = segments?.map(segment => ({
    name: segment.depatureOperatorName || segment.operatorAirlineName,
    code: segment.operatorAirlineCode,
    flightNumber: segment.marketingFlightNumber,
  })) || [];

  const allOperatorNames = allOperators
    .map(op => capitalizeOperatorName(op.name))
    .filter(name => name)
    .join(', ');

  const allOperatorCodesWithNumbers = allOperators
    .map(op => `${op.code}${op.flightNumber}`)
    .filter(code => code && code.length > 0);

  return { allOperatorNames, allOperatorCodesWithNumbers };
};

/**
 * Extract departure information from flight segment
 */
export const extractDepartureInfo = (firstSegment: any) => ({
  time: firstSegment?.depatureFormatedTime,
  date: firstSegment?.depatureFormatedDate,
  code: firstSegment?.depatureLocationCode?.toUpperCase() || '',
});

/**
 * Extract arrival information from flight segment
 */
export const extractArrivalInfo = (lastSegment: any) => ({
  time: lastSegment?.arrivalFormatedTime,
  date: lastSegment?.arrivalFormatedDate,
  code: lastSegment?.arrivalLocationCode?.toUpperCase() || '',
});
