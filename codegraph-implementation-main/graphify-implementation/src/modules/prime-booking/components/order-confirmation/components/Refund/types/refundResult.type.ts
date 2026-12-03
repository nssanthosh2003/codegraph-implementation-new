export interface RefundResultDocument {
  id: string
  type: string
  amountPaid: number
  currencyCode: string
  status: string
}

export interface RefundResultPassenger {
  id: string
  firstName: string
  lastName: string
  passengerType: string
  documents: RefundResultDocument[]
}

export interface RefundResponseData {
  travelers?: Array<{
    travelerId: string
    travelDocuments: Array<{
      travelDocumentId: string
      documentType: string
      status: string
      paidAmount: {
        total?: {
          value: number
          currencyCode?: string
        } | null
      }
    }>
  }> | null
}