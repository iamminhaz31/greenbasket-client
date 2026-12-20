export type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  image: string;
  storeId: string;
  storeName: string;
  createdAt: string;
  updatedAt: string;
};

export type Store = {
  _id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  isActive: boolean;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};