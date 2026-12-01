export interface passenger {
  passengerid: string;
  firstname: string;
  lastname: string;
  passengertype: string; // ADT , CHD
  passengerid: string;
  firstname: string;
  lastname: string;
  passengertype: string; // ADT , CHD
}

export interface segment {
  flightid: string; //
  boundIndex?: number;
  origin: string; // LHR
  destination: string; // MAA
  marketingairlinecode: string[]; // AY
  marketingairlinenumber: string[]; // 237
}

export interface service {
  type: string;
  passengerid: string; // passenger map to service
  serviceid: string; // primary key of service
  servicecategory: string; // Extra baggage
  servicename: string; // Extra Checked Bag
  price: number; // 70.00
  currencycode: string; // EUR
  servicecode: string; // ABAG
  quantity: number; // number of units selected
}

export interface seat {
  passengerid: String; // which seat mapped to which passenger
  seatid: string; // edit or delete
  seatnumber: string; // 8D
  seatcharacteristics: string[]; // Free or paid
  seattype: string; // RQST
  price: number; // 0.00
  currencycode: string; // EUR
  seatcategory: string; // Seat or seat + wifi
  bundledService?: string;
  bundleType?: string;
  bundleId?: string;
}

export interface seatsummaryList {
  flightid: string; // To handle segment vise selected seat
  seatlist: seat[];
}

export interface servicesummaryList {
  flightid: string;
  servicelist: service[];
  boundIndex: number;
  isBundle: boolean;
}
