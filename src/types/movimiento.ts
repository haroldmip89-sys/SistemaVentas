export interface MovimientoStockDTO {
    idMovimiento: number;
    producto: string;
    tipo: "ENTRADA" | "SALIDA";
    origen: "COMPRA" | "VENTA" | "ANULACION";
    cantidad: number;
    fecha: string;
}

export interface MovimientosPagedResponse {
    movimientos: MovimientoStockDTO[];
    total: number;
    page: number;
    pageSize: number;
}

export interface MovimientoParams {
    page?: number;
    pageSize?: number;
    tipo?: string;
    origen?: string;
}