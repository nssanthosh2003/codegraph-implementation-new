import { FieldConfig, FieldConfigWrapper, TypeConfig } from "../../models/Config.models";

type FrequentFlyerProgramEntry = { companycode?: string | null; name?: string | null };

interface AbstractPassengerConfig<T, U, V extends FrequentFlyerProgramEntry = FrequentFlyerProgramEntry> {
    getFieldConfig: (passengerTypeCode: string) => FieldConfigWrapper;
    setFieldConfig: (fieldConfig: Array<T>, countryData?: Array<U>, frequentFlyerPrograms?: Array<V>) => void;
}

export type {
    AbstractPassengerConfig
}