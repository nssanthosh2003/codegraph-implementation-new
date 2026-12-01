import React from 'react'
import { render, screen } from '@testing-library/react'
import Page from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/page'

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/Components/ServiceSummary',
  () => () => <div data-testid="service-summary-mock" />
)

describe('ServiceSummary Page', () => {
  it('renders the ServiceSummary component', () => {
    render(<Page />)
    expect(screen.getByTestId('service-summary-mock')).toBeInTheDocument()
  })
})
