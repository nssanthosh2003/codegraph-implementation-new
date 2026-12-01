import { PassengerTypes, Country, FrequentFlyerPrograms } from "@/shared/services/searchPanel";
import { FieldConfig, FieldConfigWrapper, FormType } from "../models/Config.models";
import { AbstractPassengerConfig } from "./abstract/AbstractPassenger.config";
import keyTrans from "../../../../../ui-key-translation.json"

class PassengerConfig implements AbstractPassengerConfig<PassengerTypes, Country, FrequentFlyerPrograms> {

    private fieldConfig: Record<string, FieldConfigWrapper>;

    constructor() {
        this.fieldConfig = {};
    }

    getFieldConfig = (passengerTypeCode: string): FieldConfigWrapper => {
        return this.fieldConfig[passengerTypeCode];
    }

    setFieldConfig = (passengerTypes: Array<PassengerTypes>, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>): void => {
        // Transform country data into allowedValues format for country-related fields
        const countryOptions = countryData
            ?.filter(country => country.extension != null && country.countryname != null && country.countrycode != null)
            .map(country => ({
                value: country.extension as string,
                name: `${country.countryname} (${country.extension})`,
                countryCode: country.countrycode as string
            }))
            // Deduplicate by country code, not extension (multiple countries can share same extension )
            .filter((option, index, self) =>
                index === self.findIndex(o => o.countryCode === option.countryCode)
            )
            .sort((a, b) => {
                // Sort alphabetically by country name
                const nameA = a.name.split(' (')[0].trim();
                const nameB = b.name.split(' (')[0].trim();
                return nameA.localeCompare(nameB);
            });
            

        const countryNameOptions = countryData
            ?.filter(country => country.countrycode != null && country.countryname != null)
            .map(country => ({
                value: country.countrycode as string,
                name: country.countryname as string
            }))
            .filter((option, index, self) =>
                index === self.findIndex(o => o.value === option.value)
            )
            .sort((a, b) => a.name.localeCompare(b.name));

        const loyaltyProgramOptions = frequentFlyerPrograms
            ?.filter(p => p.companycode != null && p.name != null)
            .map(p => ({
                value: p.companycode as string,
                name: p.name as string
            }))
            .sort((a, b) => {
                if (a.value?.trim() === 'AY' || a.name?.toLowerCase().startsWith('finnair')) return -1;
                if (b.value?.trim() === 'AY' || b.name?.toLowerCase().startsWith('finnair')) return 1;
                return a.name.localeCompare(b.name);
            });

        this.fieldConfig = passengerTypes.reduce((prev, curr) => {
            // Convert PassengerTypes fields to FieldConfig format
            const convertedFields: Array<FieldConfig> = [];

            // Process each field in the passenger type if fields exist
            if (curr.fields && Array.isArray(curr.fields)) {
                curr.fields.forEach(fieldWrapper => {
                    const field = fieldWrapper?.field;
                    
                    if (field) {
                        let allowedValues = field.field_config?.config?.dropdown || undefined;
                        
                        // Special handling for country-related fields
                        if (field.ui_id === keyTrans.fields["contactCountryExtensionCode"]) {
                            allowedValues = countryOptions || [];
                        }

                        // Special handling for country name fields
                        if (
                            field.ui_id === keyTrans.fields["addressCountry"] ||
                            field.ui_id === keyTrans.fields["travelDocumentNationality"] ||
                            field.ui_id === keyTrans.fields["travelDocumentIssuanceCountry"]
                        ) {
                            allowedValues = countryNameOptions || [];
                        }

                        // Special handling for loyalty program field
                        if (field.ui_id === keyTrans.fields["passengerLoyaltyProgramCodePassengerForm"]) {
                            allowedValues = loyaltyProgramOptions || [];
                        }

                        const fieldConfig: FieldConfig = {
                            ui_id: field.ui_id || "",
                            formType: field.formtype as FormType || FormType.PERSONAL,
                            fieldName: fieldWrapper.field_name || "",
                            label: fieldWrapper.field_name || field.ui_id || "", // Using fieldName as label
                            placeholder: `Enter ${(fieldWrapper.field_name || '').toLowerCase()}`,
                            validation: field.field_config?.config?.regex ? 
                                field.field_config?.config.regex.map((regexConfig: any) =>
                                    this.createRegexValidator(regexConfig.pattern, regexConfig.errorMessage)
                                ) : [],
                            allowedValues: allowedValues,
                            isRequiredByType: (
                                field.ui_id === keyTrans.fields["passengerLoyaltyProgramCodePassengerForm"] ||
                                field.ui_id === keyTrans.fields["passengerMemberIdPassengerForm"]
                            )
                                ? Boolean(curr.is_loyalty_required)
                                : undefined,
                            range: {
                                max: curr.age_upper_bound || 100,
                                min: curr.age_lower_bound || 0
                            }
                        };

                        convertedFields.push(fieldConfig);
                    }
                });

                // Sort by ranking if available
                convertedFields.sort((a, b) => {
                    const fieldA = curr.fields?.find((f) => f?.field_name === a.fieldName);
                    const fieldB = curr.fields?.find((f) => f?.field_name === b.fieldName);
                    return (fieldA?.field?.ranking || 0) - (fieldB?.field?.ranking || 0);
                });
            }

            return {
                ...prev,
                [curr.code as string]: {
                    typeCode: curr.code as string,
                    typeName: curr.name as string,
                    fieldConfigs: convertedFields
                }
            };
        }, {} as Record<string, FieldConfigWrapper>);

    }

    /**
     * Create regex validation function from regex pattern and error message
     */
    private createRegexValidator(regexPattern: string, errorMessage: string): (param: string) => [boolean, string?] {
        return (value: string): [boolean, string?] => {
            try {
                const regex = new RegExp(regexPattern);
                const isValid = regex.test(value);
                return isValid ? [true] : [false, errorMessage];
            } catch (error) {
                return [true]; // Allow value if regex is invalid
            }
        };
    }
}

const passengerConfig: AbstractPassengerConfig<PassengerTypes, Country> = new PassengerConfig();

export {
    passengerConfig
}