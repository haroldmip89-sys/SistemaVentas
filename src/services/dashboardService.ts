import api from '../api/axiosConfig';
import type { CategoriaData, DashboardKpis, FechaOption, ProductoData, VentaGananciaDia } from '../types/dashboard';

export const dashboardService = {
    getKpis: async (dias: number = 7): Promise<DashboardKpis> =>{
        const response = await api.get<DashboardKpis>('/Dashboard/kpis', { params: { dias } });
        return response.data;
    },
    getVentasVsGanancias: async (dias: number = 7): Promise<VentaGananciaDia[]> => {
        const response = await api.get<VentaGananciaDia[]>('/Dashboard/ventas-vs-ganancia', { 
            params: { dias } 
        });
        return response.data;
    },
    getTopProductos: async (dias: number = 30): Promise<ProductoData[]> => {
        const response = await api.get<ProductoData[]>('/Dashboard/top-productos', { params: { dias } });
        return response.data;
    },
    getCategorias: async (): Promise<CategoriaData[]> => {
        const res = await api.get<CategoriaData[]>('/Dashboard/categorias');
        return res.data;
    },
    getFechasDisponibles: async (): Promise<FechaOption[]> => {
        const res = await api.get<FechaOption[]>('/Dashboard/fechas');
        return res.data;
    },
    getTopProductosPorFecha: async (fecha: string): Promise<ProductoData[]> => {
        const res = await api.get<ProductoData[]>('/Dashboard/top-productos-fecha', { 
            params: { fecha } 
        });
        return res.data;
    }
};