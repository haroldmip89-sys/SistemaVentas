export interface Marca {
    idMarca: number;
    nombre: string;
    descripcion: string | null;
    colorHex: string | null;
    estado: boolean;
}

export interface MarcaForm {
    nombre: string;
    descripcion?: string;
    colorHex?: string;
}