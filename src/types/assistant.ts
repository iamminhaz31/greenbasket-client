export type AssistantProduct = {
  _id: string;
  name: string;
  image: string;
  category: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  storeId: string;
  storeName: string;
  suggestedQuantity: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AssistantProduct[];
  followUps?: string[];
  error?: boolean;
};

export type AssistantReply = {
  reply: string;
  products: AssistantProduct[];
  followUps: string[];
};