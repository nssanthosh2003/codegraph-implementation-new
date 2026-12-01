/**
 * Unit tests for featureMappingStateUtils.ts (extracted from featureMappingUtils)
 */

import { ActionItem } from 'src/shared/services/appconfig/api.models'
import {
  mapBackendToFrontend,
  mapFrontendToBackend,
  getAvailableActions,
  getCheckboxDisabledStates,
  handleStateChange,
  convertLegacyStatusToActionItem,
  convertActionItemToOriginalAction,
  convertActionItemToLegacyStatus,
  type CheckboxStates,
} from '@/modules/admin-console/utils/featureMapping/featureMappingStateUtils'

describe('mapBackendToFrontend', () => {
  it('maps Hide to all false', () => {
    expect(mapBackendToFrontend(ActionItem.Hide, 'feature')).toEqual({ show: false, disable: false, required: false })
  })

  it('maps Enable to show=true', () => {
    expect(mapBackendToFrontend(ActionItem.Enable, 'feature')).toEqual({ show: true, disable: false, required: false })
  })

  it('maps Show to show=true', () => {
    expect(mapBackendToFrontend(ActionItem.Show, 'feature')).toEqual({ show: true, disable: false, required: false })
  })

  it('maps Disable to show=true, disable=true', () => {
    expect(mapBackendToFrontend(ActionItem.Disable, 'feature')).toEqual({ show: true, disable: true, required: false })
  })

  it('maps Required to required=true for field type', () => {
    expect(mapBackendToFrontend(ActionItem.Required, 'field')).toEqual({ show: true, disable: false, required: true })
  })

  it('maps Required to required=false for non-field type', () => {
    expect(mapBackendToFrontend(ActionItem.Required, 'feature')).toEqual({ show: true, disable: false, required: false })
  })

  it('maps Optional to show=true', () => {
    expect(mapBackendToFrontend(ActionItem.Optional, 'field')).toEqual({ show: true, disable: false, required: false })
  })
})

describe('mapFrontendToBackend', () => {
  it('returns Hide when show=false for feature', () => {
    expect(mapFrontendToBackend({ show: false, disable: false, required: false }, 'feature')).toBe(ActionItem.Hide)
  })

  it('returns Disable when show=true, disable=true for feature', () => {
    expect(mapFrontendToBackend({ show: true, disable: true, required: false }, 'feature')).toBe(ActionItem.Disable)
  })

  it('returns Show when show=true, disable=false for feature', () => {
    expect(mapFrontendToBackend({ show: true, disable: false, required: false }, 'feature')).toBe(ActionItem.Show)
  })

  it('returns Hide when show=false for field', () => {
    expect(mapFrontendToBackend({ show: false, disable: false, required: false }, 'field')).toBe(ActionItem.Hide)
  })

  it('returns Required when show=true, required=true for field', () => {
    expect(mapFrontendToBackend({ show: true, disable: false, required: true }, 'field')).toBe(ActionItem.Required)
  })

  it('returns Disable when show=true, disable=true for field', () => {
    expect(mapFrontendToBackend({ show: true, disable: true, required: false }, 'field')).toBe(ActionItem.Disable)
  })

  it('returns Show when show=true, all false for field', () => {
    expect(mapFrontendToBackend({ show: true, disable: false, required: false }, 'field')).toBe(ActionItem.Show)
  })
})

describe('getAvailableActions', () => {
  it('feature type has required=false', () => {
    expect(getAvailableActions('feature').required).toBe(false)
  })

  it('component type has required=false', () => {
    expect(getAvailableActions('component').required).toBe(false)
  })

  it('subComponent type has required=false', () => {
    expect(getAvailableActions('subComponent').required).toBe(false)
  })

  it('field type has required=true', () => {
    expect(getAvailableActions('field').required).toBe(true)
  })

  it('all types have show=true and disable=true', () => {
    ['feature', 'component', 'subComponent', 'field'].forEach((type) => {
      const actions = getAvailableActions(type as any)
      expect(actions.show).toBe(true)
      expect(actions.disable).toBe(true)
    })
  })
})

describe('getCheckboxDisabledStates', () => {
  it('showDisabled is always false', () => {
    expect(getCheckboxDisabledStates({ show: false, disable: false, required: false }, 'feature').showDisabled).toBe(false)
    expect(getCheckboxDisabledStates({ show: true, disable: false, required: false }, 'field').showDisabled).toBe(false)
  })

  it('disableDisabled is true when show=false', () => {
    expect(getCheckboxDisabledStates({ show: false, disable: false, required: false }, 'feature').disableDisabled).toBe(true)
  })

  it('disableDisabled is false when show=true', () => {
    expect(getCheckboxDisabledStates({ show: true, disable: false, required: false }, 'feature').disableDisabled).toBe(false)
  })

  it('requiredDisabled is true for feature type', () => {
    expect(getCheckboxDisabledStates({ show: true, disable: false, required: false }, 'feature').requiredDisabled).toBe(true)
  })

  it('requiredDisabled is false for field type when show=true and disable=false', () => {
    expect(getCheckboxDisabledStates({ show: true, disable: false, required: false }, 'field').requiredDisabled).toBe(false)
  })

  it('requiredDisabled is true for field when show=false', () => {
    expect(getCheckboxDisabledStates({ show: false, disable: false, required: false }, 'field').requiredDisabled).toBe(true)
  })

  it('requiredDisabled is true for field when disable=true', () => {
    expect(getCheckboxDisabledStates({ show: true, disable: true, required: false }, 'field').requiredDisabled).toBe(true)
  })
})

describe('handleStateChange', () => {
  const base: CheckboxStates = { show: true, disable: false, required: false }

  it('unchecking show clears disable and required', () => {
    const result = handleStateChange({ show: true, disable: true, required: true }, 'show', false, 'field')
    expect(result).toEqual({ show: false, disable: false, required: false })
  })

  it('checking disable clears required for field', () => {
    const result = handleStateChange({ show: true, disable: false, required: true }, 'disable', true, 'field')
    expect(result.required).toBe(false)
  })

  it('checking disable does not clear required for feature', () => {
    const result = handleStateChange({ show: true, disable: false, required: false }, 'disable', true, 'feature')
    expect(result.disable).toBe(true)
  })

  it('checking required ensures show=true and disable=false for field', () => {
    const result = handleStateChange({ show: false, disable: true, required: false }, 'required', true, 'field')
    expect(result.show).toBe(true)
    expect(result.disable).toBe(false)
    expect(result.required).toBe(true)
  })

  it('regular change updates the specific field', () => {
    const result = handleStateChange(base, 'disable', true, 'feature')
    expect(result.disable).toBe(true)
    expect(result.show).toBe(true)
  })
})

describe('convertLegacyStatusToActionItem', () => {
  it('converts ENABLE to Show', () => {
    expect(convertLegacyStatusToActionItem('ENABLE')).toBe(ActionItem.Show)
  })

  it('converts DISABLE to Disable', () => {
    expect(convertLegacyStatusToActionItem('DISABLE')).toBe(ActionItem.Disable)
  })

  it('converts HIDDEN to Hide', () => {
    expect(convertLegacyStatusToActionItem('HIDDEN')).toBe(ActionItem.Hide)
  })

  it('converts READ_ONLY to Show', () => {
    expect(convertLegacyStatusToActionItem('READ_ONLY')).toBe(ActionItem.Show)
  })

  it('uses originalAction string when provided — show', () => {
    expect(convertLegacyStatusToActionItem('DISABLE', 'show')).toBe(ActionItem.Show)
  })

  it('uses originalAction string when provided — required', () => {
    expect(convertLegacyStatusToActionItem('ENABLE', 'required')).toBe(ActionItem.Required)
  })

  it('uses originalAction string when provided — optional', () => {
    expect(convertLegacyStatusToActionItem('ENABLE', 'optional')).toBe(ActionItem.Optional)
  })
})

describe('convertActionItemToOriginalAction', () => {
  it('Enable maps to show', () => expect(convertActionItemToOriginalAction(ActionItem.Enable)).toBe('show'))
  it('Show maps to show', () => expect(convertActionItemToOriginalAction(ActionItem.Show)).toBe('show'))
  it('Disable maps to disable', () => expect(convertActionItemToOriginalAction(ActionItem.Disable)).toBe('disable'))
  it('Hide maps to hide', () => expect(convertActionItemToOriginalAction(ActionItem.Hide)).toBe('hide'))
  it('Required maps to required', () => expect(convertActionItemToOriginalAction(ActionItem.Required)).toBe('required'))
  it('Optional maps to optional', () => expect(convertActionItemToOriginalAction(ActionItem.Optional)).toBe('optional'))
})

describe('convertActionItemToLegacyStatus', () => {
  it('Enable maps to ENABLE', () => expect(convertActionItemToLegacyStatus(ActionItem.Enable)).toBe('ENABLE'))
  it('Show maps to ENABLE', () => expect(convertActionItemToLegacyStatus(ActionItem.Show)).toBe('ENABLE'))
  it('Disable maps to DISABLE', () => expect(convertActionItemToLegacyStatus(ActionItem.Disable)).toBe('DISABLE'))
  it('Required maps to ENABLE', () => expect(convertActionItemToLegacyStatus(ActionItem.Required)).toBe('ENABLE'))
  it('Optional maps to ENABLE', () => expect(convertActionItemToLegacyStatus(ActionItem.Optional)).toBe('ENABLE'))
  it('Hide maps to HIDDEN', () => expect(convertActionItemToLegacyStatus(ActionItem.Hide)).toBe('HIDDEN'))
})
