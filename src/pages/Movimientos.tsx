import { useEffect, useState } from "react";
import { movimientoService } from "../services/movimientoService";
import type { MovimientosPagedResponse, MovimientoParams } from "../types/movimiento";
import { FiltrosMovimiento } from "../components/FiltrosMovimiento";
import { Paginacion } from "../components/Paginacion";

export function Movimientos() {
    const [data, setData] = useState<MovimientosPagedResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [params, setParams] = useState<MovimientoParams>({
        page: 1,
        pageSize: 12
    });

    const cargarMovimientos = async () => {
        try {
            setLoading(true);
            const res = await movimientoService.getAllPaged(params);
            setData(res);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarMovimientos();
    }, [params]);

    const totalPaginas = data ? Math.ceil(data.total / data.pageSize) : 1;

    return (
        <>
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Movimientos de Stock</h1>
                    <p className="text-gray-500">
                        Mostrando {data?.movimientos.length || 0} de {data?.total || 0} resultados
                    </p>
                </div>

                {/* USANDO EL COMPONENTE REUTILIZABLE */}
                <Paginacion
                    page={params.page || 1}
                    totalPaginas={totalPaginas}
                    loading={loading}
                    onPageChange={(newPage) => setParams(p => ({ ...p, page: newPage }))}
                />
            </header>

            <FiltrosMovimiento params={params} onFilterChange={(f) => setParams(prev => ({ ...prev, ...f }))} />
            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>) : (
                <div className="rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-500">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 text-sm text-gray-700">
                            <tr>
                                <th className="p-4 text-xs font-bold text-gray-500 uppercase">Fecha</th>
                                <th className="p-4 text-xs font-bold text-gray-500 uppercase">Producto</th>
                                <th className="p-4 text-xs font-bold text-gray-500 uppercase">Tipo</th>
                                <th className="p-4 text-xs font-bold text-gray-500 uppercase">Origen</th>
                                <th className="p-4 text-xs font-bold text-gray-500 uppercase text-right">Cantidad</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {loading ? (
                                <tr><td colSpan={5} className="p-10 text-center text-gray-400">Cargando movimientos...</td></tr>
                            ) : data?.movimientos.map(m => (
                                <tr key={m.idMovimiento} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 text-sm text-gray-600">
                                        {new Date(m.fecha).toLocaleString()}
                                    </td>
                                    <td className="p-4 text-sm font-semibold text-gray-800">{m.producto}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${m.tipo === 'ENTRADA' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {m.tipo}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-gray-500">{m.origen}</td>
                                    <td className={`p-4 text-sm font-bold text-right ${m.tipo === 'ENTRADA' ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                        {m.tipo === 'ENTRADA' ? '+' : '-'}{m.cantidad}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}