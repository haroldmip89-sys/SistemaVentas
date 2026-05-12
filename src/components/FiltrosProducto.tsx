import { useState,useEffect } from "react";
import type { Categoria } from "../types/categoria";
import { categoriaService } from "../services/categoriaService";
import type { Marca } from "../types/marca";
import { marcaService } from "../services/marcaService";

interface FiltrosProps {
    params: any; // Recibimos los parámetros actuales del padre
    onFilterChange: (filtros: any) => void;
}

export function FiltrosProducto({ params,onFilterChange }: FiltrosProps) {
    // Estado para almacenar las categorías de la API
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [idCategoria, setIdCategoria] = useState(params.idCategoria || "");
    const [idMarca, setIdMarca] = useState(params.idMarca || "");
    const [search, setSearch] = useState(params.search || "");
    const [orderBy, setOrderBy] = useState(params.orderBy);
    const [orderDir, setOrderDir] = useState(params.orderDir);
    
    // Cargar categorías al montar el componente
    useEffect(() => {
        const cargarDatosFiltros = async () => {
            try {
                const [cats, marcs] = await Promise.all([
                    categoriaService.getAll(),
                    marcaService.getAll()
                ]);
                setCategorias(cats.filter(c => c.estado));
                setMarcas(marcs.filter(m => m.estado)); // Solo marcas activas
            } catch (error) {
                console.error("Error cargando datos de filtros", error);
            }
        };
        cargarDatosFiltros();
    }, []);

    const handleApply = () => {
        onFilterChange({
            ...params, // Mantenemos otros params como pageSize
            search: search || undefined,
            orderBy: orderBy,
            orderDir: orderDir,
            idCategoria: idCategoria ? Number(idCategoria) : undefined,
            idMarca: idMarca ? Number(idMarca) : undefined,
            page: 1 
        });
    };
    const resetFiltros = () => {
        // 1. Reseteamos los inputs locales para que se vean vacíos
        setSearch("");
        setIdCategoria("");
        setOrderBy("nombre");
        setOrderDir("asc");

        // 2. Notificamos al padre para que limpie la búsqueda en la API
        onFilterChange({
            page: 1,
            pageSize: 12,
            search: undefined,
            idCategoria: undefined,
            orderBy: "nombre",
            orderDir: "asc",
            //soloActivos:false,//cambiar a true para no mostrar los inactivos al limpiar el filtro
        });
    };

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm flex flex-wrap gap-4 items-end mb-6">
            {/* Buscador */}
            <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Buscar</label>
                <input 
                    type="text" 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Nombre del producto..."
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500"
                />
            </div>
            {/* Ordenar por Campo */}
            <div className="w-40">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Ordenar por</label>
                <select 
                    value={orderBy}
                    onChange={(e) => setOrderBy(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500"
                >
                    <option value="nombre">Nombre</option>
                    <option value="precio">Precio</option>
                </select>
            </div>

            {/* Dirección */}
            <div className="w-40">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Dirección</label>
                <select 
                    value={orderDir}
                    onChange={(e) => setOrderDir(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500"
                >
                    <option value="asc">Ascendente ↑</option>
                    <option value="desc">Descendente ↓</option>
                </select>
            </div>

            <div className="w-48">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Categoría</label>
                <select 
                    value={idCategoria}
                    onChange={(e) => setIdCategoria(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500"
                >
                    <option value="">Todas</option>
                    {categorias.map(cat => (
                        <option key={cat.idCategoria} value={cat.idCategoria}>
                            {cat.nombre}
                        </option>
                    ))}
                </select>
            </div>
            {/* Selector de Marcas - NUEVO */}
            <div className="w-40">
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Marca</label>
                <select 
                    value={idMarca}
                    onChange={(e) => setIdMarca(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none cursor-pointer focus:ring-2 focus:ring-violet-500"
                >
                    <option value="">Todas</option>
                    {marcas.map(m => (
                        <option key={m.idMarca} value={m.idMarca}>{m.nombre}</option>
                    ))}
                </select>
            </div>

            <button 
                onClick={handleApply}
                className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-black transition-colors"
            >
                Filtrar
            </button>
            <button 
                    onClick={resetFiltros}
                    className="px-6 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                    Limpiar
                </button>
        </div>
    );
}