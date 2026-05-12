export interface Proveedor {
    idProveedor: number;
    razonSocial: string;
    ruc: string;
    telefono?: string;
    email?: string;
    estado: boolean;
}
export interface ProveedorCommand {
    razonSocial: string;
    ruc: string;
    telefono: string;
    email: string;
}