import { FieldConfig, FieldConfigWrapper, TypeConfig } from "../models/Config.models";
import { AbstractPassengerConfig } from "./abstract/AbstractPassenger.config";
import { Country, FrequentFlyerPrograms } from "@/shared/services/searchPanel";
import keyTrans from "../../../../../ui-key-translation.json";

class DemoPassengerConfig implements AbstractPassengerConfig<TypeConfig, Country, FrequentFlyerPrograms> {

    private fieldConfig: Record<string, FieldConfigWrapper>;


    constructor() {
        this.fieldConfig = {};
    }

    getFieldConfig = (passengerTypeCode: string): FieldConfigWrapper => {
        return this.fieldConfig[passengerTypeCode];
    }

   

    setFieldConfig = (fieldConfig: Array<TypeConfig>, countryData?: Array<Country>, frequentFlyerPrograms?: Array<FrequentFlyerPrograms>): void => {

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
            }));

        this.fieldConfig = fieldConfig.reduce((prev, curr) => {
            // Convert TypeConfig fields to FieldConfig format
            const convertedFields: Array<FieldConfig> = curr.fields.map(({ field }) => {

                let allowedValues = field.config.dropdown || undefined;

               
                // Special handling for country extension field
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

                return {
                    ui_id: field.ui_id,
                    formType: field.formType,
                    fieldName: field.fieldName,
                    label: field.fieldName,
                    placeholder: `Enter ${field.fieldName.toLowerCase()}`,
                    validation: field.config.regex.map(regexConfig =>
                        this.createRegexValidator(regexConfig.pattern, regexConfig.errorMessage)
                    ),
                    allowedValues: allowedValues,
                    isRequiredByType: (
                        field.ui_id === keyTrans.fields["passengerLoyaltyProgramCodePassengerForm"] ||
                        field.ui_id === keyTrans.fields["passengerMemberIdPassengerForm"]
                    )
                        ? Boolean(curr.is_loyalty_required)
                        : undefined,
                    range: {
                        max: curr.age_upper_bound,
                        min: curr.age_lower_bound
                    }
                } as FieldConfig;
            }).sort((a, b) => {
                // Sort by ranking if available (assuming ranking exists in original field)
                const fieldA = curr.fields.find(f => f.field.fieldName === a.fieldName);
                const fieldB = curr.fields.find(f => f.field.fieldName === b.fieldName);
                return (fieldA?.field.ranking || 0) - (fieldB?.field.ranking || 0);
            });

            const converted = {
                ...prev,
                [curr.code]: {
                    typeCode: curr.code,
                    typeName: curr.name,
                    fieldConfigs: convertedFields
                }
            };

            return converted;
        }, {});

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

const passengerConfig: AbstractPassengerConfig<TypeConfig, Country> = new DemoPassengerConfig();

export {
    passengerConfig
}