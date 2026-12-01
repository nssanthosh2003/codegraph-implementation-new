import { useSeatMapStore } from "../store/seatmapsStore";
import { useGlobalStore } from "@/common/store/globalStore";
import { SeatMapService } from "@/shared/services/seatMap/seatMapService";

/**
 * Handles bound click navigation and seat map API calls
 * @param boundIdx - Index of the bound being clicked
 * @param segmentIdx - Index of the segment being clicked  
 * @param flightid - Flight ID for API call
 * @param loadingFlights - Ref object to track loading states
 */
export async function handleBoundClick(
  boundIdx: number, 
  segmentIdx: number, 
  flightid: string,
  loadingFlights: { current: Set<string> }
) {
  const { setActiveBoundIndex, setActiveSegmentIndex, setCachedSeatMap, getCachedSeatMap } = useSeatMapStore.getState();
  const { checkoutData } = useGlobalStore.getState();
  
  setActiveBoundIndex(boundIdx);
  setActiveSegmentIndex(segmentIdx);
  
  // Check if seat map is already cached to avoid duplicate API calls
  const cachedSeatMap = getCachedSeatMap(flightid);
  if (cachedSeatMap) {
    console.log("---------------------", cachedSeatMap);
    return; // Seat map already exists, no need to fetch again
  }
  
  // Check if this flight is already being loaded
  if (loadingFlights.current.has(flightid)) {
    return; // Already loading, skip duplicate request
  }
  
  // Mark as loading
  loadingFlights.current.add(flightid);
  
  try {
    const seatMapResponse = await SeatMapService.fetchSeatMap(checkoutData.checkoutId, flightid);
    if (seatMapResponse) {
      setCachedSeatMap(flightid, seatMapResponse);
    }
  } catch (error) {
    console.error('🚨 Error loading seat map:', error);
  } finally {
    // Remove from loading set
    loadingFlights.current.delete(flightid);
  }
}