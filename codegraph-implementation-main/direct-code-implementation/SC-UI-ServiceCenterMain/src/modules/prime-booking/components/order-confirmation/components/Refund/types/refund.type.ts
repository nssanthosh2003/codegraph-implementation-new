
export interface passenger{
    passengerID:string,
    firstName:string,
    lastName:string,
    passengerType:string,  
}

export interface Tax{
    value: number;
    currencyCode: string;
    code: string;
    category: string;
}

export interface PaymentMethod {
  paymentType: string;
  cardNumber: string;
}

export interface Amount {
    baseFare:number,
    taxes:Tax[],
}
export interface serviceData {
    serviceType:string,
    serviceTypeId:string,
    currencycode:string,
    totalAmount:Amount,
    usedAmount:Amount,
    penalityAmount:Amount,
    nonRefundableAmount:Amount,
    hasNonRefundableAmount:boolean,
    refundedAmount:Amount,
    payment:PaymentMethod,
    status:string,
}

export interface refundData{
    passengerId:string,
    firstName:string,
    lastName:string,
    passengerType:string,
    services:serviceData[],
}