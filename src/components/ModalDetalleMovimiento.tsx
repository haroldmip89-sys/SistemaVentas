import type { MovimientoResponse } from "../types/venta";

interface Props {
    movimiento: MovimientoResponse | null;
    onClose: () => void;
    tipo: "Venta" | "Compra";
}

export function ModalDetalleMovimiento({ movimiento, onClose, tipo }: Props) {
    if (!movimiento) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            {/* Contenedor Principal con alto máximo y flex-col */}
            <div className="bg-white max-h-[90vh] rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden">

                {/* CABECERA (Siempre visible) */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">
                            Detalle de {tipo} #{movimiento.idVenta || movimiento.idCompra}
                        </h3>
                        <p className="text-sm text-gray-500">Realizada por: {movimiento.usuario}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all text-2xl"
                    >
                        &times;
                    </button>
                </div>

                {/* CUERPO CON SCROLL (Solo esta parte se desplaza) */}
                <div className="px-6 overflow-y-auto flex-1 custom-scrollbar">
                    <table className="w-full ">
                        <thead className="text-[10px] text-gray-400 uppercase font-black sticky top-0 bg-white">
                            <tr className="border-b border-gray-50">
                                <th className="py-2 text-left">Producto</th>
                                <th className="py-2 text-center">Cant.</th>
                                <th className="py-2 text-right">Precio</th>
                                <th className="py-2 text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {movimiento.detalles.map((d, i) => {
                                // Adaptamos para usar precioUnitario o precioCompra según el tipo
                                const precio = tipo === "Venta" ? d.precioUnitario : d.precioCompra;
                                return (
                                    <tr key={i} className="text-sm">
                                        <td className="py-3 text-gray-700 font-medium">{d.producto}</td>
                                        <td className="py-3 text-center text-gray-500">{d.cantidad}</td>
                                        <td className="py-3 text-right text-gray-500">S/ {precio?.toFixed(2)}</td>
                                        <td className="py-3 text-right font-bold text-gray-800">
                                            S/ {(d.cantidad * (precio || 0)).toFixed(2)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* PIE DE PÁGINA (Siempre visible al fondo) */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 shrink-0">
                    <div className="bg-violet-50 rounded-2xl p-4 flex justify-between items-center">
                        <span className="text-violet-700 font-black uppercase text-sm tracking-widest">Total Comprobante</span>
                        <span className="text-2xl font-black text-violet-700">S/ {movimiento.total.toFixed(2)}</span>
                    </div>
                    <div className="mt-6 bg-gray-50 text-right">
                        <button
                            onClick={onClose}
                            className="bg-gray-800 text-white px-8 py-2 rounded-xl font-bold"
                        >
                            Cerrar Ventana
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}