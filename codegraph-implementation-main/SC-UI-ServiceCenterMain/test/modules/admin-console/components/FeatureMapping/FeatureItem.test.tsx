import { render, screen } from "@testing-library/react";
import { FeatureItem } from "@/modules/admin-console/components/FeatureMapping/FeatureItem";
import { FeatureTreeItem } from "@/modules/admin-console/model/featureMapping/featureMapping";

jest.mock("@nevioservicecenter/design-system", () => ({
  Icon: () => null,
  Checkbox: ({
    checked,
    disabled,
    onChange,
    ...props
  }: {
    checked: boolean;
    disabled: boolean;
    onChange: (checked: boolean) => void;
    "aria-label": string;
  }) => (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
      {...props}
    />
  ),
}));

jest.mock("@/modules/admin-console/utils/featureMapping", () => ({
  mapBackendToFrontend: (action: string) => ({
    show: action !== "hide",
    disable: action === "disable",
    required: action === "required",
  }),
  getAvailableActions: () => ({ show: true, disable: true, required: true }),
  getCheckboxDisabledStates: (states: {
    show: boolean;
    disable: boolean;
    required: boolean;
  }) => ({
    showDisabled: false,
    disableDisabled: !states.show,
    requiredDisabled: !states.show || states.disable,
  }),
  convertLegacyStatusToActionItem: (_status: string, action: string) => action,
}));

jest.mock("@/common/contexts/i18n-context", () => ({
  useI18n: () => ({ getHomeLabel: (_key: string, fallback: string) => fallback }),
}));

jest.mock(
  "../../../../../src/modules/admin-console/components/FeatureMapping/FeatureItem.css.ts",
  () => ({
    container: "container",
    content: "content",
    nameSection: "name-section",
    expandButton: "expand-button",
    expandIcon: "expand-icon",
    expandPlaceholder: "expand-placeholder",
    name: "name",
    disabledName: "disabled-name",
    permission: "permission",
    checkboxSection: "checkbox-section",
    checkboxTooltip: "checkbox-tooltip",
    checkboxPlaceholder: "checkbox-placeholder",
  }),
);

function createItem(
  permission: string,
  originalAction = "show",
): FeatureTreeItem {
  return {
    id: "feature-1",
    name: "Feature",
    path: "feature",
    status: "ENABLE",
    originalAction,
    permission,
    type: "field",
    children: [],
    depth: 0,
    uiId: "feature-1",
  };
}

describe("FeatureItem permission label", () => {
  const defaultProps = {
    onActionChange: jest.fn(),
    expandedItems: new Set<string>(),
    onExpandToggle: jest.fn(),
  };

  it("leaves the label blank for DEFAULT permissions", () => {
    render(<FeatureItem {...defaultProps} item={createItem("DEFAULT")} />);

    expect(screen.getByText("Feature")).toBeInTheDocument();
    expect(screen.queryByText("(Default)")).not.toBeInTheDocument();
  });

  it("shows non-default permission labels", () => {
    render(<FeatureItem {...defaultProps} item={createItem("read")} />);

    expect(screen.getByText("(Read)")).toBeInTheDocument();
  });

  it("keeps the Required checkbox enabled for Show actions", () => {
    render(
      <FeatureItem
        {...defaultProps}
        item={createItem("read", "show")}
      />,
    );

    expect(screen.getByText("Feature")).toHaveClass("name");
    expect(screen.getByText("Feature")).not.toHaveClass("disabledName");
    expect(
      screen.getByRole("checkbox", { name: "Required Feature" }),
    ).not.toBeDisabled();
  });

  it("disables the Required checkbox for Disable actions while keeping text normal", () => {
    render(
      <FeatureItem
        {...defaultProps}
        item={createItem("read", "disable")}
      />,
    );

    expect(screen.getByText("Feature")).toHaveClass("name");
    expect(screen.getByText("Feature")).not.toHaveClass("disabledName");
    expect(
      screen.getByRole("checkbox", { name: "Required Feature" }),
    ).toBeDisabled();
  });
});
