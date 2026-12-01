import {PassengerErrorType,UIKeyToFieldMapTravelDocuments} from '../models'

function getIssuanceDatePickerError(dateField: Date | undefined, errorData: PassengerErrorType): string | undefined {
    if (errorData === PassengerErrorType.INITIAL) {
        return undefined;
    }
    
    if (!dateField) {
        return 'Issuance date is required';
    }

    return "";
}

function getExpiryDatePickerError(dateField: Date | undefined, errorData: PassengerErrorType): string | undefined {
    if (errorData === PassengerErrorType.INITIAL) {
        return undefined;
    }
    
    if (!dateField) {
        return 'Expiry date is required';
    }

    return "";
}

function getTravelDocumentUIKeyToFieldMaps (): UIKeyToFieldMapTravelDocuments[] {
    return [
        {
            UIKey: "travelDocumentTitle",
            field: "title"
        },
        {
            UIKey:"travelDocumentGender",
            field: "gender"
        },
        {
            UIKey: "travelDocumentType",
            field: "DocumentType"
        }
    ];
}

export {
    getIssuanceDatePickerError,
    getExpiryDatePickerError,
    getTravelDocumentUIKeyToFieldMaps
}