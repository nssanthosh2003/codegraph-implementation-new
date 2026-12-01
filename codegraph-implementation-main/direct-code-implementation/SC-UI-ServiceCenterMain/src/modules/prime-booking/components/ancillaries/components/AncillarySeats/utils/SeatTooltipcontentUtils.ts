import { getDesignSystemSeatType } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils";
import { formatCurrency } from "@/common/lib/currency-formatting";
import { SeatTooltipData, PositionProps, TooltipContent, HoverSeatData } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatTooltip.types";
import { capitalize } from '@/modules/prime-booking/components/cart/utils/capitalize-utils';


export function getSeatTooltipContent(data: SeatTooltipData): TooltipContent {
    const { seat, seatID, currencyCode } = data;

    const seatType = getDesignSystemSeatType(seat)
    const cabinType = seat?.cabin

    const Status = seat.travelers?.[0].seatAvailabilityStatus
    const prices = seat.travelers?.[0].prices
    let price = 0
    let originalPrice = null

    if (Array.isArray(prices)) {
        price = prices[0]?.total || prices[0]?.base || 0
        originalPrice = prices[0]?.discount?.originalTotal
    } else if (prices) {
        price = prices.total || prices.base || 0
        originalPrice = prices.discount?.originalTotal
    }
    const Price = price > 0 ? formatCurrency(price, currencyCode) : 0;

    const OriginalPrice = originalPrice ? formatCurrency(originalPrice, currencyCode) : null
    const transformSeatType = (seatType: string) => {
        const lowerSeatType = seatType.toLowerCase()
        if (lowerSeatType === 'notavailable') {
            return 'Occupied'
        }
        if (lowerSeatType === 'extralegroom') {
            return 'Extra Legroom'
        }
        if (lowerSeatType === 'paid') {
            return "Chargeable"
        }
        return capitalize(seatType)
    }

    const tranformClassType = (cabinType: string) => {
        if (cabinType === "eco") {
            return "Economy"
        }
        if (cabinType === "business") {
            return "Business"
        }
        return "First Class"
    }

    return {
        seatID,
        seatType: transformSeatType(seatType),
        cabinType: tranformClassType(cabinType),
        price: Price,
        originalPrice: OriginalPrice,
        discount: seat.travelers?.[0]?.prices?.discount,
        status: Status
    }
}



export function getTooltipPosition(Data: PositionProps): string {
    const { colIndex, rowIndex, gridHeight, gridWidth } = Data

    const rowPercent = rowIndex / gridHeight
    const colPercent = colIndex / gridWidth
    if (rowPercent <= 0.2) {
        return 'bottom'
    } else if (rowPercent >= 0.8) {
        return 'top'
    } else if (colPercent <= 0.2) {
        return 'right'
    } else if (colPercent >= 0.8) {
        return 'left'
    } else {
        if (rowPercent < 0.4) {
            return colPercent < 0.5 ? 'right' : 'left'
        } else if (rowPercent > 0.6) {
            return colPercent < 0.5 ? 'bottom' : 'top'
        } else {
            return colPercent < 0.5 ? 'bottom' : 'right'
        }
    }
}


export function getToolTipStyle(hoveredSeat: HoverSeatData) {
    return {
        position: 'fixed' as const,
        left: hoveredSeat.TooltipPosition === 'left' ? hoveredSeat.position.x - 210 :
            hoveredSeat.TooltipPosition === 'right' ? hoveredSeat.position.x + 20 :
                hoveredSeat.position.x,
        top: hoveredSeat.TooltipPosition === 'top' ? hoveredSeat.position.y - 200 :
            hoveredSeat.TooltipPosition === 'bottom' ? hoveredSeat.position.y + 40 :
                hoveredSeat.position.y - 80,
        transform: hoveredSeat.TooltipPosition === 'left' || hoveredSeat.TooltipPosition === 'right' ?
            'none' : 'translateX(-50%)',
        zIndex: 999999,
        pointerEvents: 'none' as const
    }
}