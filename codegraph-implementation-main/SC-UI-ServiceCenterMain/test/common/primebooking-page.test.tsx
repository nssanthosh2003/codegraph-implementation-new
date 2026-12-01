import React from "react"
import { render, screen, act } from "@testing-library/react"

// --- Mock all child components ---
jest.mock("@/common/components/Header/Header", () => () => <div data-testid="header" />)
jest.mock("@/common/components/NotificationBanner/NotificationBanner", () => () => <div data-testid="notification-banner" />)
jest.mock("@/common/components/Space/Space", () => () => <div data-testid="space" />)
jest.mock("@/common/components/Sidebar/Sidebar", () => () => <div data-testid="sidebar" />)
jest.mock("@/common/components/right-panel", () => () => <div data-testid="right-panel" />)
jest.mock("@/modules/prime-booking", () => ({ PrimeBooking: () => <div data-testid="prime-booking" /> }))
jest.mock("@/common/lib/ProtectedRoute", () => ({ __esModule: true, default: ({ children }: { children: React.ReactNode }) => <>{children}</> }))

// --- Mock stores ---
const mockSetBookingStep = jest.fn()
jest.mock("@/store", () => ({ useStore: () => ({ setBookingStep: mockSetBookingStep }) }))

const mockLoadFeatureMapping = jest.fn().mockResolvedValue(undefined)
const mockGetState = jest.fn(() => ({ loadFeatureMapping: mockLoadFeatureMapping }))

jest.mock("@/common/store/globalStore", () => ({
  useGlobalStore: Object.assign(
    jest.fn((selector: (s: any) => any) => selector({ featureMapping: null, isFeatureMappingLoaded: false })),
    { getState: mockGetState }
  ),
}))

jest.mock("@/common/hooks/useFeatureMapping", () => ({ useFeatureMapping: jest.fn() }))
jest.mock("@/shared/services/token", () => ({ TokenService: { initializeToken: jest.fn().mockResolvedValue(undefined) } }))

import HomePage from "@/app/[locale]/(primebooking)/page"

describe("HomePage", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    delete process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG
  })

  it("renders all layout components", () => {
    render(<HomePage />)
    expect(screen.getByTestId("header")).toBeInTheDocument()
    expect(screen.getByTestId("notification-banner")).toBeInTheDocument()
    expect(screen.getByTestId("space")).toBeInTheDocument()
    expect(screen.getByTestId("sidebar")).toBeInTheDocument()
    expect(screen.getByTestId("prime-booking")).toBeInTheDocument()
    expect(screen.getByTestId("right-panel")).toBeInTheDocument()
  })

  it("calls loadFeatureMapping with 'Agent' on mount when flag is not 'false'", async () => {
    await act(async () => { render(<HomePage />) })
    expect(mockLoadFeatureMapping).toHaveBeenCalledWith("Agent")
  })

  it("does not call loadFeatureMapping when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is 'false'", async () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = "false"
    await act(async () => { render(<HomePage />) })
    expect(mockLoadFeatureMapping).not.toHaveBeenCalled()
  })

  it("does not call loadFeatureMapping more than once on re-render", async () => {
    const { rerender } = render(<HomePage />)
    await act(async () => { rerender(<HomePage />) })
    expect(mockLoadFeatureMapping).toHaveBeenCalledTimes(1)
  })

  it("logs feature mapping when isFeatureMappingLoaded is true and featureMapping is set", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})
    const mockFeatureMapping = { someFeature: true }

    const { useGlobalStore } = require("@/common/store/globalStore")
    useGlobalStore.mockImplementation((selector: (s: any) => any) =>
      selector({ featureMapping: mockFeatureMapping, isFeatureMappingLoaded: true })
    )

    render(<HomePage />)
    expect(consoleSpy).toHaveBeenCalledWith(
      "🎯 RBAC Feature Mapping loaded in store:",
      mockFeatureMapping
    )
    consoleSpy.mockRestore()
  })
})
