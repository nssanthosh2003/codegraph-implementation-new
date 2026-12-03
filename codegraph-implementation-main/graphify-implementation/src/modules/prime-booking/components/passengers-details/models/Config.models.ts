enum FormType {
    PERSONAL = "personal",
    ADDRESS = "address",
    CONTACT = "contact",
    TRAVEL_DOCUMENT = "travelDocument"
}

interface AllowedValue {
    name: string,
    value: string
}

interface Limit {
    max: number,
    min: number
}

interface FieldConfig {
    ui_id: string,
    fieldName: string,
    label: string,
    placeholder: string,
    validation: Array<(param: string) => [boolean, string?]>,
    allowedValues?: Array<AllowedValue>
    isRequiredByType?: boolean
    range: Limit
    formType: FormType
    required?: boolean
}

interface FieldConfigWrapper {
    typeCode: string,
    typeName: string,
    fieldConfigs: FieldConfig[]
}

interface RegexConfig {
    pattern: string,
    errorMessage: string
}

// try to mock the graphql types here for the temproary implementaion
interface FieldDetailConfig {
    regex: Array<RegexConfig>
    dropdown?: Array<AllowedValue>
}

interface FieldDetail {
    ranking: number
    fieldName: string
    ui_id: string
    formType: string
    config: FieldDetailConfig
}

interface Field {
    field: FieldDetail
}

interface TypeConfig {
    code: string,
    name: string,
    count: number,
    age_lower_bound: number
    age_upper_bound: number
    is_seated: boolean,
    can_travel_alone: boolean,
    is_loyalty_required: boolean,
    fields: Array<Field>
}

export {
    FormType
}

export type {
    FieldConfig,
    TypeConfig,
    FieldConfigWrapper,
    AllowedValue
}