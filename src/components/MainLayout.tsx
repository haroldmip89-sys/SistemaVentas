import { useEffect, useRef, useState } from "react";
import { useAuth } from '../hooks/useAuth';
import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { User, LogOut, ChevronDown, Menu } from "lucide-react";
import { useCart } from "../context/CartContext";
import {Clock} from "../components/Clock";
import { Link } from "react-router-dom";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

export function MainLayout() {
    
    const { clearCart } = useCart();
    const navigate = useNavigate();
    const { user } = useAuth(); // Seguimos usando user para mostrar el nombre
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Reloj en tiempo real
    
    const handleLogout = () => {
        clearCart();
        sessionStorage.clear();
        navigate("/");
    };

    

    // Cerrar dropdown al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // IMPORTANTE: Si el código llega aquí, el ProtectedRoute ya garantizó
    // que 'user' no es null. Podemos usarlo con confianza.

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* Barra lateral fija */}
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <main className="flex-1 flex flex-col min-w-0">
                {/* Navbar / Header */}
                <header className="h-16 bg-white shadow-sm flex items-center z-10 sticky top-0">
                    <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center">
                        {/* Botón Hamburguesa: Solo visible en pantallas menores a lg */}
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                            <Menu size={24} />
                        </button>
                        {/* Título y RELOJ SEPARADO */}
                        <div>
                            <h1 className="text-[10px] font-black text-violet-500 uppercase tracking-[2px]">
                                Sistema de Ventas - v1.0
                            </h1>
                            {/* Inyectamos el componente aquí */}
                            <Clock />
                        </div>

                        {/* Acciones del Header */}
                        <div className="flex items-center gap-6">
                            {/* Botón de Notificaciones (Opcional visual)
                            <button className="text-gray-400 hover:text-violet-600 transition-colors">
                                <Bell size={20} />
                            </button> */}

                            {/* Perfil con Dropdown */}
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="flex items-center gap-3 p-1 pr-3 rounded-full hover:bg-gray-50 transition-all"
                                >
                                    <div className="w-9 h-9 bg-violet-600 rounded-full flex items-center justify-center text-white text-sm font-black shadow-lg shadow-violet-200">
                                        {user?.nombre?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="text-left hidden md:block">
                                        <p className="text-xs font-black text-gray-900 leading-tight">
                                            {user?.nombre}
                                        </p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                                            {user?.rol}
                                        </p>
                                    </div>
                                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                                </button>

                                {/* Menú Desplegable */}
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-in fade-in zoom-in duration-150">
                                        <div className="px-4 py-2 border-b border-gray-50 mb-2">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase">Mi Cuenta</p>
                                        </div>

                                        {/* REEMPLAZO: Link actúa como el botón */}
                                        <Link
                                            to="/home"
                                            onClick={() => setShowDropdown(false)}
                                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-600 hover:bg-violet-50 hover:text-violet-600 transition-colors w-full"
                                        >
                                            <User size={16} /> <p>Mi Perfil</p>
                                        </Link>


                                        <div className="h-px bg-gray-50 my-2"></div>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors font-bold"
                                        >
                                            <LogOut size={16} /> Cerrar Sesión
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Área de contenido dinámico */}
                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-7xl mx-auto p-6">
                        <Outlet />
                    </div>
                </div>
                {/* BOTÓN FLOTANTE AQUÍ */}
                <FloatingWhatsApp />
            </main>
        </div>
    );
}