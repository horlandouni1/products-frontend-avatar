import type { Product } from "./product.types";

export interface CartItem {
  id: number;
  idProducto: number;
  sku: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
  product?: Product;
}

export interface Cart {
  id: number;
  userId: number;
  estado: "activo" | "cerrado";
  totalCompra: number;
  fechaCreacion: string;
  fechaActualizacion: string;
  items: CartItem[];
}

export interface AddToCartDto {
  userId: number;
  productId: number;
  quantity: number;
}
