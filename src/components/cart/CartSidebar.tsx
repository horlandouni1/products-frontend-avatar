import React from "react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { XMarkIcon, ShoppingBagIcon } from "@heroicons/react/24/outline";
import { CartItemComponent } from "./CartItem";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CartSidebar: React.FC<Props> = ({ isOpen, onClose }) => {
  const { cart, itemCount, clearCart, checkout, isLoading } = useCart();
  const { user } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ShoppingBagIcon className="h-6 w-6" />
            Carrito ({itemCount})
          </h2>
          <button onClick={onClose}>
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {!user ? (
          <div className="p-4 text-center text-gray-500">
            Inicia sesión para ver tu carrito
          </div>
        ) : !cart?.items?.length ? (
          <div className="p-4 text-center text-gray-500">
            Tu carrito está vacío
          </div>
        ) : (
          <>
            <div className="p-4 space-y-4 overflow-auto max-h-[calc(100vh-200px)]">
              {cart.items.map((item) => (
                <CartItemComponent key={item.id} item={item} />
              ))}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
              <div className="flex justify-between mb-4">
                <span className="font-semibold">Total:</span>
                <span className="text-xl font-bold text-blue-600">
                  ${cart.totalCompra}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={clearCart}
                  disabled={isLoading}
                  className="flex-1 border border-red-300 text-red-600 px-4 py-2 rounded hover:bg-red-50"
                >
                  Vaciar
                </button>

                <button
                  onClick={checkout}
                  disabled={isLoading}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
