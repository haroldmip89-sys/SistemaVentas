export interface BaseEntity {
    id: number; // Mapearemos idMarca o idCategoria aquí
    nombre: string;
    descripcion: string;
    estado: boolean;
    colorHex: string;
}