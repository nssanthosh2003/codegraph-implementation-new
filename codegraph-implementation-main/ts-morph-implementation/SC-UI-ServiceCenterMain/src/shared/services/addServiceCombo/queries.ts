import { gql } from "@apollo/client";

export const ADD_SERVICE_COMBO = gql`
    mutation Mutation($input: AddServiceComboInput!) {
        addServiceCombo(input: $input) {
            data {
                ProductCombinations {
                    id
                    tid
                    travelerId
                    flightIds
                    quotaStatus
                    products {
                        quotaStatus
                        quota
                        productType
                        id
                        flightId
                        descriptions {
                            type
                            content
                        }
                        bundleSku {
                            unitType
                            unitRanking
                            unitCapping
                            typeLevel
                            serviceRanking
                            serviceCategory
                            serviceCapping
                            name
                            level
                            code
                        }
                    }
                    Prices {
                        unitPrices {
                            prices {
                                totalTaxes
                                total
                                currencyCode
                                base
                                discount {
                                    originalTotal
                                    discountCode
                                }
                            }
                            travelerIds
                            flightIds
                        }
                        totalPrices {
                            base
                            total
                            totalTaxes
                            totalSurcharges
                            currencyCode
                            discount {
                            originalTotal
                            discountCode
                            }
                        }
                    }
                }
            }
        }
    }
`