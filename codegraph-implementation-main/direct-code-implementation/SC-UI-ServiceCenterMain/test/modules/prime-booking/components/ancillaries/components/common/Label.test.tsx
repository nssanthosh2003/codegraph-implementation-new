import { render, screen } from '@testing-library/react'
import Label from '@/modules/prime-booking/components/ancillaries/components/common/Label'

describe('Label', () => {
  it('renders the provided label text', () => {
    render(<Label label="Passenger 1" />)

    expect(screen.getByText('Passenger 1')).toBeInTheDocument()
  })
})