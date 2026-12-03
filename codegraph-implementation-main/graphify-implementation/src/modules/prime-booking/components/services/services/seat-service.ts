import type { MealOption, WiFiPackage, OtherService, Bundle } from "../lib/types"

export async function fetchMeals(): Promise<MealOption[]> {
  // Simulate API call
  return [
    {
      id: "m1",
      name: "Veg Meals",
      description: "Vegetarian Combo / Paneer curry with rice, Salad, Dessert",
      price: 120,
      category: "veg",
      customizable: true,
    },
    {
      id: "m2",
      name: "Breakfast Combo",
      description: "Veg Sandwich, Juice, Coffee",
      price: 120,
      category: "breakfast",
      customizable: true,
    },
    {
      id: "m3",
      name: "Kids Combo",
      description: "Mini Veg Sandwich, Fruit Slices, Milk",
      price: 114,
      category: "kids",
      customizable: true,
    },
    {
      id: "m4",
      name: "Veg Panini",
      description: "",
      price: 84,
      category: "veg",
      customizable: false,
    },
  ]
}

export async function fetchWiFiPackages(): Promise<WiFiPackage[]> {
  return [
    { id: "w1", name: "Browsing Internet 1 Hour", duration: "1 Hour", price: 50, type: "browsing" },
    { id: "w2", name: "Browsing Internet 3 Hour", duration: "3 Hours", price: 100, type: "browsing" },
    { id: "w3", name: "Browsing Internet Full Flight", duration: "Full Flight", price: 250, type: "browsing" },
    { id: "w4", name: "Streaming Internet 1 Hour", duration: "1 Hour", price: 150, type: "streaming" },
    { id: "w5", name: "Streaming Internet Full Flight", duration: "Full Flight", price: 300, type: "streaming" },
  ]
}

export async function fetchOtherServices(): Promise<OtherService[]> {
  return [
    { id: "s1", name: "Pole Vault Equipment", description: "Up to 32 kg", price: 60.0 },
    { id: "s2", name: "Tandem Bike", description: "Up to 32 kg", price: 60.0 },
    { id: "s3", name: "Golf Equipment", description: "Up to 32 kg", price: 60.0 },
    { id: "s4", name: "Surfboard", description: "Up to 32 kg", price: 60.0 },
    { id: "s5", name: "Ski Or Snowboard", description: "Up to 32 kg", price: 60.0 },
    { id: "s6", name: "Wheelchair Assistance", description: "", price: 0.0 },
  ]
}

export async function fetchBundles(): Promise<Bundle[]> {
  return [
    {
      id: "b1",
      name: "Family Pack",
      description: "",
      price: 600.34,
      features: [
        { icon: "seat", title: "Standard Seat", description: "Seat changes within the same type are allowed" },
        { icon: "meal", title: "Meal", description: "Standard veg combo meal" },
        { icon: "baggage", title: "Baggage", description: "5kg Extra baggage" },
      ],
    },
    {
      id: "b2",
      name: "Essentials",
      description: "",
      price: 250.34,
      features: [
        { icon: "seat", title: "Standard Seat", description: "Seat changes within the same type are allowed" },
        { icon: "meal", title: "Meal", description: "Standard veg combo meal" },
        { icon: "baggage", title: "Baggage", description: "10kg Extra baggage" },
      ],
    },
    {
      id: "b3",
      name: "Smart Traveler",
      description: "",
      price: 180.34,
      features: [
        { icon: "priority", title: "Priority Boarding", description: "" },
        { icon: "baggage", title: "Baggage", description: "10kg Extra baggage" },
      ],
    },
    {
      id: "b4",
      name: "Premium Comfort",
      description: "",
      price: 486.34,
      features: [
        { icon: "seat", title: "Extra legroom Seat", description: "Seat changes within the same type are allowed" },
        { icon: "meal", title: "Meal", description: "Standard veg combo meal" },
        { icon: "lounge", title: "Lounge", description: "Lounge access available at Zurich Airport" },
      ],
    },
  ]
}
