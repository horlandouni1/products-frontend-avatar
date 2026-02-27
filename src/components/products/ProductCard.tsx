import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import {
  ShoppingCartIcon,
  PlusIcon,
  MinusIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import type { Product } from "../../types/product.types";

interface Props {
  product: Product;
}

export const ProductCard: React.FC<Props> = ({ product }) => {
  const [isPending, setIsPending] = useState(false);
  const { cart, addToCart, updateQuantity } = useCart();
  const navigate = useNavigate();

  // ✅ 1. Calcular valores durante el render, no en un efecto
  const cartItem = cart?.items?.find((item) => item.idProducto === product.id);

  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.cantidad || 0;
  const availableStock = product.stock - (isInCart ? cartQuantity : 0);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPending(true);
    await addToCart(product.id, 1);
    setIsPending(false);
  };

  const handleIncreaseQuantity = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPending(true);
    await updateQuantity(product.id, cartQuantity + 1);
    setIsPending(false);
  };

  const handleDecreaseQuantity = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPending(true);
    await updateQuantity(product.id, cartQuantity - 1);
    setIsPending(false);
  };

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100,
  );

  return (
    <div
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer relative"
      onClick={handleCardClick}
    >
      {/* Badge de "En carrito" */}
      {isInCart && (
        <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full z-10 flex items-center gap-1 shadow-md">
          <span>✓</span>
          <span>{cartQuantity}</span>
        </div>
      )}

      <img
        src={product.thumbnail}
        alt={product.title}
        className="w-full h-48 object-cover"
      />

      <div className="p-4">
        <span className="text-sm text-gray-500">{product.brand}</span>
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">
          {product.title}
        </h3>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl font-bold text-blue-600">
            ${product.price}
          </span>
          <span className="text-sm text-gray-400 line-through">
            ${product.originalPrice}
          </span>
          <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">
            -{discount}%
          </span>
        </div>

        <div className="text-sm text-gray-600 mb-4">
          Stock: {availableStock} disponibles
        </div>

        {/* Controles según estado */}
        <div onClick={(e) => e.stopPropagation()}>
          {!isInCart ? (
            <button
              onClick={handleAddToCart}
              disabled={isPending || product.stock === 0}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition"
            >
              {isPending ? (
                <ArrowPathIcon className="h-5 w-5 animate-spin" />
              ) : (
                <ShoppingCartIcon className="h-5 w-5" />
              )}
              {isPending ? "Agregando..." : "Agregar al carrito"}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDecreaseQuantity}
                disabled={isPending}
                className="flex-1 bg-red-100 text-red-600 py-2 rounded hover:bg-red-200 disabled:opacity-50 transition flex items-center justify-center"
              >
                {isPending ? (
                  <ArrowPathIcon className="h-4 w-4 animate-spin" />
                ) : (
                  <MinusIcon className="h-4 w-4" />
                )}
              </button>

              <span className="w-12 text-center font-semibold text-lg">
                {cartQuantity}
              </span>

              <button
                onClick={handleIncreaseQuantity}
                disabled={isPending || cartQuantity >= product.stock}
                className="flex-1 bg-green-100 text-green-600 py-2 rounded hover:bg-green-200 disabled:opacity-50 transition flex items-center justify-center"
              >
                {isPending ? (
                  <ArrowPathIcon className="h-4 w-4 animate-spin" />
                ) : (
                  <PlusIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </div>

        {product.stock === 0 && (
          <p className="text-red-500 text-sm mt-2 text-center">Sin stock</p>
        )}
      </div>
    </div>
  );
};
