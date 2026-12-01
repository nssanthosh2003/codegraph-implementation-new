import { Seat , DeckDimensions } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import { HoverSeatData, PositionProps } from "@/modules/prime-booking/components/order-confirmation/components/seats/models/postseat.type";
import { getSeatTooltipContent, getTooltipPosition } from '@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTooltipcontentUtils';

export interface SeatHoverprops{
  seatID:string,
  event:React.MouseEvent,
  seat:Seat[],
  Dimension:DeckDimensions,
  setHoveredSeat?:(hoveredSeat:HoverSeatData)=>void
}
export function handleSeatHover(data:SeatHoverprops){
  const {seatID,event,seat,Dimension,setHoveredSeat} = data;
  const currencyCode = seat?.travelers?.[0]?.prices?.[0]?.currencyCode
  const content = getSeatTooltipContent({
    seat,
    seatID,
    currencyCode
  })
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const positionprop :PositionProps = {
    colIndex:seat.coordinates.y,
    rowIndex:seat.coordinates.x,
    gridHeight:Dimension.length,
    gridWidth:Dimension.width,
  }

  const position = getTooltipPosition(positionprop)
  

  if(setHoveredSeat){
    setHoveredSeat({
      content,
      position:{ x: rect.left + rect.width / 2, y: rect.top },
      TooltipPosition:position
    });
  }
}

export function handleSeatLeaveutils(setHoveredSeat?: (hoveredSeat: any) => void) {
  if (setHoveredSeat) {
    setHoveredSeat(null);
  }
}