import { useMemo } from 'react';
import type { PTCDiscountCodes } from 'src/shared/services/appconfig/types';
import { convertTimestampToDate } from '../../utils/discounts/dateUtils';

/**
 * Hook for transforming raw discount codes data into table-ready format
 * Matches FareFamily pattern for consistency
 */
export function useDiscountsTableData(discountCodes: PTCDiscountCodes[], searchTerm: string) {
  return useMemo(() => {
    // Filter discounts based on search term
    const filteredDiscounts = searchTerm
      ? discountCodes.filter((discount: PTCDiscountCodes) =>
          discount.discountcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          discount.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (discount.description && discount.description.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      : discountCodes;

    // Transform to table format
    const tableData = filteredDiscounts.map((discount: PTCDiscountCodes) => {
      const uniqueId = `${discount.discountcode}_${discount.passengertypes?.code || 'null'}`;
      return {
        id: uniqueId,
        discountcode: discount.discountcode,
        name: discount.name,
        description: discount.description || '',
        passengertype: discount.passengertypes?.code || '',
        startdate: convertTimestampToDate(discount.startdate),
        enddate: convertTimestampToDate(discount.enddate),
        isactive: discount.isactive !== undefined ? discount.isactive : true,
        _dbData: discount,
      };
    });

    return { tableData };
  }, [discountCodes, searchTerm]);
}
