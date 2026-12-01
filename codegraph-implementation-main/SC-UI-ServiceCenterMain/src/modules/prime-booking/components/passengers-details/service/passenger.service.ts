import { PassengerInput, IdentityDetailsInput, ContactDetailsInput, PhoneContactInput, EmailContactInput, AddressContactInput, Gender, NameType, ContactCategoryInput, PhoneContactPurpose, EmailContactPurpose, AddressContactPurpose, FrequentFlyerInput, RegulatoryDetailsInput, RegulatoryApisType } from "@/shared/services/passengers/api.models";
import { CombinedPassengerData, PersonalDetail, ContactInfo, AddressInfo, PassengerAssociation, TravelDocument } from "../models";
import { passengerService } from "@/shared/services/passengers";

async function addPassengers(combinedPassengers: CombinedPassengerData[], passengerAssociations: PassengerAssociation[], checkoutId: string, isSecureFlight: boolean, isPatch: boolean) {
    // Transform the passengers to API format using association data

    const passengerInput = transformPassengers(combinedPassengers, passengerAssociations, isSecureFlight, false, isPatch);


    const result = await passengerService.initiateRequest({
        checkoutId: checkoutId,
        passengers: passengerInput
    }, isPatch);


    return result;
}

function transformPassengers(
    passengers: CombinedPassengerData[],
    passengerAssociations?: PassengerAssociation[],
    isSecureFlight?: boolean,
    isExternalRequest: boolean = false,
    isPatch: boolean = false
): PassengerInput[] {
    const firstAdultId = passengers.find(p => p.passengerType === 'ADT')?.id;
    const optionalAdults = passengers.filter(p => p.id !== firstAdultId && p.passengerType === 'ADT');
    const adultsWithoutContacts = optionalAdults.filter(p => !hasContactDetails(p)).map(p => p.id);
    const someOptionalHaveContacts = optionalAdults.some(p => hasContactDetails(p));

    // If some optional adults filled contacts and some didn't, copy to those without
    // If none filled contacts, isDefault on first adult is sufficient (no copyContactsToPassengers)
    const copyTo = (passenger: CombinedPassengerData) => {
        if (passenger.id !== firstAdultId || adultsWithoutContacts.length === 0) return undefined;
        return someOptionalHaveContacts ? adultsWithoutContacts : undefined;
    };
    

    return passengers.map(passenger =>
        transformSinglePassenger(passenger, passengers, passengerAssociations, isSecureFlight, isExternalRequest, copyTo(passenger), isPatch)
    );

    // console.log(`Trasfomed Passengers: ${JSON.stringify(transformedPassengers)}`);

    // return transformedPassengers
}

function hasContactDetails(passenger: CombinedPassengerData): boolean {
    return (passenger.contact || []).some(c =>
        c.mobileNumber.mobileNumber?.trim() || c.email.email?.trim()
    );
}

/**
 * Transforms a single CombinedPassengerData to PassengerInput
 */
function transformSinglePassenger(
    passenger: CombinedPassengerData,
    passengers: CombinedPassengerData[] = [],
    passengerAssociations?: PassengerAssociation[],
    isSecureFlight?: boolean,
    isExternalRequest: boolean = false,
    copyContactsToPassengers?: string[],
    isPatch: boolean = false
): PassengerInput {
    const isDefaultContactAllowed = shouldSetDefaultContact(passenger, passengers);

    return {
        id: passenger.id,
        // tid: passenger._apiData?.oldPassengerId || undefined,
        associatedPassengerId: isExternalRequest ? getAssociatedPassengerIdExternal(passenger, passengers) : getAssociatedPassengerId(passenger, passengerAssociations), passengerTypeCode: passenger._apiData?.passengerTypeCode || passenger.passengerType,
        identityDetails: transformIdentityDetails(passenger.personalDetails),
        contactDetails: transformContactDetails(
            passenger.contact,
            passenger.address,
            `${passenger.personalDetails.firstName} ${passenger.personalDetails.lastName}`,
            isDefaultContactAllowed,
            isExternalRequest
        ),
        copyContactsToPassengers: copyContactsToPassengers,
        // emergencyContactDetails: undefined, // TODO: Add emergency contact transformation if needed
        frequentFlyer: transformFrequentFlyer(passenger.personalDetails, isPatch),
        // regulatoryDetails: isSecureFlight ? transformTravelDocuments(passenger.travelDocument, passenger.personalDetails) : undefined
    };
}

/**
 * Transforms PersonalDetail to IdentityDetailsInput
 */
function transformIdentityDetails(personalDetails: PersonalDetail): IdentityDetailsInput {
    return {
        title: personalDetails.title || '',
        firstName: personalDetails.firstName || '',
        lastName: personalDetails.lastName || '',
        nameType: NameType.Universal, // Default to Universal as it's most common
        dateOfBirth: formatDateForAPI(personalDetails.dob),
        gender: mapGenderToEnum(personalDetails.gender)
    };
}

/**
 * Transforms contact and address arrays to ContactDetailsInput
 * Returns undefined if no valid contact data exists (instead of partial structures)
 */
function transformContactDetails(
    contacts: ContactInfo[] | undefined,
    addresses: AddressInfo[] | undefined,
    addresseeName: string,
    isDefaultContactAllowed: boolean,
    useTidAsIdFallback: boolean = false
): ContactDetailsInput | undefined {

    if (!contacts?.length && !addresses?.length) {
        return undefined;
    }

    // Build all transformed buckets
    const mobile = transformPhoneContacts(contacts, 'mobile', isDefaultContactAllowed, useTidAsIdFallback);
    const email = transformEmailContacts(contacts, isDefaultContactAllowed, useTidAsIdFallback);
    const landline = transformPhoneContacts(contacts, 'landline', isDefaultContactAllowed, useTidAsIdFallback);
    const address = transformAddressContacts(addresses, addresseeName, isDefaultContactAllowed);
    const fax = transformPhoneContacts(contacts, 'fax', isDefaultContactAllowed, useTidAsIdFallback);

    // If no valid contact data exists in any bucket, return undefined (no partial contactDetails)
    if (!mobile && !email && !landline && !address && !fax) {
        return undefined;
    }

    return {
        mobile,
        email,
        landline,
        address,
        fax
    };
}

/**
 * Transforms phone contacts from ContactInfo array
 */
// Safely extract a single string value — guards against form state still holding legacy arrays
function unwrapSingleValue(value: unknown): string {
    if (Array.isArray(value)) return (value as string[])[0] ?? '';
    return (value as string) ?? '';
}

function transformPhoneContacts(
    contacts: ContactInfo[] | undefined,
    deviceType: 'mobile' | 'landline' | 'fax',
    isDefaultContactAllowed: boolean,
    useTidAsIdFallback: boolean = false
): PhoneContactInput[] | undefined {

    if (!contacts?.length) return undefined;

    const phoneContacts: PhoneContactInput[] = [];
    let globalIndex = 0;

    contacts
        .filter(contact => (contact.contactType || 'mobile').toLowerCase() === deviceType)
        .filter(contact => contact.mobileNumber?.mobileNumber?.trim() && extractExtensionFromCountryCode(contact.countryCode).trim()) // Skip empty phone numbers
        .forEach((contact) => {

            // Create a contact object for each category
            phoneContacts.push({
                // id: `${deviceType}_${globalIndex}`,
                // tid: undefined,
                id: contact.mobileNumber.id || (useTidAsIdFallback ? contact.mobileNumber.tid : undefined),
                tid: contact.mobileNumber.tid,

                isDefault: isDefaultContactAllowed && globalIndex === 0,
                category: ContactCategoryInput.Personal,
                number: contact.mobileNumber.mobileNumber || '',
                countryCode: extractExtensionFromCountryCode(contact.countryCode) || '',
                purposes: [PhoneContactPurpose.Standard],
                // addresseeName: undefined,
                // countrycode: contact.countryCode || ''
            });
            globalIndex++;
        });

    return phoneContacts.length > 0 ? phoneContacts : undefined;
}

/**
 * Transforms email contacts from ContactInfo array
 */
function transformEmailContacts(
    contacts: ContactInfo[] | undefined,
    isDefaultContactAllowed: boolean,
    useTidAsIdFallback: boolean = false
): EmailContactInput[] | undefined {
    if (!contacts?.length) return undefined;

    const emailContacts: EmailContactInput[] = [];
    let globalIndex = 0;

    contacts
        .filter(contact => contact.email?.email?.trim()) // Skip empty emails
        .forEach((contact) => {

            // Create an email contact object for each category
            emailContacts.push({
                // id: `email_${globalIndex}`,
                // tid: undefined,
                id: contact.email.id || (useTidAsIdFallback ? contact.email.tid : undefined),
                tid: contact.email.tid,
                isDefault: isDefaultContactAllowed && globalIndex === 0,
                // category: unwrapSingleValue(contact.contactCategory) as ContactCategoryInput,
                category:ContactCategoryInput.Personal,
                emailAddress: contact.email.email || '',
                purposes: [EmailContactPurpose.Standard]
            });
            globalIndex++;
        });

    return emailContacts.length > 0 ? emailContacts : undefined;
}

/**
 * Transforms address contacts from AddressInfo array
 */
function transformAddressContacts(addresses: AddressInfo[] | undefined, addresseeName: string, isDefaultContactAllowed: boolean): AddressContactInput[] | undefined {
    if (!addresses?.length) return undefined;

    // Skip addresses with empty street or city
    const validAddresses = addresses.filter(address => address.street?.trim() || address.city?.trim());
    if (!validAddresses.length) return undefined;

    const addressContacts = validAddresses.map((address, index) => ({
        // id: `address_${index}`,
        // tid: undefined,
        isDefault: isDefaultContactAllowed && index === 0,
        category: address.addressPurpose as ContactCategoryInput, // Default to personal as string
        addresseeName: addresseeName, // TODO: Extract from personal details if needed
        lines: [address.street, address.state],
        countryCode: address.country,
        stateCode: address.state,
        cityName: address.city,
        zipCode: address.postalCode,
        postalBox: undefined,
        purposes: ['billing'] as AddressContactPurpose[]
    }));

    return addressContacts;
}

/**
 * Transforms travel documents for secure flights
 */
function transformTravelDocuments(travelDocuments: TravelDocument[] | undefined, personalDetails: PersonalDetail): RegulatoryDetailsInput[] | undefined {

    if (!travelDocuments?.length) return undefined;

    // Return travel document data for regulatory details
    return travelDocuments.map((doc, index) => {
        return {
            regulatoryApisType: RegulatoryApisType.ApisDetailRegulatoryDocument,
            regulatoryDocument: {
                documentType: doc.DocumentType,
                number: doc.number,
                issuanceDate: formatDateForAPI(doc.issuanceDate),
                expiryDate: formatDateForAPI(doc.expiryDate),
                issuanceCountryCode: doc.issuanceCountry,
                name: {
                    title: doc.title,
                    firstName: doc.firstName,
                    lastName: doc.lastName,
                    nameType: NameType.Universal,
                },
                nationalityCode: doc.nationality,
                gender: doc.gender,
                birthDate: formatDateForAPI(personalDetails.dob)
            }
        } as RegulatoryDetailsInput;
    });
}

// =============================================================================
// HELPER FUNCTIONS - Enum Mappings and Utilities
// =============================================================================

/**
 * Maps gender string to Gender enum
 */
function extractExtensionFromCountryCode(countryCode: string): string {
    if (!countryCode) return '';
    const match = countryCode.match(/\(([^)]+)\)$/);
    return match ? match[1] : countryCode;
}

function mapGenderToEnum(gender: string): Gender {
    if (!gender) return Gender.Unspecified;

    switch (gender.toLowerCase()) {
        case 'male':
            return Gender.Male;
        case 'female':
            return Gender.Female;
        default:
            return Gender.Unspecified;
    }
}



/**
 * Formats Date object or string to string for API
 */
function formatDateLocal(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateForAPI(date: Date | string | undefined): string {
    if (!date) return '';

    try {
        if (date instanceof Date) {
            return formatDateLocal(date);
        }

        if (typeof date === 'string') {
            // If it's already a string, try to parse and format it
            const parsedDate = new Date(date);
            return !isNaN(parsedDate.getTime()) ? formatDateLocal(parsedDate) : date;
        }

        return '';
    } catch (error) {

        return '';
    }
}

function shouldSetDefaultContact(passenger: CombinedPassengerData, passengers: CombinedPassengerData[]): boolean {
    const firstAdultId = passengers.find(p => p.passengerType === 'ADT')?.id;
    if (!firstAdultId || passenger.id !== firstAdultId) {
        return false;
    }

    const otherAdultsHaveContacts = passengers.some(p =>
        p.passengerType === 'ADT' &&
        p.id !== firstAdultId &&
        hasContactDetails(p)
    );

    return !otherAdultsHaveContacts;
}

/**
 * Gets associated passenger ID based on passenger associations
 * For adult passengers: returns the infant passengerId if this adult is selected by an infant
 * For infant passengers: returns the adult passengerId if this infant has selected an adult
 */
function getAssociatedPassengerId(passenger: CombinedPassengerData, passengerAssociations?: PassengerAssociation[]): string | undefined {
    if (!passengerAssociations?.length) {
        return undefined;
    }

    // If this is an adult passenger (ADT), check if they are selected by an infant
    if (passenger.passengerType === 'ADT') {
        const association = passengerAssociations.find(assoc =>
            assoc.passengerId === passenger.id &&
            assoc.isSelected
        );


        // Return the infant passenger ID that selected this adult
        return association?.selectedBy;
    }

    return undefined;
}

function getAssociatedPassengerIdExternal(singlePassenger: CombinedPassengerData, passengers: CombinedPassengerData[]) {

    if (singlePassenger.passengerType === 'ADT') {
        const infantIndex = passengers.findIndex(passenger => {
            return passenger.personalDetails.associationId === singlePassenger.id;
        });

        if (infantIndex >= 0) {
            return passengers[infantIndex].id;
        }
    }

    return undefined;
}

type FrequentFlyerPatchInput = FrequentFlyerInput & {
    id?: string;
    tid?: string;
};

/**
 * Transforms frequent flyer information
 */
function transformFrequentFlyer(personalDetails: PersonalDetail, isPatch: boolean = false): Partial<FrequentFlyerPatchInput>[] | undefined {

    if (personalDetails.loyaltyProgram
        && personalDetails.loyaltyProgram.trim().length > 0
        && personalDetails.memberId
        && personalDetails.memberId.trim().length > 0) {

        return [{
            id: personalDetails.frequentFlyerId || undefined,
            tid: personalDetails.frequentFlyerTid || undefined,
            companyCode: personalDetails.loyaltyProgram,
            cardNumber: personalDetails.memberId
        }];
    }

    // Patch-only delete behavior: when user clears loyalty fields for an existing record,
    // send id so backend can remove that frequent flyer entry.
    if (
        isPatch
        && personalDetails.frequentFlyerId
        && (!personalDetails.loyaltyProgram || personalDetails.loyaltyProgram.trim().length === 0)
        && (!personalDetails.memberId || personalDetails.memberId.trim().length === 0)
    ) {
        return [{ id: personalDetails.frequentFlyerId }];
    }

    return undefined;
}

// Export the transformation function and utilities
export {
    transformPassengers,
    addPassengers,
    transformSinglePassenger,
    transformIdentityDetails,
    transformContactDetails,
    transformTravelDocuments,
    getAssociatedPassengerId,
    mapGenderToEnum,
    formatDateForAPI
};