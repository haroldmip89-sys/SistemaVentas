export interface CategoriaRelacion {
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
  colorHex: string | null;
  estado: boolean;
}

export interface ProductoDTO {
  idProducto: number;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  precioVenta: number;
  stockActual: number;
  costoPromedio: number;
  estado: boolean;
  idMarca: number;
  marca: string;
  categorias: CategoriaRelacion[];
}

// Interfaz para la respuesta paginada del Controller
export interface ProductosPagedResponse {
  page: number;
  pageSize: number;
  total: number;
  productos: ProductoDTO[];
}

// Para crear/actualizar (basado en tus FormDTOs de C#)
export interface ProductoForm {
  nombre: string;
  descripcion?: string;
  imagen?: File | null; // Usamos File para el input de imagen
  idMarca: number;
  precioVenta: number;
  estado: boolean;
  categorias: number[]; // Enviamos solo los IDs de las categorías
}