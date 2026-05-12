import api from '../api/axiosConfig';
import type { ProductosPagedResponse, ProductoDTO, ProductoForm } from '../types/producto';

export const productoService = {
  
  // GET: api/Producto con filtros
  getAllPaged: async (params: {
    page?: number;
    pageSize?: number;
    search?: string;
    idCategoria?: number | null;
    idMarca?: number | null;
    orderBy?: string;
    orderDir?: string;
    soloActivos?: boolean;
  }): Promise<ProductosPagedResponse> => {
    // Axios limpiará automáticamente los campos que sean undefined o null
    const { data } = await api.get<ProductosPagedResponse>('/Producto', { params });
    return data;
  },

  getById: async (id: number): Promise<ProductoDTO> => {
    const { data } = await api.get<ProductoDTO>(`/Producto/${id}`);
    return data;
  },

  // POST: api/Producto (Usa FromForm en C#)
  create: async (formData: ProductoForm): Promise<ProductoDTO> => {
    const data = new FormData();
    data.append('nombre', formData.nombre);
    data.append('idMarca', formData.idMarca.toString());
    data.append('precioVenta', formData.precioVenta.toString());
    if (formData.descripcion) data.append('descripcion', formData.descripcion);
    if (formData.imagen) data.append('imagen', formData.imagen);
    
    // Para las categorías (ICollection en C#)
    formData.categorias.forEach(id => {
      data.append('categorias', id.toString());
    });

    const response = await api.post<ProductoDTO>('/Producto', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // DELETE: api/Producto/5
  delete: async (id: number): Promise<void> => {
    await api.delete(`/Producto/${id}`);
  },

  // PATCH: api/Producto/disable/5
  changeEstado: async (id: number, estado: boolean): Promise<void> => {
    await api.patch(`/Producto/disable/${id}`, { estado });
  },
  // PUT: api/Producto/5 (Usa FromForm en C#)
  update: async (id: number, formData: ProductoForm): Promise<ProductoDTO> => {
    const data = new FormData();
    
    // Agregamos los campos del DTO
    data.append('nombre', formData.nombre);
    data.append('idMarca', formData.idMarca.toString());
    data.append('precioVenta', formData.precioVenta.toString());
    
    if (formData.descripcion) {
      data.append('descripcion', formData.descripcion);
    }

    // Solo enviamos la imagen si el usuario seleccionó un archivo nuevo
    if (formData.imagen) {
      data.append('imagen', formData.imagen);
    }

    // Enviamos la lista de categorías
    formData.categorias.forEach(catId => {
      data.append('categorias', catId.toString());
    });

    const response = await api.put<ProductoDTO>(`/Producto/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    return response.data;
  },
};