import type { Proveedor, ProveedorCommand } from '../types/proveedor';
import api from '../api/axiosConfig';

export const proveedorService = {
    getAll: async (): Promise<Proveedor[]> => {
        const { data } = await api.get<Proveedor[]>(`/Proveedor`);
        return data;
    },

    getById: async (id: number): Promise<Proveedor> => {
        const { data } = await api.get<Proveedor>(`/Proveedor/${id}`);
        return data;
    },

    create: async (command: ProveedorCommand): Promise<Proveedor> => {
        const { data } = await api.post<Proveedor>(`/Proveedor`, command);
        return data;
    },

    update: async (id: number, command: ProveedorCommand): Promise<void> => {
        await api.put(`/Proveedor/${id}`, command);
    },

    delete: async (id: number): Promise<void> => {
        await api.delete(`/Proveedor/${id}`);
    }
};