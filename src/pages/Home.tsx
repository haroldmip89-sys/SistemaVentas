import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usuarioService } from "../services/usuarioService";
import type { LoginResponse, UsuarioDTO } from "../types/usuario";
import { useCart } from "../context/CartContext";
import { User, Mail, ShieldCheck, Power, BadgeCheck, IdCard } from "lucide-react";

export function Home() {
    const navigate = useNavigate();
    const [usuarioSesion, setUsuarioSesion] = useState<LoginResponse | null>(null);
    const [datosCompletos, setDatosCompletos] = useState<UsuarioDTO | null>(null);
    const { clearCart } = useCart();

    useEffect(() => {
        const data = sessionStorage.getItem("usuario");
        if (data) {
            setUsuarioSesion(JSON.parse(data));
        } else {
            navigate("/");
        }
    }, [navigate]);

    useEffect(() => {
        if (usuarioSesion) {
            const fetchUsuarios = async () => {
                try {
                    const lista = await usuarioService.getAll();
                    // Buscamos nuestros datos completos en la lista usando el nombre o email de la sesión
                    const yo = lista.find(u => u.nombre === usuarioSesion.nombre);
                    if (yo) setDatosCompletos(yo);
                } catch (error) {
                    console.error("Error al obtener perfil", error);
                }
            };
            fetchUsuarios();
        }
    }, [usuarioSesion]);

    const handleLogout = () => {
        clearCart();
        sessionStorage.clear();
        navigate("/");
    };

    if (!usuarioSesion) return <div className="p-10 text-center font-medium">Cargando perfil...</div>;

    return (
        <div className="">
            {/* Encabezado de Bienvenida */}
            <div className="mb-8">
                <h1 className="text-3xl font-black text-gray-800">Panel de Usuario</h1>
                <p className="text-gray-500">Bienvenido de vuelta, {usuarioSesion.nombre}.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Card Lateral: Avatar y Rol */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center mb-4">
                        <User size={48} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">{usuarioSesion.nombre}</h2>
                    <span className="mt-2 px-3 py-1 bg-violet-600 text-white text-xs font-bold rounded-full uppercase tracking-widest">
                        {usuarioSesion.rol}
                    </span>
                    <button 
                        onClick={handleLogout}
                        className="mt-8 flex items-center gap-2 text-red-500 font-bold text-sm hover:text-red-700 transition-colors"
                    >
                        <Power size={16} /> Cerrar Sesión
                    </button>
                </div>

                {/* Formulario de Datos (Read Only) */}
                <div className="md:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                        <BadgeCheck className="text-green-500" /> Información de la Cuenta
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* ID Usuario */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-gray-400 uppercase ml-1 flex items-center gap-1">
                                <IdCard size={12} /> ID de Registro
                            </label>
                            <input 
                                type="text" 
                                readOnly 
                                value={datosCompletos?.idUsuario || "Cargando..."}
                                className="w-full bg-gray-50 border border-gray-100 text-gray-500 rounded-xl px-4 py-3 focus:outline-none cursor-not-allowed"
                            />
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-gray-400 uppercase ml-1 flex items-center gap-1">
                                <Mail size={12} /> Correo Electrónico
                            </label>
                            <input 
                                type="text" 
                                readOnly 
                                value={datosCompletos?.email || "Cargando..."}
                                className="w-full bg-gray-50 border border-gray-100 text-gray-500 rounded-xl px-4 py-3 focus:outline-none cursor-not-allowed"
                            />
                        </div>

                        {/* Estado */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-gray-400 uppercase ml-1 flex items-center gap-1">
                                <ShieldCheck size={12} /> Estado del Usuario
                            </label>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    readOnly 
                                    value={datosCompletos?.estado ? "CUENTA ACTIVA" : "INACTIVO"}
                                    className={`w-full border border-gray-100 rounded-xl px-4 py-3 font-bold text-sm focus:outline-none cursor-not-allowed ${
                                        datosCompletos?.estado ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                    }`}
                                />
                            </div>
                        </div>

                        {/* Rol (Viene de sesión) */}
                        <div className="space-y-2">
                            <label className="text-xs font-black text-gray-400 uppercase ml-1 flex items-center gap-1">
                                <ShieldCheck size={12} /> Permisos
                            </label>
                            <input 
                                type="text" 
                                readOnly 
                                value={usuarioSesion.rol}
                                className="w-full bg-gray-50 border border-gray-100 text-gray-500 rounded-xl px-4 py-3 focus:outline-none cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                        <p className="text-xs text-amber-700 leading-relaxed font-medium">
                            <strong>Nota:</strong> Estos datos son proporcionados por el sistema de administración. 
                            Si necesitas actualizar tu información, por favor contacta al soporte técnico.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}