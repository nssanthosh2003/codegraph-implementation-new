import { useCallback, useEffect, useState } from "react";

interface UseScrollHandlingProps {
  dimensions?: {
    length: number;
    width: number;
  };
  Seats?: any[];
  Facilities?: any[];
  seatContainerRef: React.RefObject<HTMLDivElement>;
}

export function useScrollHandling({
  dimensions,
  Seats,
  Facilities,
  seatContainerRef
}: UseScrollHandlingProps) {
  const [currentVisibleRow, setCurrentVisibleRow] = useState(1);
  const [visibleRowRange, setVisibleRowRange] = useState({ startRow: 1, endRow: 1 });
  
  const calculateVisibleRow = useCallback(() => {
    if (!seatContainerRef.current || !dimensions) return 1;
    const container = seatContainerRef.current;
    const scrollTop = container.scrollTop;
    const containerHeight = container.clientHeight;
    const rowHeight = 32;
    const headerHeight = 32; // Column header height
    const targetPosition = scrollTop + (containerHeight * 0.25) - headerHeight;
    const estimatedRowIndex = Math.max(1, Math.ceil(targetPosition / rowHeight));
    
    // Calculate visible row range for column label optimization
    const visibleRowsCount = Math.ceil(containerHeight / rowHeight);
    const startRow = Math.max(1, estimatedRowIndex - 2);
    const endRow = Math.min(dimensions.length, estimatedRowIndex + visibleRowsCount - 6);
    
    setVisibleRowRange({ startRow, endRow });
    
    const rowHasSeats = (xCoordinate: number) => {
      return Seats?.some((s: any) => s.coordinates?.x === xCoordinate) ?? false;
    };
    const rowHasOnlyFacilities = (xCoordinate: number) => {
      const hasFacilities = Facilities?.some((f: any) => f.coordinates?.x === xCoordinate);
      const hasSeats = rowHasSeats(xCoordinate);
      return hasFacilities && !hasSeats;
    };
    
    let actualRowX = estimatedRowIndex;
    
    const maxRow = dimensions.length || 1;
    actualRowX = Math.min(actualRowX, maxRow);
    
    if (rowHasOnlyFacilities(actualRowX)) {
      let foundSeatRow = false;
      
      for (let offset = 1; offset <= maxRow; offset++) {
        const forwardRow = actualRowX + offset;
        if (forwardRow <= maxRow && rowHasSeats(forwardRow)) {
          actualRowX = forwardRow;
          foundSeatRow = true;
          break;
        }
        
        const backwardRow = actualRowX - offset;
        if (backwardRow >= 1 && rowHasSeats(backwardRow)) {
          actualRowX = backwardRow;
          foundSeatRow = true;
          break;
        }
      }
      
      if (!foundSeatRow) {
        for (let x = 1; x <= maxRow; x++) {
          if (rowHasSeats(x)) {
            actualRowX = x;
            break;
          }
        }
      }
    }
    
    return actualRowX;
  }, [dimensions, Seats, Facilities]);

  const handleScroll = useCallback(() => {
    const newVisibleRow = calculateVisibleRow();
    if (newVisibleRow !== currentVisibleRow) {
      setCurrentVisibleRow(newVisibleRow);
    }
  }, [currentVisibleRow, calculateVisibleRow]);

  const throttledHandleScroll = useCallback(() => {
    handleScroll();
  }, [handleScroll]);

  useEffect(() => {
    const container = seatContainerRef.current;
    if (!container || !dimensions) return;

    container.addEventListener('scroll', throttledHandleScroll, { passive: true });
    
    const initialRow = calculateVisibleRow();
    setCurrentVisibleRow(initialRow);

    return () => {
      container.removeEventListener('scroll', throttledHandleScroll);
    };
  }, [dimensions, throttledHandleScroll, calculateVisibleRow]); // Re-run when dimensions change

  return {
    currentVisibleRow,
    visibleRowRange
  };
}