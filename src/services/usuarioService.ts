import api from '../api/axiosConfig';
import type { 
  LoginRequest, 
  LoginResponse, 
  UsuarioDTO, 
  UsuarioUpdateDTO,
  UsuarioEstadoDTO 
} from '../types/usuario';

export const usuarioService = {
  
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/Usuario/login', credentials);
    return data;
  },

  getAll: async (): Promise<UsuarioDTO[]> => {
    const { data } = await api.get<UsuarioDTO[]>('/Usuario');
    return data;
  },

  update: async (id: number, userData: UsuarioUpdateDTO): Promise<UsuarioUpdateDTO> => {
    const { data } = await api.put<UsuarioUpdateDTO>(`/Usuario/${id}`, userData);
    return data;
  },
  estado:async (id: number, userData: UsuarioEstadoDTO)=>{
    const { data } = await api.put<UsuarioEstadoDTO>(`/Usuario/estado/${id}`, userData);
    return data;
  }
  
};