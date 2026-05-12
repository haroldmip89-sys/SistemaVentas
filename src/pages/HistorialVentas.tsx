import { useEffect, useState } from "react";
import { ventaService } from "../services/ventaService";
import { usuarioService } from "../services/usuarioService";
import { type MovimientoResponse, type FiltrosConsulta, ESTADOS_VENTA } from "../types/venta";
import type { UsuarioDTO } from "../types/usuario";
import { FiltrosConsultaHistorial } from "../components/FiltrosConsultaHistorial";
import { ModalDetalleMovimiento } from "../components/ModalDetalleMovimiento";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import type { EstadoVentaType } from "../types/venta";

export function HistorialVentas() {
    const [ventas, setVentas] = useState<MovimientoResponse[]>([]);
    const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [ventaSeleccionada, setVentaSeleccionada] = useState<MovimientoResponse | null>(null);

    const MAPA_PERMISOS = {
        [ESTADOS_VENTA.REGISTRADA]: { canCobrar: true, canEmitir: false, canAnular: true },
        [ESTADOS_VENTA.PAGADA]: { canCobrar: false, canEmitir: true, canAnular: true },
        [ESTADOS_VENTA.ANULADA]: { canCobrar: false, canEmitir: false, canAnular: false },
    };

    const [filtros, setFiltros] = useState<FiltrosConsulta>({
        estado: '', fechaInicio: '', fechaFin: '', idUsuario: 0
    });

    const cargarDatos = async (f: FiltrosConsulta = filtros) => {
        setLoading(true);
        try {
            const [dataVentas, dataUsuarios] = await Promise.all([
                ventaService.getVentas(f),
                usuarioService.getAll()
            ]);
            setVentas(dataVentas);
            setUsuarios(dataUsuarios);
        } catch (error) {
            console.error("Error", error);
        } finally {
            setLoading(false);
        }
    };
    // Dentro de tu componente de Historial (ej. HistorialVentas.tsx)

    const handleAnular = async (id?: number) => {
        if (id === undefined) {
            Swal.fire('Error', 'ID de venta inválido', 'error');
            return;
        }

        const result = await Swal.fire({
            title: '¿Anular Venta?',
            text: "El stock regresará al inventario y el pago se cancelará.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444', // Rojo
            confirmButtonText: 'Sí, anular venta'
        });

        if (result.isConfirmed) {
            try {
                await ventaService.anularVenta(id);
                Swal.fire('Anulada', 'La venta ha sido anulada correctamente', 'success');
                cargarDatos(); // Refrescar lista
            } catch (error: any) {
                Swal.fire('Error', error.response?.data?.message || 'No se pudo anular', 'error');
            }
        }
    };

    // Cambiamos el tipo a MovimientoResponse

    // 1. EMITIR: Ahora simplificado (ya no pide serie/número)
    const handleEmitirComprobante = async (venta: MovimientoResponse) => {
        if (!venta.idVenta) return;

        const { value: email } = await Swal.fire({
            title: `Emitir ${venta.comprobante}`,
            text: `Se generará el correlativo automático para esta ${(venta.comprobante ?? 'Comprobante').toLowerCase()}.`,
            input: 'email',
            inputLabel: 'Correo de envío (opcional)',
            inputValue: venta.email || '',
            inputPlaceholder: 'cliente@ejemplo.com',
            showCancelButton: true,
            confirmButtonText: 'Generar Comprobante',
            confirmButtonColor: '#10b981', // Verde esmeralda
        });

        // Si el usuario confirma (aunque el email sea vacío, permitimos emitir)
        if (email !== undefined) {
            try {
                setLoading(true);
                await ventaService.emitirComprobante({
                    idVenta: venta.idVenta,
                    email: email || undefined // Si está vacío, mandamos undefined
                });

                await Swal.fire('Éxito', 'Comprobante generado y guardado.', 'success');
                cargarDatos(); // Recargamos para que aparezca el botón "Reenviar"
            } catch (error: any) {
                Swal.fire('Error', error.response?.data || 'Error al emitir', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    // 2. REENVIAR: Usa el PATCH del backend
    const handleReenviar = async (venta: MovimientoResponse) => {
        if (!venta.idVenta) return;
        let emailSugerido = venta.email || '';
        try {
            // 2. Buscamos el historial ANTES de mostrar el SweetAlert
            const historial = await ventaService.getComprobantes('ENVIADO');
            const registroPrevio = historial.find(c => c.idVenta === venta.idVenta);

            if (registroPrevio?.emailDestino) {
                emailSugerido = registroPrevio.emailDestino;
            }
        } catch (error) {
            console.error("Error al recuperar correo previo", error);
        } finally {
            setLoading(false);
        }

        const { value: nuevoEmail } = await Swal.fire({
            title: 'Reenviar Comprobante',
            text: `Se enviará el comprobante ${venta.numeroComprobante} a:`,
            input: 'email',
            inputValue: emailSugerido,
            inputPlaceholder: 'correo@ejemplo.com',
            showCancelButton: true,
            confirmButtonText: 'Enviar ahora',
            confirmButtonColor: '#3b82f6', // Azul
            inputValidator: (value) => {
                if (!value) return '¡El correo es obligatorio para el reenvío!';
                return null;
            }
        });

        if (nuevoEmail) {
            try {
                // IMPORTANTE: Tu interfaz espera un objeto con { idVenta, email }
                const res = await ventaService.reenviarComprobante({
                    idVenta: venta.idVenta,
                    email: nuevoEmail
                });
                Swal.fire('¡Enviado!', res.message, 'success');
            } catch (error: any) {
                Swal.fire('Error', error.response?.data?.message || 'No se pudo reenviar', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    useEffect(() => { cargarDatos(); }, []);

    return (
        <>
            <div className="mb-6">
                <h2 className="text-2xl font-black text-gray-800">Historial de Ventas</h2>
                <p className="text-gray-500 font-medium">Gestión de ingresos y comprobantes emitidos</p>
            </div>

            <FiltrosConsultaHistorial
                params={filtros}
                usuarios={usuarios}
                tipo="Venta"
                onFilterChange={(nuevosFiltros) => {
                    setFiltros(nuevosFiltros);
                    cargarDatos(nuevosFiltros);
                }}
            />
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>
            ) : (
                <div className="mt-6 rounded-2xl shadow-sm border-gray-100 overflow-hidden animate-in fade-in duration-500">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[800px]">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">ID</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Fecha</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Cliente</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">Estado</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase text-right">Total</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 bg-white">
                                {ventas.map((v) => {
                                    // Obtenemos los permisos basados en el estado de la venta actual
                                    const permisos = MAPA_PERMISOS[v.estado as EstadoVentaType] || {
                                        canCobrar: false, canEmitir: false, canAnular: false
                                    };

                                    return (
                                        <tr key={v.idVenta} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-700">#{v.idVenta}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(v.fechaVenta!).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-700">{v.clienteNombre}</td>

                                            {/* Badge de Estado */}
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${v.estado === ESTADOS_VENTA.PAGADA ? 'bg-green-100 text-green-700' :
                                                    v.estado === ESTADOS_VENTA.ANULADA ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {v.estado}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-right font-black text-gray-800">S/ {v.total.toFixed(2)}</td>

                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">

                                                    {/* 1. DETALLE */}
                                                    <button
                                                        onClick={() => setVentaSeleccionada(v)}
                                                        className="text-violet-600 font-bold text-xs hover:underline px-2"
                                                    >
                                                        Detalle
                                                    </button>

                                                    {/* 2. COBRAR */}
                                                    <button
                                                        onClick={() => navigate(`/registro-pago/${v.idVenta}`, { state: { v } })}
                                                        disabled={!permisos.canCobrar}
                                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${permisos.canCobrar
                                                            ? 'bg-green-500 text-white hover:bg-green-700 shadow-md shadow-green-100'
                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        Cobrar
                                                    </button>

                                                    {/* 3. EMITIR / REENVIAR */}
                                                    <button
                                                        onClick={() => v.numeroComprobante ? handleReenviar(v) : handleEmitirComprobante(v)}
                                                        disabled={!permisos.canEmitir}
                                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${permisos.canEmitir
                                                            ? (v.numeroComprobante
                                                                ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-md shadow-blue-100'
                                                                : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-100')
                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        {v.numeroComprobante ? 'Reenviar' : 'Emitir'}
                                                    </button>

                                                    {/* 4. ANULAR */}
                                                    <button
                                                        onClick={() => handleAnular(v.idVenta)}
                                                        disabled={!permisos.canAnular}
                                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${permisos.canAnular
                                                            ? 'bg-white text-red-500 border border-red-200 hover:bg-red-50'
                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed border-transparent'
                                                            }`}
                                                    >
                                                        Anular
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {ventas.length === 0 && !loading && (
                            <div className="p-12 text-center text-gray-400 font-medium">No hay ventas que coincidan con los filtros.</div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL CON LÍMITE DE ALTURA Y SCROLL */}
            <ModalDetalleMovimiento
                movimiento={ventaSeleccionada} // o compraSeleccionada
                onClose={() => setVentaSeleccionada(null)}
                tipo="Venta" // o "Compra"
            />
        </>
    );
}