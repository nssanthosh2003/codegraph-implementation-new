import { Seat} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'
import { SeatStatus } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues';



export function getDesignSystemSeatType(SeatDataByPassenger:Seat){
    const availabilityStatus = SeatDataByPassenger.travelers?.[0]?.seatAvailabilityStatus;
    const characteristics = SeatDataByPassenger.travelers?.[0]?.seatCharacteristicsCodes || [];
    switch (availabilityStatus?.toUpperCase()) {
        case SeatStatus.Available.toUpperCase():
            if (characteristics.includes('L')) return "extraLegRoom";
            if (characteristics.includes('H')) return "accessible";
            if (characteristics.includes('B')) return "bassinet";
            if (characteristics.includes('CH')) return "paid";
            return "free";
        case SeatStatus.Blocked.toUpperCase():
            return "notAvailable";
        case SeatStatus.Occupied.toUpperCase():
            return "notAvailable";
        default:
            return "free";
    }
}
