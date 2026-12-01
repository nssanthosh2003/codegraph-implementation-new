export function handleSeatLeave(setHoveredSeat?: (hoveredSeat: any) => void) {
  if (setHoveredSeat) {
    setHoveredSeat(null);
  }
}