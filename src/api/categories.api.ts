import api from "./axios.config";

export const categoriesApi = {
  getAllCategories: async (): Promise<string[]> => {
    const response = await api.get<string[]>("/products/categories");
    return response.data;
  },
};
