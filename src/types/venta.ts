export interface DetalleVenta {
    idProducto: number;
    cantidad: number;
}

export interface CrearVentaCommand {
    idUsuario: number;
    comprobante: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    clienteNombre?: string;
    clienteEmail?: string;
    detalles: DetalleVenta[];
}

export interface FiltrosConsulta {
    estado?: string;
    fechaInicio?: string; // Usamos string para el input date (YYYY-MM-DD)
    fechaFin?: string;
    idUsuario?: number;
}

export interface DetalleItemResponse {
    idProducto: number;
    producto: string;
    cantidad: number;
    precioUnitario?: number; // Para ventas
    precioCompra?: number;   // Para compras
}

export interface MovimientoResponse {
    idVenta?: number;
    idCompra?: number;
    clienteNombre?: string; // Solo ventas
    proveedor?: string;     // Solo compras
    total: number;
    estado: string;
    fechaVenta?: string;
    fechaCompra?: string;
    comprobante?: string;
    usuario?: string;
    email?: string; // Para envío de comprobante
    numeroComprobante?: string;
    detalles: DetalleItemResponse[];
}

export interface DetalleCompra {
    idProducto: number;
    cantidad: number;
    precioCompra: number; // Este valor alimentará el cálculo del Costo Promedio en el SP
}

export interface CrearCompraCommand {
    idProveedor: number;
    idUsuario: number;
    detalles: DetalleCompra[];
}
// Definición de tipos para el pago
export interface RegistrarPagoCommand {
  idVenta: number;
  metodoPago: "EFECTIVO" | "TARJETA" | "YAPE";
  monto: number;
}

export interface EmitirComprobanteCommand {
    idVenta: number;
    email?: string;
}

export interface Venta {
    idVenta: number;
    fechaVenta: string;
    clienteNombre: string;
    total: number;
    estadoVenta: string;      // 'PAGADA', 'ANULADA', etc.
    comprobante: string;     // 'BOLETA', 'FACTURA'
    usuario: string;
    detalles: DetalleItemResponse[];
}
export const ESTADOS_VENTA = {
    REGISTRADA: 'REGISTRADA',
    PAGADA: 'PAGADA',
    ANULADA: 'ANULADA',
} as const;

export type EstadoVentaType = keyof typeof ESTADOS_VENTA;

// Definimos qué acciones están permitidas por cada estado
export const MAPA_PERMISOS = {
    [ESTADOS_VENTA.REGISTRADA]: { canCobrar: true,  canEmitir: false, canAnular: true  },
    [ESTADOS_VENTA.PAGADA]:     { canCobrar: false, canEmitir: true,  canAnular: true  },
    [ESTADOS_VENTA.ANULADA]:    { canCobrar: false, canEmitir: false, canAnular: false },
};
export interface ComprobanteResponse {
    idComprobante: number;
    idVenta: number;
    tipo: string;
    serie: string;
    numero: string;
    estado: EstadoComprobanteType;
    emailDestino: string;
    fechaEmision: string;
}

export type EstadoComprobanteType = 'EMITIDO' | 'ANULADO' | 'NO_ENVIADO' | 'ENVIADO';