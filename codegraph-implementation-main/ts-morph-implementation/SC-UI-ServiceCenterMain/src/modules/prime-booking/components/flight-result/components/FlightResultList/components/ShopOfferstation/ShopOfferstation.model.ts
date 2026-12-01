export interface ShopOfferstationProps {
  departureAirport: string
  departureDate: string
  departureTime: string
  variant?: 'from' | 'to'
  count?: number | string
  rowIndex?: number
  'data-testid'?: string
}