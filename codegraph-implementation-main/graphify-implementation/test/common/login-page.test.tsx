import React from "react"
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react"

// --- Mocks ---
const mockPush = jest.fn()
const mockUseParams = jest.fn()

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useParams: () => mockUseParams(),
}))

const mockSignIn = jest.fn()
jest.mock("next-auth/react", () => ({
  signIn: (...args: any[]) => mockSignIn(...args),
  getSession: jest.fn(),
}))

const mockInitializeToken = jest.fn()
jest.mock("@/shared/services/token", () => ({
  TokenService: { initializeToken: () => mockInitializeToken() },
}))

import LoginPage from "@/app/[locale]/login/pageDisabled"

// ─── helpers ──────────────────────────────────────────────────────────────────
const typeIntoField = async (label: RegExp, value: string) => {
  const input = screen.getByLabelText(label)
  fireEvent.change(input, { target: { value } })
}

const submitForm = () => {
  fireEvent.submit(screen.getByRole("button", { name: /sign in/i }).closest("form")!)
}

const fillAndSubmit = async (username: string, password: string) => {
  await typeIntoField(/username/i, username)
  await typeIntoField(/password/i, password)
  submitForm()
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseParams.mockReturnValue({ locale: "en" })
  })

  // --- Rendering ---
  describe("rendering", () => {
    it("renders the Sign In heading", () => {
      render(<LoginPage />)
      expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument()
    })

    it("renders username and password inputs", () => {
      render(<LoginPage />)
      expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    })

    it("renders the submit button", () => {
      render(<LoginPage />)
      expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument()
    })

    it("renders the header brand text", () => {
      render(<LoginPage />)
      expect(screen.getByText("Amadeus Nevio")).toBeInTheDocument()
      expect(screen.getByText("Finnair")).toBeInTheDocument()
    })

    it("does not show an error message on initial render", () => {
      render(<LoginPage />)
      expect(screen.queryByText(/invalid credentials/i)).not.toBeInTheDocument()
    })

    it("password input has type password", () => {
      render(<LoginPage />)
      expect(screen.getByLabelText(/password/i)).toHaveAttribute("type", "password")
    })

    it("submit button is enabled on initial render", () => {
      render(<LoginPage />)
      expect(screen.getByRole("button", { name: /sign in/i })).not.toBeDisabled()
    })
  })

  // --- Form interactions ---
  describe("form interactions", () => {
    it("updates username input value on change", () => {
      render(<LoginPage />)
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "testuser" } })
      expect(screen.getByLabelText(/username/i)).toHaveValue("testuser")
    })

    it("updates password input value on change", () => {
      render(<LoginPage />)
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "secret" } })
      expect(screen.getByLabelText(/password/i)).toHaveValue("secret")
    })
  })

  // --- Successful login ---
  describe("successful login", () => {
    beforeEach(() => {
      mockSignIn.mockResolvedValue({ error: null })
    })

    it("calls signIn with credentials provider and correct payload", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() =>
        expect(mockSignIn).toHaveBeenCalledWith("credentials", {
          username: "agent1",
          password: "pass123",
          redirect: false,
          callbackUrl: "/en",
        })
      )
    })

    it("calls TokenService.initializeToken after successful login", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() => expect(mockInitializeToken).toHaveBeenCalledTimes(1))
    })

    it("redirects to the locale route after successful login", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/en"))
    })

    it("uses locale from useParams in the callbackUrl", async () => {
      mockUseParams.mockReturnValue({ locale: "fr" })
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() =>
        expect(mockSignIn).toHaveBeenCalledWith(
          "credentials",
          expect.objectContaining({ callbackUrl: "/fr" })
        )
      )
    })

    it("falls back to 'en' locale when useParams returns no locale", async () => {
      mockUseParams.mockReturnValue({})
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() =>
        expect(mockSignIn).toHaveBeenCalledWith(
          "credentials",
          expect.objectContaining({ callbackUrl: "/en" })
        )
      )
    })

    it("does not show error message on success", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() => expect(mockPush).toHaveBeenCalled())
      expect(screen.queryByText(/invalid credentials/i)).not.toBeInTheDocument()
    })
  })

  // --- Failed login ---
  describe("failed login", () => {
    beforeEach(() => {
      mockSignIn.mockResolvedValue({ error: "CredentialsSignin" })
    })

    it("shows 'Invalid credentials' error on failed login", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("wrong", "wrong") })
      await waitFor(() =>
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
      )
    })

    it("does not call TokenService.initializeToken on failed login", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("wrong", "wrong") })
      await waitFor(() => expect(mockSignIn).toHaveBeenCalled())
      expect(mockInitializeToken).not.toHaveBeenCalled()
    })

    it("does not redirect on failed login", async () => {
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("wrong", "wrong") })
      await waitFor(() => expect(mockSignIn).toHaveBeenCalled())
      expect(mockPush).not.toHaveBeenCalled()
    })

    it("clears previous error when a new submission starts", async () => {
      render(<LoginPage />)

      // First submission — fails
      await act(async () => { await fillAndSubmit("wrong", "wrong") })
      await waitFor(() =>
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
      )

      // Second submission — succeeds
      mockSignIn.mockResolvedValueOnce({ error: null })
      await act(async () => { submitForm() })
      await waitFor(() => expect(mockPush).toHaveBeenCalled())
      expect(screen.queryByText(/invalid credentials/i)).not.toBeInTheDocument()
    })
  })

  // --- Loading state ---
  describe("loading state", () => {
    it("disables the submit button while loading", async () => {
      let resolveSignIn!: (v: any) => void
      mockSignIn.mockReturnValue(new Promise((res) => { resolveSignIn = res }))

      render(<LoginPage />)
      await typeIntoField(/username/i, "agent1")
      await typeIntoField(/password/i, "pass123")

      // Submit without awaiting — loading starts synchronously
      act(() => { submitForm() })

      // Button should be disabled immediately after submit
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled()
      )

      // Resolve the promise to clean up
      await act(async () => { resolveSignIn({ error: null }) })
    })

    it("shows 'Signing In...' text while loading", async () => {
      let resolveSignIn!: (v: any) => void
      mockSignIn.mockReturnValue(new Promise((res) => { resolveSignIn = res }))

      render(<LoginPage />)
      await typeIntoField(/username/i, "agent1")
      await typeIntoField(/password/i, "pass123")

      act(() => { submitForm() })

      await waitFor(() =>
        expect(screen.getByRole("button", { name: /signing in/i })).toBeInTheDocument()
      )

      await act(async () => { resolveSignIn({ error: null }) })
    })

    it("re-enables the submit button after login completes", async () => {
      mockSignIn.mockResolvedValue({ error: null })
      render(<LoginPage />)
      await act(async () => { await fillAndSubmit("agent1", "pass123") })
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /sign in/i })).not.toBeDisabled()
      )
    })
  })
})
