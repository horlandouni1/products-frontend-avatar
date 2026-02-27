import React, { useState, useEffect } from "react";
import { productsApi } from "../api/products.api";
import { categoriesApi } from "../api/categories.api";
import { ProductCard } from "../components/products/ProductCard";
import { CartSidebar } from "../components/cart/CartSidebar";
import { UserModal } from "../components/auth/UserModal";
import { LoginModal } from "../components/auth/LoginModal";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import type { Product } from "../types/product.types";
import { useNavigate } from "react-router-dom";

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Estado para productos
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estado para categorías
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  // Estado para paginación local
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 12;

  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  // Cargar todos los productos una sola vez al montar el componente
  useEffect(() => {
    const loadAllProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Cargar primera página para obtener el total
        const firstPage = await productsApi.getProducts(1, 100);
        const totalProducts = firstPage.total;
        const allProductsList = [...firstPage.products];

        // Calcular cuántas páginas necesitamos cargar
        const totalPages = Math.ceil(totalProducts / 100);

        // Cargar el resto de páginas
        for (let i = 2; i <= totalPages; i++) {
          const pageData = await productsApi.getProducts(i, 100);
          allProductsList.push(...pageData.products);
        }

        setAllProducts(allProductsList);
        setFilteredProducts(allProductsList);
      } catch (err) {
        setError("Error al cargar los productos");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllProducts();
  }, []);

  // Cargar categorías
  useEffect(() => {
    const loadCategories = async () => {
      setIsLoadingCategories(true);
      try {
        const categoriesData = await categoriesApi.getAllCategories();
        setCategories(categoriesData);
      } catch (err) {
        console.error("Error al cargar categorías:", err);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  // Efecto para filtrar y ordenar localmente
  useEffect(() => {
    let result = [...allProducts];

    // Filtrar por búsqueda
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (product) =>
          product.title.toLowerCase().includes(searchLower) ||
          product.brand.toLowerCase().includes(searchLower),
      );
    }

    // Filtrar por categoría
    if (selectedCategory) {
      result = result.filter(
        (product) => product.category === selectedCategory,
      );
    }

    // Ordenar
    result.sort((a, b) => {
      if (sort === "asc") {
        return a.price - b.price;
      } else {
        return b.price - a.price;
      }
    });

    setFilteredProducts(result);
    setPage(1); // Resetear a primera página cuando cambia el filtro
    setTotalPages(Math.ceil(result.length / itemsPerPage));
  }, [search, sort, selectedCategory, allProducts]);

  // Obtener productos de la página actual
  const getCurrentPageProducts = () => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSort(e.target.value as "asc" | "desc");
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
  };

  const handlePreviousPage = () => {
    setPage((p) => Math.max(1, p - 1));
  };

  const handleNextPage = () => {
    setPage((p) => Math.min(totalPages, p + 1));
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSort("asc");
  };

  const currentProducts = getCurrentPageProducts();

  // Función para formatear nombre de categoría
  const formatCategoryName = (category: string): string => {
    return category
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };
  const isDefaultSort = sort === "asc";
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md p-4 sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1
            onClick={() => navigate("/")}
            className="text-2xl font-bold text-blue-600 cursor-pointer hover:text-blue-700 transition"
          >
            Tienda Online
          </h1>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-gray-600">Hola, {user.nombre}</span>
                <button
                  onClick={logout}
                  className="text-red-600 hover:text-red-700 transition"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition flex items-center gap-2"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  Iniciar sesión
                </button>

                {/* <button
                  onClick={() => setIsUserModalOpen(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition flex items-center gap-2"
                >
                  <UserPlusIcon className="h-5 w-5" />
                  Crear usuario
                </button> */}
              </>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-gray-100 rounded-full transition"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="container mx-auto p-4">
        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar productos por nombre o marca..."
                value={search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Categorías */}
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="border rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-50"
              disabled={isLoadingCategories}
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {formatCategoryName(category)}
                </option>
              ))}
            </select>

            {/* Ordenamiento */}
            <select
              value={sort}
              onChange={handleSortChange}
              className="border rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-45"
            >
              <option value="asc">Precio: Menor a Mayor</option>
              <option value="desc">Precio: Mayor a Menor</option>
            </select>
          </div>

          {/* Indicador de filtros activos */}
          {(search || selectedCategory || sort !== "asc") && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-gray-600">Filtros activos:</span>
              <div className="flex flex-wrap gap-2">
                {search && (
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                    Búsqueda: "{search}"
                    <button
                      onClick={() => setSearch("")}
                      className="ml-1 hover:text-blue-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                {selectedCategory && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                    Categoría: {formatCategoryName(selectedCategory)}
                    <button
                      onClick={() => setSelectedCategory("")}
                      className="ml-1 hover:text-green-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                {!isDefaultSort && (
                  <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded flex items-center gap-1">
                    Orden: {isDefaultSort ? "Menor precio" : "Mayor precio"}
                    <button
                      onClick={() => setSort("asc")}
                      className="ml-1 hover:text-purple-600"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={clearFilters}
                  className="text-xs text-red-600 hover:text-red-800 underline"
                >
                  Limpiar todos
                </button>
              </div>
            </div>
          )}

          {/* Indicador de resultados */}
          {!isLoading && !error && (
            <div className="mt-2 text-sm text-gray-600">
              {search || selectedCategory ? (
                <>
                  Mostrando {currentProducts.length} de{" "}
                  {filteredProducts.length} resultados
                  {search && (
                    <>
                      {" "}
                      para "<span className="font-medium">{search}</span>"
                    </>
                  )}
                  {selectedCategory && (
                    <>
                      {" "}
                      en categoría "
                      <span className="font-medium">
                        {formatCategoryName(selectedCategory)}
                      </span>
                      "
                    </>
                  )}
                </>
              ) : (
                <>
                  Mostrando {currentProducts.length} de {allProducts.length}{" "}
                  productos
                </>
              )}
            </div>
          )}
        </div>

        {/* Estado de carga */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-2 text-red-700 underline hover:no-underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Productos */}
        {!isLoading && !error && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">
                  No se encontraron productos
                </p>
                {(search || selectedCategory) && (
                  <button
                    onClick={clearFilters}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {currentProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Paginación */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                    <button
                      onClick={handlePreviousPage}
                      disabled={page === 1}
                      className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Anterior
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">
                        Página {page} de {totalPages}
                      </span>
                      <span className="text-sm text-gray-400">
                        ({filteredProducts.length} productos)
                      </span>
                    </div>

                    <button
                      onClick={handleNextPage}
                      disabled={page === totalPages}
                      className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Modales */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
};
