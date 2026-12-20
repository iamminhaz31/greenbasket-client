export const CATEGORIES = [
  "Fruits",
  "Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Bakery",
  "Grains & Staples",
  "Beverages",
  "Snacks",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const UNITS = [
  "kg",
  "g",
  "litre",
  "ml",
  "piece",
  "dozen",
  "pack",
  "bundle",
] as const;

// Products with stock from 1 to this number are shown as "Low stock"
export const LOW_STOCK_LIMIT = 10;