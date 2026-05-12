import api from '../api/axiosConfig';
import type { CrearVentaCommand,FiltrosConsulta, MovimientoResponse, CrearCompraCommand, RegistrarPagoCommand, EmitirComprobanteCommand, EstadoComprobanteType, ComprobanteResponse } from '../types/venta';

export const ventaService = {
    crearVenta: async (venta: CrearVentaCommand) => {
        const { data } = await api.post<{ idVenta: number }>('/Venta/venta', venta);
        return data;
    },
    // NUEVO MÉTODO: Registrar Compra
    crearCompra: async (compra: CrearCompraCommand) => {
        const { data } = await api.post<{ idCompra: number }>('/Venta/compra', compra);
        return data;
    },
    getVentas: async (filtros: FiltrosConsulta): Promise<MovimientoResponse[]> => {
        const params = new URLSearchParams();
        if (filtros.estado) params.append('estado', filtros.estado);
        if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
        if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
        if (filtros.idUsuario) params.append('idUsuario', filtros.idUsuario.toString());

        const { data } = await api.get<MovimientoResponse[]>('/Venta/ventas', { params });
        return data;
    },
    getVentaById: async (id: number): Promise<MovimientoResponse> => {
        const { data } = await api.get<MovimientoResponse>(`/Venta/venta/${id}`);
        return data;
    },

    getCompras: async (filtros: FiltrosConsulta): Promise<MovimientoResponse[]> => {
        const params = new URLSearchParams();
        if (filtros.estado) params.append('estado', filtros.estado);
        if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
        if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
        if (filtros.idUsuario) params.append('idUsuario', filtros.idUsuario.toString());

        const { data } = await api.get<MovimientoResponse[]>('/Venta/compras', { params });
        return data;
    },
    // NUEVO MÉTODO: Registrar Pago
    registrarPago: async (pago: RegistrarPagoCommand) => {
        // Según tu especificación: POST /api/Venta/pago
        const { data } = await api.post('/Venta/pago', pago);
        return data;
    },
    async emitirComprobante(command: EmitirComprobanteCommand): Promise<void> {
    const { data } = await api.post(`/Venta/comprobante`, command);
    return data;
    },
    // NUEVO: Reenvío de comprobante
    async reenviarComprobante(command: EmitirComprobanteCommand): Promise<{ success: boolean; message: string }> {
        const { data } = await api.patch(`/Venta/reenviar`, command); // Ajusta la ruta según tu Route en C#
        return data;
    },

    async anularVenta(id: number): Promise<void> {
        const { data } = await api.post(`/Venta/anular/${id}`);
        return data;
    },
    async getComprobantes(estado?: EstadoComprobanteType): Promise<ComprobanteResponse[]> {
        const params = new URLSearchParams();
        
        // Si se envía el estado, lo adjuntamos como query param
        if (estado) {
            params.append('estado', estado);
        }

        const { data } = await api.get<ComprobanteResponse[]>('/Venta/comprobantes', { params });
        return data;
    },
};