import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsApi } from "../api/products.api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingCartIcon,
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon,
} from "@heroicons/react/24/outline";
import type { Product } from "../types/product.types";

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [isInCart, setIsInCart] = useState(false);
  const [cartQuantity, setCartQuantity] = useState(0);

  const { addToCart, updateQuantity, cart, isLoading: cartLoading } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const loadProduct = async () => {
      setIsLoading(true);
      try {
        const data = await productsApi.getProductById(Number(id));
        setProduct(data);
        setSelectedImage(data.thumbnail);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Error al cargar producto");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  // Verificar si el producto ya está en el carrito
  useEffect(() => {
    if (cart?.items && product) {
      const cartItem = cart.items.find(
        (item) => item.idProducto === product.id,
      );
      if (cartItem) {
        setIsInCart(true);
        setCartQuantity(cartItem.cantidad);
      } else {
        setIsInCart(false);
        setCartQuantity(0);
      }
    }
  }, [cart, product]);

  const handleAddToCart = () => {
    if (!user) {
      alert("Debes iniciar sesión para agregar productos al carrito");
      return;
    }
    addToCart(product!.id, quantity);
  };

  const handleIncreaseQuantity = async () => {
    if (!product) return;
    const newQuantity = cartQuantity + 1;
    if (newQuantity <= product.stock) {
      await updateQuantity(product.id, newQuantity);
      setCartQuantity(newQuantity);
    }
  };

  const handleDecreaseQuantity = async () => {
    if (!product) return;
    const newQuantity = cartQuantity - 1;
    await updateQuantity(product.id, newQuantity);
    if (newQuantity === 0) {
      setIsInCart(false);
    }
  };

  const handleGoBack = () => {
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">
            {error || "Producto no encontrado"}
          </p>
          <button
            onClick={handleGoBack}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Volver a la tienda
          </button>
        </div>
      </div>
    );
  }

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100,
  );



  const availableStock = product.stock - (isInCart ? cartQuantity : 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar simple */}
      <nav className="bg-white shadow-md p-4 sticky top-0 z-10">
        <div className="container mx-auto">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Volver a la tienda
          </button>
        </div>
      </nav>

      {/* Contenido */}
      <main className="container mx-auto p-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Imagen del producto */}
            <div>
              <div className="aspect-square rounded-lg overflow-hidden mb-4 bg-gray-100">
                <img
                  src={selectedImage}
                  alt={product.title}
                  className="w-full h-full object-contain"
                />
              </div>

              
            </div>

            {/* Información del producto */}
            <div>
              {/* Badge de "En carrito" */}
              {isInCart && (
                <div className="inline-block bg-green-500 text-white text-sm px-3 py-1 rounded-full mb-4">
                  ✓ {cartQuantity} unidad(es) en tu carrito
                </div>
              )}

              <div className="mb-4">
                <span className="text-sm text-gray-500">{product.brand}</span>
                <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
                <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded capitalize">
                  {product.category}
                </span>
              </div>

              {/* Precios */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl font-bold text-blue-600">
                    ${product.price}
                  </span>
                  <span className="text-lg text-gray-400 line-through">
                    ${product.originalPrice}
                  </span>
                  <span className="bg-red-100 text-red-600 text-sm px-2 py-1 rounded">
                    -{discount}%
                  </span>
                </div>

                {/* Stock */}
                <div
                  className={`text-sm ${availableStock > 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {availableStock > 0
                    ? `Stock disponible: ${availableStock} unidades`
                    : "Producto agotado"}
                </div>
              </div>

              {/* Descripción */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-2">Descripción</h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* SKU */}
              <div className="mb-6 border-t pt-6">
                <h3 className="font-semibold text-lg mb-4">
                  Información adicional
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <span className="text-gray-600">SKU:</span>
                  <span className="font-medium">{product.sku}</span>

                  <span className="text-gray-600">Categoría:</span>
                  <span className="font-medium capitalize">
                    {product.category}
                  </span>
                </div>
              </div>

              {/* Acciones */}
              {!isInCart ? (
                // Mostrar input y botón de agregar cuando no está en carrito
                <div className="flex gap-4">
                  <div className="w-24">
                    <input
                      type="number"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      disabled={product.stock === 0}
                      className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={cartLoading || product.stock === 0 || !user}
                    className="flex-1 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                  >
                    <ShoppingCartIcon className="h-5 w-5" />
                    {!user
                      ? "Inicia sesión"
                      : product.stock === 0
                        ? "Sin stock"
                        : "Agregar al carrito"}
                  </button>
                </div>
              ) : (
                // Mostrar controles de cantidad cuando está en carrito
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-700 font-medium">
                      Cantidad en carrito:
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDecreaseQuantity}
                        disabled={cartLoading}
                        className="bg-red-100 text-red-600 p-2 rounded hover:bg-red-200 disabled:opacity-50 transition"
                      >
                        <MinusIcon className="h-5 w-5" />
                      </button>

                      <span className="w-12 text-center font-semibold text-xl">
                        {cartQuantity}
                      </span>

                      <button
                        onClick={handleIncreaseQuantity}
                        disabled={cartLoading || cartQuantity >= product.stock}
                        className="bg-green-100 text-green-600 p-2 rounded hover:bg-green-200 disabled:opacity-50 transition"
                      >
                        <PlusIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">
                    Puedes ajustar la cantidad directamente desde aquí
                  </p>
                </div>
              )}

              {!user && (
                <p className="text-sm text-gray-500 mt-4">
                  Necesitas iniciar sesión para agregar productos al carrito
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
