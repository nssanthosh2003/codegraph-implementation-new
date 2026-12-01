import { ServiceRegistryItem } from "../../../models/service-catalogue.model";

export interface SeatBundle {
    seatBundleId: string;
    label: string;
    code: string;
    type: string;
    value: string;
    price: string;
    originalTotal?: string;
    conflicts?: ServiceRegistryItem[]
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
