import React from "react"
import { render, screen } from "@testing-library/react"

// --- Shared mocks ---
jest.mock("@/common/components/Header/Header", () => () => <div data-testid="header" />)
jest.mock("@/common/components/NotificationBanner/NotificationBanner", () => () => <div data-testid="alert-banner" />)
jest.mock("@/modules/admin-console", () => ({
  AdminConsole: ({ airlinecode }: { airlinecode: string }) => (
    <div data-testid="admin-console" data-airlinecode={airlinecode} />
  ),
}))
jest.mock("@/common/lib/ProtectedRoute", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="protected-route">{children}</div>
  ),
}))
jest.mock("@/common/lib/PermissionGuard", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
jest.mock("@/common/lib/admin-apollo-wrapper", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="admin-apollo-wrapper">{children}</div>
  ),
}))

import AdminPage from "@/app/[locale]/admin-panel/page"
import AdminLayout from "@/app/[locale]/admin-panel/layout"

// ─── AdminPage ────────────────────────────────────────────────────────────────
describe("AdminPage", () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.resetModules()
    process.env = { ...originalEnv }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  it("renders Header", () => {
    render(<AdminPage />)
    expect(screen.getByTestId("header")).toBeInTheDocument()
  })

  it("renders AlertBanner", () => {
    render(<AdminPage />)
    expect(screen.getByTestId("alert-banner")).toBeInTheDocument()
  })

  it("renders AdminConsole", () => {
    render(<AdminPage />)
    expect(screen.getByTestId("admin-console")).toBeInTheDocument()
  })

  it("wraps content in ProtectedRoute", () => {
    render(<AdminPage />)
    const protectedRoute = screen.getByTestId("protected-route")
    expect(protectedRoute).toBeInTheDocument()
    expect(protectedRoute).toContainElement(screen.getByTestId("admin-console"))
  })

  it("passes NEXT_PUBLIC_AIRLINECODE env var to AdminConsole", () => {
    process.env.NEXT_PUBLIC_AIRLINECODE = "QR"
    render(<AdminPage />)
    expect(screen.getByTestId("admin-console")).toHaveAttribute("data-airlinecode", "QR")
  })

  it("passes empty string to AdminConsole when NEXT_PUBLIC_AIRLINECODE is not set", () => {
    delete process.env.NEXT_PUBLIC_AIRLINECODE
    render(<AdminPage />)
    expect(screen.getByTestId("admin-console")).toHaveAttribute("data-airlinecode", "")
  })
})

// ─── AdminLayout ──────────────────────────────────────────────────────────────
describe("AdminLayout", () => {
  it("renders children", () => {
    render(<AdminLayout><div data-testid="child" /></AdminLayout>)
    expect(screen.getByTestId("child")).toBeInTheDocument()
  })

  it("wraps children in AdminApolloWrapper", () => {
    render(<AdminLayout><div data-testid="child" /></AdminLayout>)
    const wrapper = screen.getByTestId("admin-apollo-wrapper")
    expect(wrapper).toBeInTheDocument()
    expect(wrapper).toContainElement(screen.getByTestId("child"))
  })

  it("renders the inner bg-gray-50 container", () => {
    const { container } = render(<AdminLayout><span /></AdminLayout>)
    const inner = container.querySelector(".bg-gray-50.min-h-screen")
    expect(inner).toBeInTheDocument()
  })
})
