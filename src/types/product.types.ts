export interface Product {
  thumbnail: string;
  brand: string;
  title: string;
  price: number;
  discountPercentage: number;
  originalPrice: number;
  stock: number;
  description: string;
  category: string;
  sku: string;
  id: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
