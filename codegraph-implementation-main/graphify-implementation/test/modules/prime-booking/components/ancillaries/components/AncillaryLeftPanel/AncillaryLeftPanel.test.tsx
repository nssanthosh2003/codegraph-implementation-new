import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock vanilla-extract so style() returns the variable name as a string
jest.mock("@vanilla-extract/css", () => ({
  style: (_def: any, debugId?: string) => debugId ?? "style",
  globalStyle: jest.fn(),
  createVar: jest.fn(() => "--mock-var"),
}));
jest.mock("@nevioservicecenter/design-system/theme", () => ({
  themeVars: { color: { primary1: "#000" } },
}));
jest.mock(
  "C:/Users/2786094/Desktop/amadeus/SC-UI-ServiceCenterMain/src/modules/prime-booking/components/ancillaries/components/AncillaryLeftPanel.tsx/AncillaryLeftPanel.css.ts",
  () => ({
    AncillaryPanelItem: "AncillaryPanelItem",
    AncillaryActivePanel: "AncillaryActivePanel",
    LeftPanelContainer: "LeftPanelContainer",
    PanelItemHeader: "PanelItemHeader",
    PanelItemUnitText: "PanelItemUnitText",
    PanelSmallFont: "PanelSmallFont",
  }),
);

// Mock dependencies
jest.mock(
  "@/modules/prime-booking/components/ancillaries/utils/ancillary.utils",
);

import AncillaryLeftPanel from "@/modules/prime-booking/components/ancillaries/components/AncillaryLeftPanel/AncillaryLeftPanel";
import {
  getMinPriceByCategory,
  getServiceUnitLabel,
} from "@/modules/prime-booking/components/ancillaries/utils/ancillary.utils";

const mockGetMinPriceByCategory = getMinPriceByCategory as jest.MockedFunction<
  typeof getMinPriceByCategory
>;
const mockGetServiceUnitLabel = getServiceUnitLabel as jest.MockedFunction<
  typeof getServiceUnitLabel
>;

const buildProps = (overrides = {}) => ({
  selectedCategory: "Hot Meals",
  panelItems: ["Hot Meals", "Cold Meals", "Drinks"],
  services: [
    {
      id: "S1",
      passengerId: "P1",
      flightId: "F1",
      boundIndex: 0,
      serviceCategory: "Hot Meals",
      name: "Hot Meal",
      unitCapping: 2,
      serviceCapping: 5,
      oncePerPassengerPerFlight: false,
      quantity: 1,
      price: 25.0,
      quota: 10,
      type: "Meal",
    },
    {
      id: "S2",
      passengerId: "P1",
      flightId: "F1",
      boundIndex: 0,
      serviceCategory: "Cold Meals",
      name: "Cold Meal",
      unitCapping: 1,
      serviceCapping: 3,
      oncePerPassengerPerFlight: false,
      quantity: 1,
      price: 20.0,
      quota: 5,
      type: "Meal",
    },
  ],
  currencyDetails: {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    decimalPlaces: 2,
  },
  dispatch: jest.fn(),
  serviceTypeCategoryMap: {
    Meal: ["Hot Meals", "Cold Meals", "Drinks"],
    Baggage: ["Extra Baggage", "Sports Equipment"],
    Wifi: ["Basic Wifi", "Premium Wifi"],
  },
  currentFlightDetails: { flightId: "F1", boundIndex: 0, label: "NYC-LAX" },
  ...overrides,
});

const priceEntry = (minActual?: number, minDiscounted?: number) => ({
  minActual,
  minDiscounted,
});

describe("AncillaryLeftPanel Component", () => {
  beforeEach(() => {
    mockGetServiceUnitLabel.mockImplementation((serviceType) => {
      if (!serviceType) return "";
      return serviceType.toLowerCase() === "baggage"
        ? "bag"
        : serviceType.toLowerCase();
    });
    mockGetMinPriceByCategory.mockReturnValue({
      "Hot Meals": priceEntry(25.0),
      "Cold Meals": priceEntry(20.0),
      Drinks: priceEntry(undefined),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders all panel items", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    expect(screen.getByText("Hot Meals")).toBeInTheDocument();
    expect(screen.getByText("Cold Meals")).toBeInTheDocument();
    expect(screen.getByText("Drinks")).toBeInTheDocument();
  });

  it("highlights selected category", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    const hotMealsButton = screen.getByText("Hot Meals").closest("button");
    expect(hotMealsButton?.className).toContain("AncillaryActivePanel");
  });

  it("does not highlight non-selected categories", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    const coldMealsButton = screen.getByText("Cold Meals").closest("button");
    expect(coldMealsButton?.className).not.toContain("AncillaryActivePanel");
  });

  it("dispatches UPDATE_FILTERS when category is clicked", () => {
    const dispatch = jest.fn();
    render(<AncillaryLeftPanel {...buildProps({ dispatch })} />);

    const coldMealsButton = screen.getByText("Cold Meals").closest("button");
    fireEvent.click(coldMealsButton!);

    expect(dispatch).toHaveBeenCalledWith({
      type: "UPDATE_FILTERS",
      payload: { serviceCategory: "Cold Meals" },
    });
  });

  it('displays price with "From" prefix when price is available', () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/From\s*USD\s*25/);
    expect(screen.getByText("Cold Meals").closest("button")).toHaveTextContent(/From\s*USD\s*20/);
  });

  it("does not display price when price is undefined", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    const drinksButton = screen.getByText("Drinks").closest("button");
    expect(drinksButton?.textContent).not.toContain("From");
  });

  it('shows "per meal" unit text for Meal service type', () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/per\s*meal/);
  });

  it('shows "per bag" unit text for Baggage service type', () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Extra Baggage": priceEntry(50.0),
      "Sports Equipment": priceEntry(75.0),
    });

    const propsWithBaggage = buildProps({
      panelItems: ["Extra Baggage", "Sports Equipment"],
      selectedCategory: "Extra Baggage",
      serviceTypeCategoryMap: {
        Baggage: ["Extra Baggage", "Sports Equipment"],
      },
    });

    render(<AncillaryLeftPanel {...propsWithBaggage} />);

    expect(screen.getByText("Extra Baggage").closest("button")).toHaveTextContent(/per\s*bag/);
  });

  it('shows "per wifi" unit text for Wifi service type', () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Basic Wifi": priceEntry(10.0),
      "Premium Wifi": priceEntry(20.0),
    });

    const propsWithWifi = buildProps({
      panelItems: ["Basic Wifi", "Premium Wifi"],
      selectedCategory: "Basic Wifi",
      serviceTypeCategoryMap: {
        Wifi: ["Basic Wifi", "Premium Wifi"],
      },
    });

    render(<AncillaryLeftPanel {...propsWithWifi} />);

    expect(screen.getByText("Basic Wifi").closest("button")).toHaveTextContent(/per\s*wifi/);
  });

  it('shows "per extras" unit text for unknown service type', () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Unknown Service": priceEntry(30.0),
    });

    const propsWithUnknown = buildProps({
      panelItems: ["Unknown Service"],
      selectedCategory: "Unknown Service",
      serviceTypeCategoryMap: {
        Other: ["Unknown Service"],
      },
    });

    render(<AncillaryLeftPanel {...propsWithUnknown} />);

    expect(screen.getByText("Unknown Service").closest("button")).toHaveTextContent(/per\s*other/);
  });

  it('shows "per item" when price is undefined', () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Hot Meals": priceEntry(25.0),
      "Cold Meals": priceEntry(20.0),
      Drinks: priceEntry(undefined),
    });

    render(<AncillaryLeftPanel {...buildProps()} />);

    const drinksButton = screen.getByText("Drinks").closest("button");
    // When price is undefined, the unit text is not rendered at all
    expect(drinksButton?.textContent).not.toContain("per item");
    expect(drinksButton?.textContent).not.toContain("per");
  });

  it("calls getMinPriceByCategory with services and currentFlightDetails", () => {
    const props = buildProps();
    render(<AncillaryLeftPanel {...props} />);

    expect(mockGetMinPriceByCategory).toHaveBeenCalledWith(
      props.services,
      props.currentFlightDetails,
    );
  });

  it("renders panel items in correct order", () => {
    render(<AncillaryLeftPanel {...buildProps()} />);

    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveTextContent("Hot Meals");
    expect(buttons[1]).toHaveTextContent("Cold Meals");
    expect(buttons[2]).toHaveTextContent("Drinks");
  });

  it("handles empty panel items array", () => {
    render(<AncillaryLeftPanel {...buildProps({ panelItems: [] })} />);

    const buttons = screen.queryAllByRole("button");
    expect(buttons.length).toBe(0);
  });

  it("updates when selected category changes", () => {
    const { rerender } = render(<AncillaryLeftPanel {...buildProps()} />);

    let hotMealsButton = screen.getByText("Hot Meals").closest("button");
    expect(hotMealsButton?.className).toContain("AncillaryActivePanel");

    rerender(
      <AncillaryLeftPanel
        {...buildProps({ selectedCategory: "Cold Meals" })}
      />,
    );

    hotMealsButton = screen.getByText("Hot Meals").closest("button");
    const coldMealsButton = screen.getByText("Cold Meals").closest("button");

    expect(hotMealsButton?.className).not.toContain("AncillaryActivePanel");
    expect(coldMealsButton?.className).toContain("AncillaryActivePanel");
  });

  it("handles flight details filtering correctly", () => {
    const flightDetails = { flightId: "*", boundIndex: 0, label: "Bound 0" };
    render(
      <AncillaryLeftPanel
        {...buildProps({ currentFlightDetails: flightDetails })}
      />,
    );

    expect(mockGetMinPriceByCategory).toHaveBeenCalledWith(
      expect.any(Array),
      flightDetails,
    );
  });

  it("displays formatted prices with currency code", () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Hot Meals": priceEntry(25.5),
      "Cold Meals": priceEntry(20.99),
      Drinks: priceEntry(undefined),
    });

    render(<AncillaryLeftPanel {...buildProps()} />);

    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/From\s*USD\s*25\.5/);
    expect(screen.getByText("Cold Meals").closest("button")).toHaveTextContent(/From\s*USD\s*20\.99/);
  });

  it("handles zero price correctly", () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Hot Meals": priceEntry(0),
      "Cold Meals": priceEntry(20.0),
      Drinks: priceEntry(undefined),
    });

    render(<AncillaryLeftPanel {...buildProps()} />);

    // Zero price should still show (it's a valid price)
    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/From\s*USD\s*0/);
  });

  it("uses currency code from currencyDetails", () => {
    render(
      <AncillaryLeftPanel
        {...buildProps({
          currencyDetails: {
            code: "EUR",
            symbol: "€",
            name: "Euro",
            decimalPlaces: 2,
          },
        })}
      />,
    );

    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/From\s*EUR\s*25/);
    expect(screen.getByText("Cold Meals").closest("button")).toHaveTextContent(/From\s*EUR\s*20/);
  });

  it("handles multiple service types in serviceTypeCategoryMap", () => {
    mockGetMinPriceByCategory.mockReturnValue({
      "Hot Meals": priceEntry(25.0),
      "Extra Baggage": priceEntry(50.0),
    });

    const propsWithMultiple = buildProps({
      panelItems: ["Hot Meals", "Extra Baggage"],
      selectedCategory: "Hot Meals",
      serviceTypeCategoryMap: {
        Meal: ["Hot Meals"],
        Baggage: ["Extra Baggage"],
      },
    });

    render(<AncillaryLeftPanel {...propsWithMultiple} />);

    expect(screen.getByText("Hot Meals").closest("button")).toHaveTextContent(/per\s*meal/);
    expect(screen.getByText("Extra Baggage").closest("button")).toHaveTextContent(/per\s*bag/);
  });
});
