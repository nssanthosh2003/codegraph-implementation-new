import React from "react";
import { render, screen } from "@testing-library/react";

// Mock CSS modules
jest.mock("@/app/[locale]/layout.css", () => ({
  rootLayout: "rootLayout",
  bodyLayout: "bodyLayout",
  mainContainer: "mainContainer",
}));

// Mock providers to isolate layout rendering
jest.mock("@/common/contexts/DynamicThemeProvider", () => ({
  DynamicThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dynamic-theme-provider">{children}</div>
  ),
}));

jest.mock("@/common/lib/AuthProvider", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth-provider">{children}</div>
  ),
}));

jest.mock("@/common/contexts/i18n-context", () => ({
  I18nProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="i18n-provider">{children}</div>
  ),
}));

jest.mock("react-toastify", () => ({
  ToastContainer: () => <div data-testid="toast-container" />,
}));

import RootLayout from "@/app/[locale]/layout";

describe("RootLayout", () => {
  const renderLayout = (children: React.ReactNode = <div>content</div>) =>
    render(<RootLayout>{children}</RootLayout>);

  it("renders children", () => {
    renderLayout(<div data-testid="child">Hello</div>);
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("wraps children with DynamicThemeProvider", () => {
    renderLayout();
    expect(screen.getByTestId("dynamic-theme-provider")).toBeInTheDocument();
  });

  it("wraps children with AuthProvider", () => {
    renderLayout();
    expect(screen.getByTestId("auth-provider")).toBeInTheDocument();
  });

  it("wraps children with I18nProvider", () => {
    renderLayout();
    expect(screen.getByTestId("i18n-provider")).toBeInTheDocument();
  });

  it("renders ToastContainer", () => {
    renderLayout();
    expect(screen.getByTestId("toast-container")).toBeInTheDocument();
  });

  it("renders html element with lang=en and rootLayout class", () => {
    const { container } = renderLayout();
    const html = container.querySelector("html");
    expect(html).toHaveAttribute("lang", "en");
    expect(html).toHaveClass("rootLayout");
  });

  it("renders body with bodyLayout class", () => {
    const { container } = renderLayout();
    const body = container.querySelector("body");
    expect(body).toHaveClass("bodyLayout");
  });

  it("renders main container div with mainContainer class", () => {
    const { container } = renderLayout();
    const mainDiv = container.querySelector(".mainContainer");
    expect(mainDiv).toBeInTheDocument();
  });

  it("provider nesting order is correct", () => {
    renderLayout(<span data-testid="nested-child" />);
    const theme = screen.getByTestId("dynamic-theme-provider");
    const auth = screen.getByTestId("auth-provider");
    const i18n = screen.getByTestId("i18n-provider");
    expect(theme).toContainElement(auth);
    expect(auth).toContainElement(i18n);
    expect(i18n).toContainElement(screen.getByTestId("nested-child"));
  });
});
