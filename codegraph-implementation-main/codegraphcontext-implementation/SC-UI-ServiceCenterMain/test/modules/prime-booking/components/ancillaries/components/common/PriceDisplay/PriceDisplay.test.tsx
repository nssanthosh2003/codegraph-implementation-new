import { render, screen } from '@testing-library/react'
import PriceDisplay from '@/modules/prime-booking/components/ancillaries/components/common/PriceDisplay/PriceDisplay'
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store'

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: jest.fn(),
}))

const mockUseAncillaryStore = useAncillaryStore as jest.MockedFunction<typeof useAncillaryStore>

describe('PriceDisplay', () => {
  beforeEach(() => {
    mockUseAncillaryStore.mockReturnValue({
      serviceCatalogue: {
        currencyDetails: { code: 'USD' },
      },
    } as any)
  })

  it('renders the total amount when no discount is present', () => {
    render(<PriceDisplay totalAmount={25} /> as any)

    expect(screen.getByText('USD 25.00')).toBeInTheDocument()
  })

  it('renders total and original amounts when discount data is present', () => {
    render(
      <PriceDisplay
        totalAmount={20}
        discount={{ originalTotal: 30 }}
      /> as any,
    )

    expect(screen.getByText('USD 20.00')).toBeInTheDocument()
    expect(screen.getByText('USD 30.00')).toBeInTheDocument()
  })

  it('falls back to 0.00 when originalTotal is missing', () => {
    render(
      <PriceDisplay
        totalAmount={20}
        discount={{}}
      /> as any,
    )

    expect(screen.getByText('USD 0.00')).toBeInTheDocument()
  })
})