// src/types/usuario.ts

export type RolUsuario = 'ADMIN' | 'VENTAS' | 'INVENTARIO';

export interface UsuarioDTO {
  idUsuario: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  estado: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  idUsuario: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  token: string;
}

export interface UsuarioUpdateDTO {
  nombre: string;
  email: string;
}
export interface UsuarioEstadoDTO {
  estado: boolean;
}

export interface ErrorResponse {
  status: number;
  title: string;
  message?: string;
  errors?: Record<string, string[]>;
}