import React from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { LoaderProvider } from "./context/LoaderContext";
import { GlobalLoader } from "./components/ui/GlobalLoader";
import { Home } from "./pages/Home";
import { ProductDetail } from "./pages/ProductDetail";
import { useLoader } from "./context/LoaderContext";

const AppContent: React.FC = () => {
  const { isLoading, message } = useLoader();

  return (
    <>
      <GlobalLoader isLoading={isLoading} message={message} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <HashRouter>
      <LoaderProvider>
        <AuthProvider>
          <CartProvider>
            <Toaster position="top-right" />
            <AppContent />
          </CartProvider>
        </AuthProvider>
      </LoaderProvider>
    </HashRouter>
  );
}

export default App;
