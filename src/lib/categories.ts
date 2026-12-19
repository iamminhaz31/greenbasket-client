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