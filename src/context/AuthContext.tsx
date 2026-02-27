import React, { createContext, useContext, useState, useEffect } from "react";
import { usersApi } from "../api/users.api";
import type { User } from "../types/user.types";
import toast from "react-hot-toast";

interface AuthContextType {
  user: User | null;
  login: (nombre: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Recuperar usuario de localStorage al iniciar
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error al parsear usuario:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  const login = async (nombre: string) => {
    setIsLoading(true);
    try {
      const user = await usersApi.createOrGetUser(nombre);
      setUser(user);
      localStorage.setItem("user", JSON.stringify(user));
      toast.success(`¡Bienvenido ${user.nombre}!`);
    } catch (error) {
      console.error("Error en login:", error);
      toast.error("Error al iniciar sesión");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    toast.success("¡Hasta pronto!");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};
