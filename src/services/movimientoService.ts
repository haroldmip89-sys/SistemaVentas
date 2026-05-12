import api from '../api/axiosConfig';
import type { MovimientosPagedResponse, MovimientoParams } from "../types/movimiento";

export const movimientoService = {
    getAllPaged: async (params: MovimientoParams): Promise<MovimientosPagedResponse> => {
        const { data } = await api.get<MovimientosPagedResponse>('/Venta/movimientos', { 
            params 
        });
        return data;
    }
};