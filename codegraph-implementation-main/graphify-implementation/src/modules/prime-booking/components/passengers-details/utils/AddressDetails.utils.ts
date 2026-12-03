import { UIKeyToFieldMapAddressDetails } from "../models";

function getAddressUIKeyToFieldMaps (): UIKeyToFieldMapAddressDetails[] {
    return [
        {
            UIKey: "addressCategory",
            field: "addressPurpose"
        }
    ];
}

export {
    getAddressUIKeyToFieldMaps
}