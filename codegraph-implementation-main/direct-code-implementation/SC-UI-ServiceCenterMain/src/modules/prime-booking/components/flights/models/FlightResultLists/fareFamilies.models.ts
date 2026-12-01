export interface FareFamilyBenefit {
  flag: string
  value: string
}

// Groups like "Ancillaries", "Baggage" each containing named benefit items
export type FareFamilyBenefitGroup = Record<string, FareFamilyBenefit>

// benefits is grouped: { Ancillaries: { loungeAccess: {...}, ... }, Baggage: { carryOnBaggage: {...}, ... } }
export type FareFamilyBenefits = Record<string, FareFamilyBenefitGroup>

/**
 * Complete fare family data for a single SKU
 * Mapped from: data[0].attributes.FareFamilies[SKUCode]
 */
export interface FareFamilyData {
  SKUCode?: string
  FareFamilyName: string  // e.g. "Economy Light"
  AirlineCode: string     // e.g. "AY"
  termsAndConditions: Record<string, FareFamilyBenefit>  // flat: { refundOfUnusedTicket: {...}, ... }
  benefits: FareFamilyBenefits  // grouped: { Ancillaries: {...}, Baggage: {...} }
}

/**
 * Array of all fare families
 * This is what gets stored in globalStore.fareFamiliesData
 */
export type FareFamiliesResponse = FareFamilyData[]