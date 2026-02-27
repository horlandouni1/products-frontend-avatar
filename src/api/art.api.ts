import type { AddToCartDto, Cart } from "../types/cart.types";
import api from "./axios.config";

export const cartApi = {
  // Obtener carrito activo
  getCart: async (userId: number): Promise<Cart> => {
    const response = await api.get<Cart>(`/cart/${userId}`);
    return response.data;
  },

  // Agregar al carrito
  addToCart: async (data: AddToCartDto): Promise<Cart> => {
    const response = await api.post<Cart>("/cart/add", data);
    return response.data;
  },

  // Eliminar producto
  removeFromCart: async (userId: number, productId: number): Promise<Cart> => {
    const response = await api.delete<Cart>(
      `/cart/remove/${userId}/${productId}`,
    );
    return response.data;
  },

  // Vaciar carrito
  clearCart: async (userId: number): Promise<Cart> => {
    const response = await api.delete<Cart>(`/cart/clear/${userId}`);
    return response.data;
  },

  // Checkout
  checkout: async (
    userId: number,
  ): Promise<{ message: string; cart: Cart }> => {
    const response = await api.post(`/cart/checkout/${userId}`);
    return response.data;
  },

  // Historial
  getCartHistory: async (userId: number): Promise<Cart[]> => {
    const response = await api.get<Cart[]>(`/cart/history/${userId}`);
    return response.data;
  },
};
