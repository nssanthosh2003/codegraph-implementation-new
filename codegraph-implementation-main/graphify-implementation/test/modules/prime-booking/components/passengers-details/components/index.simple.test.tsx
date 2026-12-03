import React from 'react'
import { render } from '@testing-library/react'
import '@testing-library/jest-dom'

// Mock all child components
jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails', () => ({
  PersonalDetails: () => <div data-testid="personal-details">PersonalDetails</div>
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails', () => ({
  ContactDetails: () => <div data-testid="contact-details">ContactDetails</div>
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails', () => ({
  AddressDetails: () => <div data-testid="address-details">AddressDetails</div>
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments', () => ({
  TravelDocuments: () => <div data-testid="travel-documents">TravelDocuments</div>
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm', () => ({
  PassengerForm: () => <div data-testid="passenger-form">PassengerForm</div>
}))

jest.mock('../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer', () => ({
  PassengerFormComposer: () => <div data-testid="passenger-form-composer">PassengerFormComposer</div>
}))

import {
  PersonalDetails,
  ContactDetails,
  AddressDetails,
  PassengerForm,
  PassengerFormComposer
} from '../../../../../../src/modules/prime-booking/components/passengers-details/components'

import { TravelDocuments } from '../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments'

describe('Components Index', () => {
  it('exports PersonalDetails component', () => {
    const { getByTestId } = render(<PersonalDetails />)
    expect(getByTestId('personal-details')).toBeInTheDocument()
  })

  it('exports ContactDetails component', () => {
    const { getByTestId } = render(<ContactDetails />)
    expect(getByTestId('contact-details')).toBeInTheDocument()
  })

  it('exports AddressDetails component', () => {
    const { getByTestId } = render(<AddressDetails />)
    expect(getByTestId('address-details')).toBeInTheDocument()
  })

  it('exports TravelDocuments component', () => {
    const { getByTestId } = render(<TravelDocuments />)
    expect(getByTestId('travel-documents')).toBeInTheDocument()
  })

  it('exports PassengerForm component', () => {
    const { getByTestId } = render(<PassengerForm />)
    expect(getByTestId('passenger-form')).toBeInTheDocument()
  })

  it('exports PassengerFormComposer component', () => {
    const { getByTestId } = render(<PassengerFormComposer />)
    expect(getByTestId('passenger-form-composer')).toBeInTheDocument()
  })
})
