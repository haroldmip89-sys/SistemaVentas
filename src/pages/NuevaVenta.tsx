import { useCart } from "../context/CartContext";
import { FiltrosProducto } from "../components/FiltrosProducto";
import type { ProductosPagedResponse } from "../types/producto";
import { productoService } from "../services/productoService";
import { useState, useEffect } from "react";
import { Paginacion } from "../components/Paginacion";
import { Link } from "react-router-dom";
import { ProductoVentaCard } from "../components/ProductoVentaCard";
import { marcaService } from "../services/marcaService";
import { ShoppingCart } from "lucide-react";

export function NuevaVenta() {
    const [data, setData] = useState<ProductosPagedResponse | null>(null);
    const [marcasMap, setMarcasMap] = useState<Record<string, string>>({});
    // Extraemos totalItems para mostrar el conteo real de unidades en el badge
    const { addToCart, totalItems, cart } = useCart();
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const cargarColoresMarcas = async () => {
            try {
                const marcas = await marcaService.getAll();
                // Creamos un objeto { "Sony": "#003087", "Nintendo": "#E60012" }
                const mapa = marcas.reduce((acc, m) => ({
                    ...acc,
                    [m.nombre]: m.colorHex || "#6b7280"
                }), {});
                setMarcasMap(mapa);
            } catch (e) {
                console.error("Error cargando colores de marcas", e);
            }
        };
        cargarColoresMarcas();
    }, []);

    const [params, setParams] = useState({
        page: 1,
        pageSize: 12,
        search: undefined as string | undefined,
        idCategoria: undefined as number | undefined,
        orderBy: "nombre",
        orderDir: "asc",
        soloActivos: true, // Por defecto solo mostrar activos para la venta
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

    useEffect(() => {
        cargarProductos();
    }, [params]);

    const handleFilterChange = (nuevosFiltros: any) => {
        setParams(prev => ({ ...prev, ...nuevosFiltros, page: 1 })); // Reset a pág 1 al filtrar
    };

    const totalPaginas = data ? Math.ceil(data.total / data.pageSize) : 1;

    if (error) return (
        <div className="p-10 text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button onClick={cargarProductos} className="bg-gray-200 px-4 py-2 rounded">Reintentar</button>
        </div>
    );

    return (
        <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-black text-gray-800">Nueva Venta</h2>
                    <p className="text-gray-500">Catálogo visual para pedidos rápidos</p>
                </div>

                <Link
                    to="/resumen-venta"
                    className="relative bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-violet-200 flex items-center gap-3 group"
                >
                    {/* Icono con una pequeña animación al pasar el mouse */}
                    <ShoppingCart size={20} className="group-hover:scale-110 transition-transform" />

                    <span className="flex-1">Ver Carrito</span>

                    {/* Contador de items con mejor contraste */}
                    <span className="bg-white backdrop-blur-sm text-violet-600 px-2.5 py-0.5 rounded-full text-sm border border-white/30">
                        {totalItems}
                    </span>
                </Link>
            </div>

            <div className="mb-6">
                <FiltrosProducto params={params} onFilterChange={handleFilterChange} />
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
                    {data?.productos.map((p) => {
    // Calculamos si este producto ya está en el carrito y cuánto stock queda
    const itemEnCarrito = cart.find(item => item.idProducto === p.idProducto);
    const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.quantity : 0;
    const tieneStockDisponible = p.stockActual > cantidadEnCarrito;

    return (
        <ProductoVentaCard
            key={p.idProducto}
            producto={p}
            marcaColor={marcasMap[p.marca] || "#6b7280"}
            onAdd={(prod) => addToCart(prod, 1)}
            // PASA UNA PROP EXTRA PARA DESHABILITAR (Si tu ProductoVentaCard la soporta)
            disabled={!tieneStockDisponible} 
        />
    );
})}
                </div>
            )}

            <div className="mt-8 flex justify-center">
                <Paginacion page={params.page} totalPaginas={totalPaginas} loading={loading} onPageChange={(p) => setParams(prev => ({ ...prev, page: p }))} />
            </div>
        </>
    );
}