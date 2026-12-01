import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import AncillaryLeftPanel from "@/modules/prime-booking/components/ancillaries/components/AncillaryLeftPanel/AncillaryLeftPanel";

jest.mock(
  "@/modules/prime-booking/components/ancillaries/components/AncillaryLeftPanel.tsx/AncillaryLeftPanel.css",
  () => ({
    LeftPanelContainer: "LeftPanelContainer",
    AncillaryPanelItem: "AncillaryPanelItem",
    AncillaryActivePanel: "AncillaryActivePanel",
  }),
  { virtual: true },
);

const buildProps = (overrides = {}) => ({
  selectedCategory: "Meals",
  panelItems: ["Meals", "Baggage", "Wifi"],
  dispatch: jest.fn(),
  ...overrides,
});

describe("AncillaryLeftPanel", () => {
  it("renders all panel items", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);
    expect(screen.getByText("Meals")).toBeInTheDocument();
    expect(screen.getByText("Baggage")).toBeInTheDocument();
    expect(screen.getByText("Wifi")).toBeInTheDocument();
  });

  it("dispatches UPDATE_FILTERS with clicked category", () => {
    const dispatch = jest.fn();
    render(<AncillaryLeftPanel {...buildProps({ dispatch })} />);
    fireEvent.click(screen.getByText("Baggage"));
    expect(dispatch).toHaveBeenCalledWith({
      type: "UPDATE_FILTERS",
      payload: { serviceCategory: "Baggage" },
    });
  });

  it("renders empty panel when panelItems is empty", () => {
    const { container } = render(
      <AncillaryLeftPanel {...buildProps({ panelItems: [] })} />,
    );
    expect(container.querySelectorAll("button")).toHaveLength(0);
  });

  it("dispatches correct category when first item is clicked", () => {
    const dispatch = jest.fn();
    render(<AncillaryLeftPanel {...buildProps({ dispatch })} />);
    fireEvent.click(screen.getByText("Meals"));
    expect(dispatch).toHaveBeenCalledWith({
      type: "UPDATE_FILTERS",
      payload: { serviceCategory: "Meals" },
    });
  });
});
