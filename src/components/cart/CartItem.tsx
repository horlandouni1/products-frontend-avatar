import React from "react";
import { useCart } from "../../context/CartContext";
import { TrashIcon } from "@heroicons/react/24/outline";

interface CartItemProps {
  item: {
    id: number;
    idProducto: number;
    sku: string;
    precioUnitario: number;
    cantidad: number;
    subtotal: number;
    productName?: string;
    productBrand?: string;
    productThumbnail?: string;
  };
}

export const CartItemComponent: React.FC<CartItemProps> = ({ item }) => {
  const { removeFromCart, isLoading } = useCart();

  const handleRemove = () => {
    removeFromCart(item.idProducto);
  };

  return (
    <div className="flex gap-3 border-b pb-3">
      {/* Imagen del producto */}
      <div className="w-16 h-16 bg-gray-200 rounded shrink-0 overflow-hidden">
        {item.productThumbnail ? (
          <img
            src={item.productThumbnail}
            alt={item.productName || `Producto #${item.idProducto}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            sin img
          </div>
        )}
      </div>

      <div className="flex-1">
        <div className="flex justify-between">
          <div>
            <h4 className="font-medium text-sm line-clamp-1">
              {item.productName || `Producto #${item.idProducto}`}
            </h4>
            {item.productBrand && (
              <p className="text-xs text-gray-500">{item.productBrand}</p>
            )}
            <p className="text-xs text-gray-400">SKU: {item.sku}</p>
          </div>
          <button
            onClick={handleRemove}
            disabled={isLoading}
            className="text-red-500 hover:text-red-700 disabled:opacity-50 p-1"
            title="Eliminar"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{item.cantidad}</span>
            <span className="text-xs text-gray-500">x</span>
            <span className="text-sm font-medium text-blue-600">
              ${item.precioUnitario}
            </span>
          </div>
          <span className="font-semibold text-blue-600">${item.subtotal}</span>
        </div>
      </div>
    </div>
  );
};
