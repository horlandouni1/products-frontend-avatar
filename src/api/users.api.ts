import type { User } from "../types/user.types";
import api from "./axios.config";

export const usersApi = {
  // Crear usuario o obtener si ya existe
  createOrGetUser: async (nombre: string): Promise<User> => {
    try {
      // Primero intentamos buscar por nombre (necesitarías un endpoint de búsqueda)
      const response = await api.get<User[]>("/users");
      const existingUser = response.data.find((u) => u.nombre === nombre);

      if (existingUser) {
        return existingUser;
      }

      // Si no existe, lo creamos
      const createResponse = await api.post<User>("/users", { nombre });
      return createResponse.data;
    } catch (error) {
      console.error("Error con usuario:", error);
      throw error;
    }
  },

  getUserById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },
};
