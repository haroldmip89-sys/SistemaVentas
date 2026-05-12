import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ventaService } from "../services/ventaService";
import type { MovimientoResponse } from "../types/venta";
import Swal from "sweetalert2";

interface PagoLocal {
    metodo: "EFECTIVO" | "TARJETA" | "YAPE";
    monto: number;
}

export function RegistroPago() {
    const { idVenta } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Estados
    const [venta, setVenta] = useState<MovimientoResponse | null>(location.state?.v || null);
    const [loading, setLoading] = useState(!venta);
    const [pagosRealizados, setPagosRealizados] = useState<PagoLocal[]>([]);
    const [montoIngresado, setMontoIngresado] = useState<number>(0);
    const [metodoSeleccionado, setMetodoSeleccionado] = useState<"EFECTIVO" | "TARJETA" | "YAPE">("EFECTIVO");

    // 1. Cargar datos de la venta si no vienen por state (Refresh de página)
    useEffect(() => {
    const cargarVenta = async () => {
        if (!idVenta) return;
        
        try {
            setLoading(true);
            const data = await ventaService.getVentaById(Number(idVenta));
            
            // 1. Validación de Seguridad: Si ya no está "REGISTRADA", no debe estar aquí
            // (Asumiendo que tus estados son REGISTRADA -> PAGADA)
            if (data.estado !== "REGISTRADA") {
                Swal.fire({
                    title: "Acceso restringido",
                    text: `Esta venta tiene estado: ${data.estado} y no puede ser editada.`,
                    icon: "warning",
                    confirmButtonColor: "#7c3aed"
                });
                navigate("/historial-ventas", { replace: true });
                return;
            }

            // 2. Seteo directo: ¡Ya no necesitas mapear nada!
            setVenta(data);

        } catch (error) {
            console.error("Error:", error);
            Swal.fire("Error", "No se pudo recuperar la información de la venta", "error");
            navigate("/historial-ventas");
        } finally {
            setLoading(false);
        }
    };

    // Solo cargamos si no tenemos la data por state de navegación
    if (!venta) {
        cargarVenta();
    }
}, [idVenta, venta, navigate]);

    // Cálculo de montos
    const totalVenta = venta?.total || 0;
    const acumulado = pagosRealizados.reduce((acc, p) => acc + p.monto, 0);
    const pendiente = Number((totalVenta - acumulado).toFixed(2));

    const agregarPagoAlListado = () => {
        if (montoIngresado <= 0) return;
        if (montoIngresado > pendiente) {
            Swal.fire("Error", `El monto excede los S/ ${pendiente} pendientes`, "error");
            return;
        }

        setPagosRealizados([...pagosRealizados, { metodo: metodoSeleccionado, monto: montoIngresado }]);
        setMontoIngresado(0);
    };

    const confirmarTransaccionFinal = async () => {
        try {
            Swal.showLoading();
            for (const pago of pagosRealizados) {
                await ventaService.registrarPago({
                    idVenta: Number(idVenta),
                    metodoPago: pago.metodo,
                    monto: pago.monto
                });
            }
            Swal.fire("Éxito", "Cobro completado y venta PAGADA", "success");
            navigate("/historial-ventas");
        } catch (error) {
            Swal.fire("Error", "Error al procesar el pago", "error");
        }
    };

    if (loading) return <div className="p-10 text-center font-bold text-violet-600 animate-pulse">Cargando datos de la venta...</div>;

    return (
        <div className="space-y-6">


            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* COLUMNA IZQUIERDA: DETALLES DE LA VENTA (2/3 del ancho en desktop) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* CABECERA RESUMEN */}
                    <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <span className="bg-violet-100 text-violet-600 text-xs font-black px-3 py-1 rounded-full uppercase">Esperando Pago</span>
                            <h2 className="text-3xl font-black text-gray-800">Venta #{idVenta}</h2>
                            <p className="text-gray-500 font-medium">Cliente: <span className="text-gray-800">{venta?.clienteNombre || 'Consumidor Final'}</span></p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 min-w-[200px] text-right">
                            <p className="text-xs font-bold text-gray-400 uppercase">Total de la Venta</p>
                            <p className="text-3xl font-black text-violet-600">S/ {totalVenta.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                            <h3 className="font-black text-gray-700 uppercase text-sm tracking-wider">Productos en esta venta</h3>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {venta?.detalles?.map((item, index) => {
                                const precioUnitario = Number((item as any).precio ?? (item as any).precioUnitario ?? 0);
                                return (
                                    <div key={index} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-500 font-bold">
                                                {item.cantidad}x
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800">{item.producto}</p>
                                                <p className="text-xs text-gray-400 font-medium">Precio Unit: S/ {precioUnitario.toFixed(2)}</p>
                                            </div>
                                        </div>
                                        <p className="font-black text-gray-700">S/ {(item.cantidad * precioUnitario).toFixed(2)}</p>
                                    </div>
                                );
                            })}

                            {(!venta?.detalles || venta.detalles.length === 0) && (
                                <p className="p-10 text-center text-gray-400 italic">No se encontraron detalles de productos.</p>
                            )}
                        </div>
                        <div className="p-6 bg-gray-50/50 border-t border-gray-50 flex justify-between items-center">
                            <span className="font-bold text-gray-500">Subtotal de artículos</span>
                            <span className="font-black text-xl text-gray-800">S/ {totalVenta.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA: PROCESO DE PAGO (1/3 del ancho) */}
                <div className="space-y-6">
                    {/* PASO 1: AGREGAR MONTO */}
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="font-black text-gray-700 uppercase text-sm flex items-center gap-2">
                            <span className="bg-violet-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span>
                            Registrar Pago
                        </h3>

                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Método</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {/* BOTÓN EFECTIVO */}
                                    <button
                                        onClick={() => setMetodoSeleccionado("EFECTIVO")}
                                        className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all
                ${metodoSeleccionado === "EFECTIVO"
                                                ? "bg-violet-50 border-violet-600 shadow-md"
                                                : "bg-gray-50 border-transparent hover:bg-gray-100 opacity-60 hover:opacity-100"}`}
                                    >
                                        <span className="text-2xl">💵</span>
                                        <span className={`text-[10px] font-black ${metodoSeleccionado === "EFECTIVO" ? "text-violet-700" : "text-gray-500"}`}>
                                            EFECTIVO
                                        </span>
                                    </button>

                                    {/* BOTÓN TARJETA */}
                                    <button
                                        onClick={() => setMetodoSeleccionado("TARJETA")}
                                        className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all
                ${metodoSeleccionado === "TARJETA"
                                                ? "bg-violet-50 border-violet-600 shadow-md"
                                                : "bg-gray-50 border-transparent hover:bg-gray-100 opacity-60 hover:opacity-100"}`}
                                    >
                                        <span className="text-2xl">💳</span>
                                        <span className={`text-[10px] font-black ${metodoSeleccionado === "TARJETA" ? "text-violet-700" : "text-gray-500"}`}>
                                            TARJETA
                                        </span>
                                    </button>

                                    {/* BOTÓN YAPE / PLIN */}
                                    <button
                                        onClick={() => setMetodoSeleccionado("YAPE")}
                                        className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all
                ${metodoSeleccionado === "YAPE"
                                                ? "bg-violet-50 border-violet-600 shadow-md"
                                                : "bg-gray-50 border-transparent hover:bg-gray-100 opacity-60 hover:opacity-100"}`}
                                    >
                                        <span className="text-2xl">📱</span>
                                        <span className={`text-[10px] font-black ${metodoSeleccionado === "YAPE" ? "text-violet-700" : "text-gray-500"}`}>
                                            YAPE / PLIN
                                        </span>
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Monto a Ingresar</label>
                                <input
                                    type="number"
                                    value={montoIngresado || ""}
                                    placeholder={`Disponible: S/ ${pendiente}`}
                                    onChange={(e) => setMontoIngresado(Number(e.target.value))}
                                    className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-violet-500 font-black text-lg"
                                />
                            </div>

                            <button
                                onClick={agregarPagoAlListado}
                                disabled={pendiente === 0 || montoIngresado <= 0}
                                className="w-full py-4 bg-violet-100 text-violet-700 rounded-2xl font-black hover:bg-violet-200 transition-all disabled:opacity-50 disabled:grayscale"
                            >
                                AGREGAR PAGO
                            </button>
                        </div>
                    </div>

                    {/* PASO 2: DESGLOSE Y FINALIZAR */}
                    <div className="bg-violet-900 p-6 rounded-3xl shadow-xl shadow-violet-200 space-y-4 text-white">
                        <h3 className="font-black opacity-60 uppercase text-sm flex items-center gap-2">
                            <span className="bg-white text-violet-900 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                            Resumen de Cobro
                        </h3>

                        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                            {pagosRealizados.map((p, i) => (
                                <div key={i} className="flex justify-between items-center bg-white/10 p-3 rounded-xl backdrop-blur-md border border-white/10">
                                    <span className="font-bold text-sm">{p.metodo}</span>
                                    <span className="font-black">S/ {p.monto.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-white/10 space-y-4">
                            <div className="flex justify-between items-center text-sm opacity-80">
                                <span>Por cobrar:</span>
                                <span className="font-black text-lg">S/ {pendiente.toFixed(2)}</span>
                            </div>

                            <button
                                onClick={confirmarTransaccionFinal}
                                disabled={pendiente > 0}
                                className="w-full py-4 bg-green-500 text-white rounded-2xl font-black shadow-lg hover:bg-green-400 transition-all disabled:bg-white/10 disabled:text-white/30"
                            >
                                FINALIZAR VENTA
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}