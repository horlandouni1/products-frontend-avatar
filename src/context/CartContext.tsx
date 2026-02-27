import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";
import type { Cart } from "../types/cart.types";
import { cartApi } from "../api/art.api";

// Función auxiliar para asegurar que un valor sea número
const toSafeNumber = (value: any): number => {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return isNaN(value) ? 0 : value;
  if (typeof value === "string") {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

// Calcular total de forma segura
const calculateTotal = (items: any[]): number => {
  return items.reduce((sum, item) => {
    return sum + toSafeNumber(item.subtotal);
  }, 0);
};

// Formatear precio a 2 decimales
const formatPrice = (value: any): number => {
  const num = toSafeNumber(value);
  return Number(num.toFixed(2));
};

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  addToCart: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, newQuantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<void>;
  refreshCart: () => Promise<void>;
  itemCount: number;
  pendingUpdates: Set<number>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingUpdates, setPendingUpdates] = useState<Set<number>>(new Set());
  const { user } = useAuth();

  const refreshCart = useCallback(async () => {
    if (!user) return;
    try {
      const cartData = await cartApi.getCart(user.id);
      setCart(cartData);
    } catch (error) {
      console.error("Error al obtener carrito:", error);
      toast.error("Error al cargar el carrito");
    }
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    const loadCart = async () => {
      if (!user) {
        if (isMounted) setCart(null);
        return;
      }

      setIsLoading(true);
      try {
        const cartData = await cartApi.getCart(user.id);
        if (isMounted) {
          setCart(cartData);
        }
      } catch (error) {
        console.error("Error al obtener carrito:", error);
        if (isMounted) {
          toast.error("Error al cargar el carrito");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Función para actualizar UI optimistamente
  const optimisticUpdate = (productId: number, newQuantity: number) => {
    if (!cart) return null;

    const previousCart = { ...cart };

    const updatedItems = cart.items.map((item) => {
      if (item.idProducto === productId) {
        const unitPrice = toSafeNumber(item.precioUnitario);
        const newSubtotal = formatPrice(unitPrice * newQuantity);
        return {
          ...item,
          cantidad: newQuantity,
          subtotal: newSubtotal,
        };
      }
      return item;
    });

    const total = calculateTotal(updatedItems);

    // Verificar que total sea número válido
    if (isNaN(total)) {
      console.error("Total calculado es NaN", { updatedItems });
      return previousCart;
    }

    const optimisticCart = {
      ...cart,
      items: updatedItems,
      totalCompra: formatPrice(total),
    };

    setCart(optimisticCart);
    setPendingUpdates((prev) => new Set(prev).add(productId));

    return previousCart;
  };

  // Función para revertir en caso de error
  const revertUpdate = (productId: number, previousCart: Cart | null) => {
    if (previousCart) {
      setCart(previousCart);
    }
    setPendingUpdates((prev) => {
      const newSet = new Set(prev);
      newSet.delete(productId);
      return newSet;
    });
    toast.error("Error al actualizar cantidad");
  };

  // Función para confirmar actualización exitosa
  const confirmUpdate = (productId: number) => {
    setPendingUpdates((prev) => {
      const newSet = new Set(prev);
      newSet.delete(productId);
      return newSet;
    });
  };

  const addToCart = async (productId: number, quantity: number) => {
    if (!user) {
      toast.error("Debes iniciar sesión");
      return;
    }

    // Si ya está en el carrito, usamos updateQuantity
    if (cart?.items?.some((item) => item.idProducto === productId)) {
      const currentItem = cart.items.find(
        (item) => item.idProducto === productId,
      );
      if (currentItem) {
        await updateQuantity(productId, currentItem.cantidad + quantity);
      }
      return;
    }

    // Para nuevo producto, usamos optimistic update
    if (cart) {
      // Crear item temporal
      const tempItem = {
        id: Date.now(),
        idProducto: productId,
        sku: `SKU-${productId}`,
        precioUnitario: 0,
        cantidad: quantity,
        subtotal: 0,
      };

      const currentTotal = calculateTotal(cart.items);

      const optimisticCart = {
        ...cart,
        items: [...cart.items, tempItem],
        totalCompra: formatPrice(currentTotal),
      };

      setCart(optimisticCart);
      setPendingUpdates((prev) => new Set(prev).add(productId));
    }

    try {
      const updatedCart = await cartApi.addToCart({
        userId: user.id,
        productId,
        quantity,
      });
      setCart(updatedCart);
      confirmUpdate(productId);
      toast.success("Producto agregado al carrito");
    } catch (error) {
      console.log(error);

      if (cart) {
        refreshCart();
      }
      toast.error("Error al agregar producto");
    }
  };

  const updateQuantity = async (productId: number, newQuantity: number) => {
    if (!user || !cart) return;

    if (newQuantity === 0) {
      await removeFromCart(productId);
      return;
    }

    // Guardar estado anterior antes del optimistic update
    const previousCart = optimisticUpdate(productId, newQuantity);
    if (!previousCart) return;

    try {
      // Realizar la operación real
      await cartApi.removeFromCart(user.id, productId);
      const updatedCart = await cartApi.addToCart({
        userId: user.id,
        productId,
        quantity: newQuantity,
      });

      // Actualizar con la respuesta del servidor para asegurar datos correctos
      setCart(updatedCart);
      confirmUpdate(productId);
      toast.success("Cantidad actualizada");
    } catch (error) {
      console.error("Error al actualizar cantidad:", error);
      // Revertir a estado anterior
      revertUpdate(productId, previousCart);
    }
  };

  const removeFromCart = async (productId: number) => {
    if (!user || !cart) return;

    // Guardar estado anterior
    const previousCart = { ...cart };
    const updatedItems = cart.items.filter(
      (item) => item.idProducto !== productId,
    );

    const total = calculateTotal(updatedItems);

    // Optimistic update
    setCart({
      ...cart,
      items: updatedItems,
      totalCompra: formatPrice(total),
    });
    setPendingUpdates((prev) => new Set(prev).add(productId));

    try {
      const updatedCart = await cartApi.removeFromCart(user.id, productId);
      setCart(updatedCart);
      confirmUpdate(productId);
      toast.success("Producto eliminado");
    } catch (error) {
      console.error("Error al eliminar:", error);
      // Revertir
      setCart(previousCart);
      setPendingUpdates((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
      toast.error("Error al eliminar producto");
    }
  };

  const clearCart = async () => {
    if (!user) return;
    if (!window.confirm("¿Vaciar carrito?")) return;

    // Guardar estado anterior
    const previousCart = cart;

    // Optimistic update
    if (cart) {
      setCart({
        ...cart,
        items: [],
        totalCompra: 0,
      });
    }

    try {
      const updatedCart = await cartApi.clearCart(user.id);
      setCart(updatedCart);
      toast.success("Carrito vaciado");
    } catch (error) {
      console.error("Error al vaciar:", error);
      // Revertir
      setCart(previousCart);
      toast.error("Error al vaciar carrito");
    }
  };

  const checkout = async () => {
    if (!user) return;

    // Guardar estado anterior
    const previousCart = cart;

    // Optimistic update - limpiar carrito inmediatamente
    setCart(null);

    try {
      const result = await cartApi.checkout(user.id);
      toast.success(result.message);
    } catch (error) {
      console.error("Error en checkout:", error);
      // Revertir
      setCart(previousCart);
      toast.error("Error al procesar compra");
    }
  };

  const itemCount =
    cart?.items?.reduce((sum, item) => {
      return sum + toSafeNumber(item.cantidad);
    }, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        checkout,
        refreshCart,
        itemCount,
        pendingUpdates,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
};
