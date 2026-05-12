export interface DashboardKpis {
  totalVentas: number;
  cantidadVentas: number;
  totalPendiente: number;
  cantidadPendiente: number;
  ventasHoy: number;
  cantidadVentasHoy: number;
  ticketPromedio: number;
  rentabilidad: number;
}

//Interfaces para graficos
export interface VentaGananciaDia {
  dia: string;
  totalVentas: number;
  ganancia: number;
  margen: number;
}
export interface ProductoData {
  nombre: string;
  ingresos: number;
  ganancia: number;
  totalVendido: number;
  rentabilidad: number;
}
export interface CategoriaData {
  categoria: string;
  totalVentas: number;
}

export interface FechaOption {
  fecha: string;
}