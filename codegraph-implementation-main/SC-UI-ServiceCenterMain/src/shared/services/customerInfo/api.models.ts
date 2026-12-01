export interface CustomerSearchInput {
     token: string;
}

export interface CustomerInfoResponse {
    contactName: string;
    contactFirstName?: string;
    contactLastName?: string;
    contactEmail: string;
    contactPhone: string;
    frequentFlyerNumber: string;
    bookingReference?: string;
}
