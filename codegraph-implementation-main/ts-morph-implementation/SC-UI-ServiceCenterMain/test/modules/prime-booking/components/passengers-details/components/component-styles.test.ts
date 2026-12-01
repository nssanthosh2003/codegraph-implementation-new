import * as addressStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/AddressDetails/AddressDetails.css.ts'
import * as contactStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/ContactDetails/ContactDetails.css.ts'
import * as passengerFormStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerForm/PassengerForm.css.ts'
import * as composerStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/PassengerFormComposer.css.ts'
import * as navigationTabStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/NavigationTab.css.ts'
import * as continueButtonStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PassengerFormComposer/ContinueButtonStyles.css.ts'
import * as personalStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/PersonalDetails/PersonalDetails.css.ts'
import * as travelDocumentStyles from '../../../../../../../src/modules/prime-booking/components/passengers-details/components/TravelDocuments/TravelDocument.css.ts'

describe('passengers-details component style modules', () => {
  it('exports address styles', () => {
    expect(Object.keys(addressStyles).length).toBeGreaterThan(0)
  })

  it('exports contact styles', () => {
    expect(Object.keys(contactStyles).length).toBeGreaterThan(0)
  })

  it('exports passenger form styles', () => {
    expect(Object.keys(passengerFormStyles).length).toBeGreaterThan(0)
  })

  it('exports composer styles', () => {
    expect(Object.keys(composerStyles).length).toBeGreaterThan(0)
  })

  it('exports navigation tab styles', () => {
    expect(Object.keys(navigationTabStyles).length).toBeGreaterThan(0)
  })

  it('exports continue button styles', () => {
    expect(Object.keys(continueButtonStyles).length).toBeGreaterThan(0)
  })

  it('exports personal details styles', () => {
    expect(Object.keys(personalStyles).length).toBeGreaterThan(0)
  })

  it('exports travel document styles', () => {
    expect(Object.keys(travelDocumentStyles).length).toBeGreaterThan(0)
  })
})
