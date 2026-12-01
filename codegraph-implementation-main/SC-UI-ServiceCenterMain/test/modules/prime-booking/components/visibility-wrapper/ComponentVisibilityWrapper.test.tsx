import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'

// Ensure we load the real component (setup.ts mocks it globally)
jest.unmock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper')

// Mock the css module (absolute path string to avoid hoisting errors)
jest.mock(
  'c:\\Users\\2532539\\Desktop\\azure-ui\\SC-UI-ServiceCenterMain\\src\\modules\\prime-booking\\components\\visibility-wrapper\\ComponentVisibilityWrapper.css.ts',
  () => ({
    visibilityWrapper: jest.fn(() => 'visibilityWrapper'),
    disabledComponent: 'disabledComponent',
    disabledField: 'disabledField'
  })
)

// We'll control middleware behavior via mocks
const fieldMiddlewareMock = {
  isVisible: jest.fn(),
  isEnabled: jest.fn()
}

const componentMiddlewareMock = {
  isVisible: jest.fn(),
  isEnabled: jest.fn()
}

jest.mock('@/shared/services/middleware/feature-mapping/field.middleware', () => ({ fieldMiddleWare: fieldMiddlewareMock }))
jest.mock('@/shared/services/middleware/feature-mapping/component.middleware', () => ({ componentMiddleWare: componentMiddlewareMock }))

import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import { useGlobalStore } from '@/common/store/globalStore'
import * as indexExports from '@/modules/prime-booking/components/visibility-wrapper'

describe('ComponentVisibilityWrapper', () => {
  beforeEach(() => {
    if (typeof jest.clearAllMocks === 'function') {
      jest.clearAllMocks()
    } else if (typeof jest.resetAllMocks === 'function') {
      jest.resetAllMocks()
    }
    // Default store: no feature mapping loaded
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') {
        return selector({ featureMapping: null, isFeatureMappingLoaded: false })
      }
      return { featureMapping: null, isFeatureMappingLoaded: false }
    })
  })

  it('renders children when feature mapping not loaded and defaults are true', () => {
    render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c">
        <div data-testid="child">ok</div>
      </ComponentVisibilityWrapper>
    )

    expect(screen.getByTestId('child')).toBeInTheDocument()
  })

  it('returns null when middleware says not visible', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    fieldMiddlewareMock.isVisible.mockReturnValue(false)

    const { container } = render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c" fieldUI_ID="fld">
        <div data-testid="child">ok</div>
      </ComponentVisibilityWrapper>
    )

    expect(container.firstChild).toBeNull()
  })

  it('renders disabled wrapper and prevents clicks when isEnabled is false (field)', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    fieldMiddlewareMock.isVisible.mockReturnValue(true)
    fieldMiddlewareMock.isEnabled.mockReturnValue(false)

    const onClick = jest.fn()

    render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c" fieldUI_ID="fld">
        <button data-testid="btn" onClick={onClick}>click</button>
      </ComponentVisibilityWrapper>
    )

    const btn = screen.getByTestId('btn')
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
    const wrapper = btn.closest('div')
    expect(wrapper).toHaveAttribute('aria-disabled', 'true')
  })

  it('renders enabled wrapper and allows clicks (component type)', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    componentMiddlewareMock.isVisible.mockReturnValue(true)
    componentMiddlewareMock.isEnabled.mockReturnValue(true)

    const onClick = jest.fn()
    render(
      <ComponentVisibilityWrapper type="component" featureUI_ID="f" componentUI_ID="c">
        <button data-testid="btn2" onClick={onClick}>click</button>
      </ComponentVisibilityWrapper>
    )

    const btn = screen.getByTestId('btn2')
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('falls back to defaults when IDs are missing', () => {
    // feature mapping loaded but IDs missing -> should respect defaults
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    // middleware should not be called when IDs missing
    render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c" defaultVisible={false}>
        <div data-testid="child2">no</div>
      </ComponentVisibilityWrapper>
    )

    expect(screen.queryByTestId('child2')).toBeNull()
  })

  it('when feature mapping not loaded and defaultVisible is false returns null', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: null, isFeatureMappingLoaded: false })
      return { featureMapping: null, isFeatureMappingLoaded: false }
    })

    const { container } = render(
      <ComponentVisibilityWrapper type="component" featureUI_ID="f" componentUI_ID="c" defaultVisible={false}>
        <div data-testid="child3">nope</div>
      </ComponentVisibilityWrapper>
    )

    expect(container.firstChild).toBeNull()
  })

  it('when feature mapping not loaded and defaultEnable is false renders disabled (component)', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: null, isFeatureMappingLoaded: false })
      return { featureMapping: null, isFeatureMappingLoaded: false }
    })

    const onClick = jest.fn()

    render(
      <ComponentVisibilityWrapper type="component" featureUI_ID="f" componentUI_ID="c" defaultEnable={false}>
        <button data-testid="btn3" onClick={onClick}>click</button>
      </ComponentVisibilityWrapper>
    )

    const btn = screen.getByTestId('btn3')
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
    const wrapper = btn.closest('div')
    expect(wrapper).toHaveAttribute('aria-disabled', 'true')
    expect(wrapper).toHaveClass('disabledComponent')
  })

  it('unknown type falls back to defaults when mapping loaded', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    const { container } = render(
      <ComponentVisibilityWrapper type={undefined as any} featureUI_ID="f" componentUI_ID="c" defaultVisible={false}>
        <div data-testid="child4">no</div>
      </ComponentVisibilityWrapper>
    )

    expect(container.firstChild).toBeNull()
  })

  it('field type missing fieldUI_ID with defaultEnable false renders disabledField', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c" defaultEnable={false}>
        <div data-testid="child5">no</div>
      </ComponentVisibilityWrapper>
    )

    const wrapper = screen.getByTestId('child5').parentElement
    expect(wrapper).toHaveAttribute('aria-disabled', 'true')
    expect(wrapper).toHaveClass('disabledField')
  })

  it('component type missing componentUI_ID with defaultEnable false renders disabledComponent', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    render(
      <ComponentVisibilityWrapper type="component" featureUI_ID="f" defaultEnable={false}>
        <div data-testid="child6">no</div>
      </ComponentVisibilityWrapper>
    )

    const wrapper = screen.getByTestId('child6').parentElement
    expect(wrapper).toHaveAttribute('aria-disabled', 'true')
    expect(wrapper).toHaveClass('disabledComponent')
  })

  it('calls styles.visibilityWrapper with disabled:false when enabled (field)', () => {
    (useGlobalStore as jest.Mock).mockImplementation((selector: any) => {
      if (typeof selector === 'function') return selector({ featureMapping: {}, isFeatureMappingLoaded: true })
      return { featureMapping: {}, isFeatureMappingLoaded: true }
    })

    fieldMiddlewareMock.isVisible.mockReturnValue(true)
    fieldMiddlewareMock.isEnabled.mockReturnValue(true)

    const { container } = render(
      <ComponentVisibilityWrapper type="field" featureUI_ID="f" componentUI_ID="c" fieldUI_ID="fld">
        <div data-testid="child7">ok</div>
      </ComponentVisibilityWrapper>
    )

    // visibilityWrapper is mocked to be a jest.fn
    const styles = require('c:\\Users\\2532539\\Desktop\\azure-ui\\SC-UI-ServiceCenterMain\\src\\modules\\prime-booking\\components\\visibility-wrapper\\ComponentVisibilityWrapper.css.ts')
    expect(styles.visibilityWrapper).toHaveBeenCalledWith({ disabled: false })
    expect(screen.getByTestId('child7')).toBeInTheDocument()
  })

  it('index.ts exports the component', () => {
    expect(indexExports.ComponentVisibilityWrapper).toBe(ComponentVisibilityWrapper)
    expect(indexExports.default).toBe(ComponentVisibilityWrapper)
  })
})
