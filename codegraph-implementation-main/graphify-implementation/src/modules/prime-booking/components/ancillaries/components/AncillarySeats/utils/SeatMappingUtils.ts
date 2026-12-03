import { GetWingAreaRowStyleOptions } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'

export function isExitRowPosition(x: number, exitRowsX: number[]): boolean {
  return exitRowsX.includes(x);
}


export function getWingAreaRowStyle(options: GetWingAreaRowStyleOptions): string {
  // If either boundary is missing, fall back to base class
  if (options.startWings == null || options.endWings == null) {
    return options.baseRowClass || '';
  }

  // If wingClasses is not provided, fall back to base class
  if (!options.wingClasses) {
    return options.baseRowClass || '';
  }

  const isWingArea = options.x >= options.startWings && options.x <= options.endWings;
  if (!isWingArea) return options.baseRowClass || '';

  const isFirst = options.x === options.startWings;
  const isLast = options.x === options.endWings;

  const baseClass = options.baseRowClass || '';

  if (options.startWings === options.endWings) {
    return `${baseClass} ${options.wingClasses.wingAreaRowFirstAndLast}`;
  }
  if (isFirst) {
    return `${baseClass} ${options.wingClasses.wingAreaRowFirst}`;
  }
  if (isLast) {
    return `${baseClass} ${options.wingClasses.wingAreaRowLast}`;
  }
  return `${baseClass} ${options.wingClasses.wingAreaRow}`;
}

export function getColumnLabelForPosition(
  x: number,
  y: number,
  seatData: any[],
  facilities: any[]
): string {
  // First, try to find a seat at the exact position
  const seatAtExactPosition = seatData?.find((s: any) => s.coordinates?.x === x && s.coordinates?.y === y);
  if (seatAtExactPosition && seatAtExactPosition.seatNumber) {
    // Extract column from seat number (e.g., "12A" -> "A")
    const columnMatch = seatAtExactPosition.seatNumber.match(/[A-Z]+/);
    return columnMatch ? columnMatch[0] : '';
  }
  
  // If no seat at exact position, try to find any seat in the same column (y)
  const seatInSameColumn = seatData?.find((s: any) => s.coordinates?.y === y);
  if (seatInSameColumn && seatInSameColumn.seatNumber) {
    const columnMatch = seatInSameColumn.seatNumber.match(/[A-Z]+/);
    return columnMatch ? columnMatch[0] : '';
  }
  
  return '';
}

/**
 * Get dynamic column labels based on visible rows pattern
 * This ensures column labels match the actual seat pattern in the current viewport
 */
export function getDynamicColumnLabelsForVisibleArea(
  gridWidth: number,
  visibleStartRow: number,
  visibleEndRow: number,
  seatData: any[],
  facilities: any[]
): string[] {
  const columnLabels: string[] = [];
  
  for (let y = 0; y < gridWidth; y++) {
    let columnLabel = '';
    
    // Check visible rows for seats in this column, prioritizing current visible area
    for (let x = visibleStartRow; x <= visibleEndRow; x++) {
      const seatAtPosition = seatData?.find((s: any) => 
        s.coordinates?.x === x && s.coordinates?.y === y
      );
      
      if (seatAtPosition && seatAtPosition.seatNumber) {
        const columnMatch = seatAtPosition.seatNumber.match(/[A-Z]+/);
        if (columnMatch) {
          columnLabel = columnMatch[0];
          break; // Found a seat in visible area, use this column label
        }
      }
    }
    
    // If no seat found in visible area, check if there are any seats in this column at all
    if (!columnLabel) {
      const anySeatInColumn = seatData?.find((s: any) => s.coordinates?.y === y);
      if (anySeatInColumn && anySeatInColumn.seatNumber) {
        const columnMatch = anySeatInColumn.seatNumber.match(/[A-Z]+/);
        if (columnMatch) {
          columnLabel = columnMatch[0];
        }
      }
    }
    
    columnLabels.push(columnLabel);
  }
  
  return columnLabels;
}

/**
 * Check if a column has any seats in the specified row range
 */
export function hasSeatsInColumnForRowRange(
  y: number,
  startRow: number,
  endRow: number,
  seatData: any[]
): boolean {
  return seatData?.some((seat: any) => 
    seat.coordinates?.y === y && 
    seat.coordinates?.x >= startRow && 
    seat.coordinates?.x <= endRow
  ) || false;
}

export function findSeatByCoordinates(
  seat: any[],
  x: number,
  y: number
): any | undefined {
  return seat?.find((s: any) => s.coordinates?.x === x && s.coordinates?.y === y);
}

export function findFacilityByCoordinates(
  facilities: any[],
  x: number,
  y: number
): any | undefined {
  return facilities?.find((f: any) => f.coordinates?.x === x && f.coordinates?.y === y);
}


export function getFacilityIcon(code: string): string {
  const codes = code?.toUpperCase();
  if (codes === 'GN') return 'fastfood';
  if (codes === 'LA') return 'toilet';
  return "star";
}

export function getCurrencySymbol(code: string): string {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency: code })
      .formatToParts(0)
      .find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

export function transformSeatData(seat: any[]): any[] {
  return seat?.map((apiSeat: any) => {
    const seatNumber = apiSeat.seatNumber;
    const rowMatch = seatNumber.match(/\d+/);
    const columnMatch = seatNumber.match(/[A-Z]+/);

    return {
      id: seatNumber,
      row: rowMatch ? parseInt(rowMatch[0], 10) : 1,
      column: columnMatch ? columnMatch[0] : 'A',
      x: apiSeat.coordinates.x,
      y: apiSeat.coordinates.y,
      seatNumber,
      travelers: apiSeat.travelers,
      coordinates: apiSeat.coordinates
    };
  }) || [];
}