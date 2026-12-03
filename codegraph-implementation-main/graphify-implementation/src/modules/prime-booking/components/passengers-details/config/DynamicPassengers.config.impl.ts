import { Country, FrequentFlyerPrograms, PassengerTypeConfig } from "@/shared/services/searchPanel";
import { AbstractPassengerConfig } from "./abstract/AbstractPassenger.config";
import { FieldConfig, FieldConfigWrapper, FormType } from "../models";
import keyTrans from "../../../../../ui-key-translation.json";

class DynamicPassengerConfig implements AbstractPassengerConfig<PassengerTypeConfig, Country, FrequentFlyerPrograms> {

    private fieldConfig: Record<string, FieldConfigWrapper>;

    constructor() {
        this.fieldConfig = {};
    }

    getFieldConfig = (passengerTypeCode: string): FieldConfigWrapper => {
        return this.fieldConfig[passengerTypeCode];
    }

    setFieldConfig = (
        fieldConfig: Array<PassengerTypeConfig>,
        countryData?: Array<Country>,
        frequentFlyerPrograms?: Array<FrequentFlyerPrograms>
    ): void => {
        const countryOptions = countryData
            ?.filter(c => c.extension != null && c.countryname != null && c.countrycode != null)
            .map(c => ({
                value: c.extension as string,
                name: `${c.countryname} (${c.extension})`,
                countryCode: c.countrycode as string
            }))
            .filter((o, i, self) => i === self.findIndex(x => x.countryCode === o.countryCode))
            .sort((a, b) => parseInt(a.value.replace(/^\+/, ''), 10) - parseInt(b.value.replace(/^\+/, ''), 10));

        const countryNameOptions = countryData
            ?.filter(c => c.countrycode != null && c.countryname != null)
            .map(c => ({ value: c.countrycode as string, name: c.countryname as string }))
            .filter((o, i, self) => i === self.findIndex(x => x.value === o.value))
            .sort((a, b) => a.name.localeCompare(b.name));

        const loyaltyProgramOptions = frequentFlyerPrograms
            ?.filter(p => p.companycode != null && p.name != null)
            .map(p => ({ value: p.companycode as string, name: p.name as string }))
            .sort((a, b) => a.name.localeCompare(b.name));

        const contactCountryKey = keyTrans.fields["contactCountryExtensionCode"].replace(/-/g, '_');
        const addressCountryKey = keyTrans.fields["addressCountry"].replace(/-/g, '_');
        const travelDocNationalityKey = keyTrans.fields["travelDocumentNationality"].replace(/-/g, '_');
        const travelDocIssuanceCountryKey = keyTrans.fields["travelDocumentIssuanceCountry"].replace(/-/g, '_');
        const loyaltyProgramKey = keyTrans.fields["passengerLoyaltyProgramCodePassengerForm"].replace(/-/g, '_');

        this.fieldConfig = fieldConfig.reduce((acc, passengerType) => {
            const convertedFields: Array<FieldConfig> = passengerType.fieldGroup.flatMap(group => {
                const formType = this.deriveFormType(group.groupName);

                return group.configuredFields
                    .slice()
                    .sort((a, b) => a.ranking - b.ranking)
                    .map(field => {
                        const config = (field.config ?? {}) as {
                            regex?: Array<{ pattern: string; errorMessage: string }>;
                            dropdown?: Array<{ name: string; value: string }>;
                        };

                        let allowedValues: Array<{ name: string; value: string }> | undefined =
                            config.dropdown?.map(d => ({
                                name: d.name,
                                value: d.value ?? (d as unknown as Record<string, string>)['code'] ?? d.name
                            }));

                        if (field.path.endsWith(contactCountryKey)) {
                            allowedValues = countryOptions ?? [];
                        } else if (
                            field.path.endsWith(addressCountryKey) ||
                            field.path.endsWith(travelDocNationalityKey) ||
                            field.path.endsWith(travelDocIssuanceCountryKey)
                        ) {
                            allowedValues = countryNameOptions ?? [];
                        } else if (field.path.endsWith(loyaltyProgramKey) && loyaltyProgramOptions?.length) {
                            allowedValues = loyaltyProgramOptions;
                        }

                        return {
                            ui_id: field.path,
                            formType,
                            fieldName: field.fieldName ?? "",
                            label: field.fieldAlias ?? field.fieldName ?? "",
                            placeholder: `Enter ${(field.fieldName ?? "").toLowerCase()}`,
                            validation: config.regex?.map(r =>
                                this.createRegexValidator(r.pattern, r.errorMessage)
                            ) ?? [],
                            allowedValues,
                            range: field.range
                                ? { max: field.range.max, min: field.range.min }
                                : { max: 0, min: 0 },
                            required: field.required
                        } as FieldConfig;
                    });
            });

            return {
                ...acc,
                [passengerType.passengerTypeCode]: {
                    typeCode: passengerType.passengerTypeCode,
                    typeName: passengerType.passengerTypeName ?? passengerType.passengerTypeCode,
                    fieldConfigs: convertedFields
                }
            };
        }, {} as Record<string, FieldConfigWrapper>);

    }

    private deriveFormType(groupName: string): FormType {
        if (groupName.endsWith('contact_details_form')) return FormType.CONTACT;
        if (groupName.endsWith('travel_document_details_form')) return FormType.TRAVEL_DOCUMENT;
        if (groupName.endsWith('address_details_form')) return FormType.ADDRESS;
        return FormType.PERSONAL;
    }

    private createRegexValidator(regexPattern: string, errorMessage: string): (param: string) => [boolean, string?] {
        return (value: string): [boolean, string?] => {
            try {
                const regex = new RegExp(regexPattern);
                return regex.test(value) ? [true] : [false, errorMessage];
            } catch {
                return [true];
            }
        };
    }
}

export const dynamicPassengerConfig = new DynamicPassengerConfig();