import { useEffect, useState } from "react";
import { ventaService } from "../services/ventaService";
import { usuarioService } from "../services/usuarioService";
import { FiltrosConsultaHistorial } from "../components/FiltrosConsultaHistorial";
import { ModalDetalleMovimiento } from "../components/ModalDetalleMovimiento";
import type { MovimientoResponse, FiltrosConsulta } from "../types/venta";
import type { UsuarioDTO } from "../types/usuario";

export function HistorialCompras() {
    const [compras, setCompras] = useState<MovimientoResponse[]>([]);
    const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [compraSeleccionada, setCompraSeleccionada] = useState<MovimientoResponse | null>(null);

    const [filtros, setFiltros] = useState<FiltrosConsulta>({
        estado: '', fechaInicio: '', fechaFin: '', idUsuario: 0
    });

    const cargarDatos = async (f: FiltrosConsulta = filtros) => {
        setLoading(true);
        try {
            const [dataC, dataU] = await Promise.all([
                ventaService.getCompras(f),
                usuarioService.getAll()
            ]);
            setCompras(dataC);
            setUsuarios(dataU);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { cargarDatos(); }, []);

    return (
        <>
            <div className="mb-6">
                <h2 className="text-2xl font-black text-gray-800">Historial de Compras</h2>
                <p className="text-gray-500 font-medium">Visualiza las adquisiciones realizadas a proveedores</p>
            </div>

            <FiltrosConsultaHistorial
                params={filtros}
                usuarios={usuarios}
                onFilterChange={(nuevosFiltros) => {
                    setFiltros(nuevosFiltros);
                    cargarDatos(nuevosFiltros);
                }}
                tipo="Compra"
            />
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>
            ) : (
                <div className="mt-6 rounded-2xl shadow-sm border-gray-100 overflow-hidden animate-in fade-in duration-500">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">ID</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Fecha</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Proveedor</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Estado</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Total</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 bg-white">
                                {compras.map((c) => (
                                    <tr key={c.idCompra} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-700">#{c.idCompra}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(c.fechaCompra!).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-700">{c.proveedor}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${c.estado === 'ANULADA' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                                                }`}>
                                                {c.estado}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-black text-gray-800">
                                            S/ {c.total.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => setCompraSeleccionada(c)}
                                                className="text-violet-600 font-bold text-sm hover:text-violet-800"
                                            >
                                                Detalles
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {compras.length === 0 && !loading && (
                        <div className="p-12 text-center text-gray-400 font-medium">No hay compras que coincidan con los filtros.</div>
                    )}
                </div>
            )}
            {/* Modal para Compras (Idéntico al de ventas pero usando 'precioCompra') */}
            <ModalDetalleMovimiento
                movimiento={compraSeleccionada} // o compraSeleccionada
                onClose={() => setCompraSeleccionada(null)}
                tipo="Compra" // o "Venta"
            />
        </>
    );
}