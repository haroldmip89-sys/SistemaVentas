export interface Categoria {
  idCategoria: number;
  nombre: string;
  descripcion: string | null;
  colorHex: string | null;
  estado: boolean;
}

// Para Crear y Editar (basado en tus DTOs de C#)
export interface CategoriaForm {
  nombre: string;
  descripcion?: string;
  colorHex?: string;
}