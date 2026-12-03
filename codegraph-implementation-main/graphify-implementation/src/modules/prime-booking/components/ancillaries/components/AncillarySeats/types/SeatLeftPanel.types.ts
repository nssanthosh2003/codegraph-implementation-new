export interface SeatBundle {
    seatBundleId: string;
    label: string;
    value: string;
    price: string;
    originalTotal?: string;
}
 
export interface SeatBundlePassenger {
    fullName: string;
    passengerId: string;
    seatNumber: string;
    passengerType: string;
    passengerIndex: number;
    frequentFlyerNo?: string;
    seatPrice: string;
    selectedBundle: string | null;
    availableBundles: SeatBundle[];
}
 
export interface SeatsLeftPanelModel {
    routeLabel: string;
    flightId: string;
    seatsWithBundlesCount: number;
    totalSelectedSeatsCount: number;
    passengers: SeatBundlePassenger[];
}
