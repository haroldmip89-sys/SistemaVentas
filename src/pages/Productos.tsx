import { useEffect, useState } from "react";
import { productoService } from "../services/productoService";
import type { ProductosPagedResponse } from "../types/producto";
import { EditarProductoModal } from "../components/EditarProductoModal";
import { FiltrosProducto } from "../components/FiltrosProducto";
import { Paginacion } from "../components/Paginacion";
import Swal from "sweetalert2";
import { NuevoProductoModal } from "../components/NuevoProductoModal";

export function Productos() {
    const [data, setData] = useState<ProductosPagedResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [idEditar, setIdEditar] = useState<number | null>(null);
    const [showNuevo, setShowNuevo] = useState(false);

    const [params, setParams] = useState({
        page: 1,
        pageSize: 12,
        search: undefined as string | undefined,
        idCategoria: undefined as number | undefined,
        orderBy: "nombre",
        orderDir: "asc",
        soloActivos: false,
    });

    const cargarProductos = async () => {
        try {
            setLoading(true);
            const response = await productoService.getAllPaged(params);
            setData(response);
            setError(null);
        } catch (err) {
            setError("Error al conectar con la API de productos");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Un solo useEffect para cargar cuando cambien los parámetros
    useEffect(() => {
        cargarProductos();
    }, [params]);

    // RESTAURADO: Manejador de filtros
    const handleFilterChange = (nuevosFiltros: any) => {
        setParams(prev => ({ ...prev, ...nuevosFiltros, page: 1 }));
    };

    // CORREGIDO: Función para cambiar estado desde la tabla
    const handleToggleEstado = async (id: number, estadoActual: boolean) => {
        try {
            const nuevoEstado = !estadoActual;

            // Llamada al servicio (Asegúrate que el orden de parámetros sea correcto: id, estado)
            await productoService.changeEstado(id, nuevoEstado);

            Swal.fire({
                title: "¡Actualizado!",
                text: `El producto ahora está ${nuevoEstado ? 'Activo' : 'Inactivo'}`,
                icon: "success",
                timer: 1500,
                showConfirmButton: false
            });

            cargarProductos(); // Recarga la tabla para ver el cambio
        } catch (error) {
            Swal.fire({
                title: "Error",
                text: "No se pudo cambiar el estado",
                icon: "error",
                confirmButtonColor: "#ef4444"
            });
        }
    };

    // Cálculo del total de páginas para evitar errores si data es null
    const totalPaginas = data ? Math.ceil(data.total / data.pageSize) : 1;

    if (error) return <p className="text-red-500 text-center py-10">{error}</p>;

    return (
        <>
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-black text-gray-800">Catálogo de Productos</h2>
                    <p className="text-gray-500">
                        Mostrando <span className="font-bold text-violet-600">{data?.productos.length || 0}</span> de <span className="font-bold text-gray-800">{data?.total || 0}</span> resultados
                    </p>
                </div>
                <button className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2" onClick={() => setShowNuevo(true)}>
                    <span className="text-xl">+</span> Nuevo Producto
                </button>
            </header>

            <FiltrosProducto params={params} onFilterChange={handleFilterChange} />
            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>) : (
                <div className="mt-6 rounded-2xl shadow-sm border-gray-100 overflow-hidden animate-in fade-in duration-500">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase">Producto</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center">Stock</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase">Precio</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center">Estado</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr><td colSpan={5} className="p-10 text-center text-gray-400 animate-pulse">Cargando inventario...</td></tr>
                                ) : data?.productos.map((p) => (
                                    <tr key={p.idProducto} className="bg-white hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img src={`${import.meta.env.VITE_API_URL}${p.imagen}`} className="w-15 h-15 object-cover rounded-lg" alt="" />
                                                <div>
                                                    <p className="font-bold text-gray-800">{p.nombre}</p>
                                                    <p className="text-[10px] text-gray-400 uppercase font-bold">{p.marca}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-bold ${p.stockActual < 5 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                                                {p.stockActual}
                                            </span>
                                        </td>
                                        <td className="p-4 font-bold text-gray-700">S/{p.precioVenta.toFixed(2)}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center">
                                                <button
                                                    onClick={() => handleToggleEstado(p.idProducto, p.estado)}
                                                    className={`
                                                    relative inline-flex h-6 w-11 items-center rounded-full 
                                                    transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2
                                                    ${p.estado ? 'bg-green-500' : 'bg-gray-300'}
                                                `}
                                                    title={p.estado ? 'Desactivar producto' : 'Activar producto'}
                                                >
                                                    <span className="sr-only">Cambiar estado</span>
                                                    <span
                                                        className={`
                                                        inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                                                        ${p.estado ? 'translate-x-6' : 'translate-x-1'}
                                                    `}
                                                    />
                                                </button>
                                            </div>
                                            <span className={`block text-[9px] font-bold uppercase mt-1 ${p.estado ? 'text-green-600' : 'text-gray-400'}`}>
                                                {p.estado ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right space-x-2">
                                            <button
                                                onClick={() => setIdEditar(p.idProducto)}
                                                className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                                                title="Editar"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            < div className="mt-6 flex justify-center">
                <Paginacion page={params.page} totalPaginas={totalPaginas} loading={loading} onPageChange={(p) => setParams(prev => ({ ...prev, page: p }))} />
            </div>

            {
                idEditar && (
                    <EditarProductoModal id={idEditar} onClose={() => setIdEditar(null)} onSuccess={cargarProductos} />
                )
            }
            {showNuevo && (
                <NuevoProductoModal
                    onClose={() => setShowNuevo(false)}
                    onSuccess={cargarProductos}
                />
            )}
        </>
    );
}