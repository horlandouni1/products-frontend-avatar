import type { ProductsResponse } from "../types/product.types";
import api from "./axios.config";

export const productsApi = {
  getProducts: async (
    page: number = 1,
    limit: number = 10,
    sort?: "asc" | "desc",
  ) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(sort && { sort }),
    });

    const response = await api.get<ProductsResponse>(`/products?${params}`);
    return response.data;
  },

  searchProducts: async (
    query: string,
    page: number = 1,
    limit: number = 10,
    sort?: "asc" | "desc",
  ) => {
    // ✅ Construir URL correctamente
    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      limit: limit.toString(),
      ...(sort && { sort }),
    });

    const response = await api.get<ProductsResponse>(
      `/products/search?${params}`,
    );
    return response.data;
  },

  getProductById: async (id: number) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
};
