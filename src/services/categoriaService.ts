import api from '../api/axiosConfig';
import type { Categoria, CategoriaForm } from "../types/categoria";

export const categoriaService = {
  getAll: async (): Promise<Categoria[]> => {
    const { data } = await api.get<Categoria[]>('/Categoria');
    return data;
  },

  getById: async (id: number): Promise<Categoria> => {
    const { data } = await api.get<Categoria>(`/Categoria/${id}`);
    return data;
  },

  create: async (categoria: CategoriaForm): Promise<void> => {
    await api.post('/Categoria', categoria);
  },

  update: async (id: number, categoria: CategoriaForm): Promise<void> => {
    await api.put(`/Categoria/${id}`, categoria);
  },

  // Tu endpoint: PATCH api/Categoria/estado/{id}?estado=true
  changeEstado: async (id: number, estado: boolean): Promise<void> => {
    await api.patch(`/Categoria/estado/${id}`, null, {
      params: { estado }
    });
  }
};