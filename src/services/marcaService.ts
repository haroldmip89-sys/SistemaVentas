import api from '../api/axiosConfig';
import type { Marca, MarcaForm } from "../types/marca";

export const marcaService = {
    getAll: async (): Promise<Marca[]> => {
        const { data } = await api.get<Marca[]>('/Marca');
        return data;
    },

    getById: async (id: number): Promise<Marca> => {
        const { data } = await api.get<Marca>(`/Marca/${id}`);
        return data;
    },

    create: async (marca: MarcaForm): Promise<void> => {
        await api.post('/Marca', marca);
    },

    update: async (id: number, marca: MarcaForm): Promise<void> => {
        await api.put(`/Marca/${id}`, marca);
    },

    changeEstado: async (id: number, estado: boolean): Promise<void> => {
        await api.patch(`/Marca/estado/${id}`, null, {
            params: { estado }
        });
    }
};