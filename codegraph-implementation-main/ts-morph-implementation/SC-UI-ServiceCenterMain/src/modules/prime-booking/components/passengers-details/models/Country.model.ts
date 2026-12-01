export type CountryMutated = {
    code?: string;
    name?: string;
    extension?: string;
    phnolength?: string;
}

export type CountryCodeSearchableDropdownOption = {
    value: string;
    label: string;
    countryCode?: string;
    phnolength?: string;
}

export type CountrySearchableDropdownOption = {
    value: string;
    label: string;
}