import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    BadgeDollarSign,
    Truck,
    ChevronDown,
    ChevronRight,
    Home,
    PlusCircle,
    History,
    Box,
    Layers,
    Bookmark,
    UserIcon,
    X
} from "lucide-react";
import logo_negro from "../assets/logo_negro.png";
import { useAuth } from "../hooks/useAuth";
interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

export function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
    const { user } = useAuth(); // 2. Obtenemos el usuario logueado
    const rol = user?.rol; // 'ADMIN', 'VENTAS' o 'INVENTARIO'
    const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({
        inventario: rol === "ADMIN" || rol === "INVENTARIO",
        ventas: rol === "ADMIN" || rol === "VENTAS",
        compras: rol === "ADMIN"
    });

    const toggleMenu = (menu: string) => {
        setOpenMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
    };

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 group ${isActive
            ? "bg-violet-600 text-white shadow-lg shadow-violet-900/50"
            : "text-gray-400 hover:bg-gray-800 hover:text-white"
        }`;

    const subLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center pl-12 pr-4 py-2 rounded-lg text-sm transition-colors ${isActive ? "text-violet-400 font-bold" : "text-gray-500 hover:text-white"
        }`;

    return (
        <>{/* Overlay para móviles: oscurece el fondo cuando el sidebar está abierto */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-[#0f172a] text-white flex flex-col border-r border-gray-800 shadow-xl 
                transition-transform duration-300 transform 
                ${isOpen ? "translate-x-0" : "-translate-x-full"} 
                lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen
            `}>
                {/* Logo y Nombre */}
                {/* Logo y Botón Cerrar (Solo móvil) */}
                <div className="p-6 flex items-center justify-between border-b border-gray-800/50 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 p-[2px]">
                            <img src={logo_negro} alt="Logo" className="w-10 h-10 rounded-full border-2 border-[#111]" />
                        </div>
                        <h2 className="text-sm font-black tracking-tight">
                            Casa del Play <span className="text-violet-500 block text-[9px] tracking-[2px]">GAMING STORE</span>
                        </h2>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
                    <NavLink to="/home" className={linkClass} onClick={() => setIsOpen(false)}>
                        <Home size={20} /><span className="ml-3">Inicio</span>
                    </NavLink>

                    <NavLink to="/dashboard" className={linkClass} onClick={() => setIsOpen(false)}>
                        <LayoutDashboard size={20} /><span className="ml-3">Dashboard</span>
                    </NavLink>

                    <div className="pt-4 pb-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest pl-4">Gestión</div>

                    {/* Grupo: Inventario */}
                    {(rol === "ADMIN" || rol === "INVENTARIO") && (
                    <div>
                        <button
                            onClick={() => toggleMenu('inventario')}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-gray-400 hover:bg-gray-800 rounded-xl transition-colors"
                        >
                            <div className="flex items-center">
                                <Package size={20} />
                                <span className="ml-3">Inventario</span>
                            </div>
                            {openMenus.inventario ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>

                        {openMenus.inventario && (
                            <div className="mt-1 space-y-1">
                                <NavLink to="/productos" className={subLinkClass}>
                                    <div className="flex items-center gap-2">
                                        <Box size={14} /> Productos
                                    </div>
                                </NavLink>

                                <NavLink to="/categorias" className={subLinkClass}>
                                    <div className="flex items-center gap-2">
                                        <Layers size={14} /> Categorías
                                    </div>
                                </NavLink>

                                <NavLink to="/marcas" className={subLinkClass}>
                                    <div className="flex items-center gap-2">
                                        <Bookmark size={14} /> Marcas
                                    </div>
                                </NavLink>
                            </div>
                        )}
                    </div>
                    )}
                    {/* Grupo: Ventas */}
                    {(rol === "ADMIN" || rol === "VENTAS") && (
                    <div>
                        <button
                            onClick={() => toggleMenu('ventas')}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-gray-400 hover:bg-gray-800 rounded-xl transition-colors"
                        >
                            <div className="flex items-center">
                                <BadgeDollarSign size={20} />
                                <span className="ml-3">Ventas</span>
                            </div>
                            {openMenus.ventas ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>

                        {openMenus.ventas && (
                            <div className="mt-1 space-y-1">
                                <NavLink to="/nueva-venta" className={subLinkClass}>
                                    <div className="flex items-center gap-2"><PlusCircle size={14} /> Nueva Venta</div>
                                </NavLink>
                                <NavLink to="/historial-ventas" className={subLinkClass}>
                                    <div className="flex items-center gap-2"><History size={14} /> Historial</div>
                                </NavLink>
                            </div>
                        )}
                    </div>
                    )}
                    {/* Grupo: Compras */}
                    {(rol === "ADMIN" || rol === "INVENTARIO") && (
                    <div>
                        <button
                            onClick={() => toggleMenu('compras')}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-gray-400 hover:bg-gray-800 rounded-xl transition-colors"
                        >
                            <div className="flex items-center">
                                <ShoppingCart size={20} />
                                <span className="ml-3">Compras</span>
                            </div>
                            {openMenus.compras ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>

                        {openMenus.compras && (
                            <div className="mt-1 space-y-1">
                                <NavLink to="/nueva-compra" className={subLinkClass}>
                                    <div className="flex items-center gap-2"><PlusCircle size={14} />Nueva Compra</div>
                                </NavLink>
                                <NavLink to="/historial-compras" className={subLinkClass}>
                                    <div className="flex items-center gap-2"><History size={14} />Historial</div>
                                </NavLink>
                                <NavLink to="/proveedores" className={subLinkClass}>
                                    <div className="flex items-center gap-2"><Truck size={14} />Proveedores</div>
                                </NavLink>
                            </div>
                        )}
                    </div>
                    )}
                </nav>

                {/* Footer con Usuario (Opcional) */}
                <div className="p-4 border-t border-gray-800">
                    <div className="flex items-center gap-3 px-2 py-3 bg-gray-800/30 rounded-2xl">
                        <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center font-bold text-xs">
                            <UserIcon className="w-5 h-5"></UserIcon>
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-xs font-bold truncate">{user?.nombre || "Usuario"}</p>
                            <p className="text-[10px] text-gray-500 truncate">{user?.rol || "Sin Rol"}</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}