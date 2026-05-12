import { useCart } from "../context/CartContext";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CrearVentaCommand, DetalleVenta, MovimientoResponse } from "../types/venta";
import { useAuth } from "../hooks/useAuth";
import Swal from "sweetalert2";
import { ventaService } from "../services/ventaService";

export function ResumenVenta() {
    const { cart, totalMoney, increase, decrease, removeItem, clearCart } = useCart();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [cliente, setCliente] = useState({
        nombre: "",
        documento: "",
        email: "",
        comprobante: "BOLETA"
    });

    const finalizarVenta = async () => {
        if (cart.length === 0) return alert("El carrito está vacío");
        // --- VALIDACIÓN DE COMPROBANTE ---
        const isFactura = cliente.comprobante === "FACTURA";

        if (isFactura) {
            if (!cliente.nombre.trim()) {
                return Swal.fire("Atención", "La Razón Social es obligatoria para Facturas", "warning");
            }
            if (cliente.documento.length !== 11) {
                return Swal.fire("Atención", "El RUC debe tener 11 dígitos", "warning");
            }
        } else {
            // Validación opcional para Boleta si el usuario empezó a escribir un DNI
            if (cliente.documento && cliente.documento.length !== 8) {
                return Swal.fire("Atención", "El DNI debe tener 8 dígitos", "warning");
            }
        }

        if (!user || !user.idUsuario) {
            Swal.fire("Error", "Sesión de usuario no válida", "error");
            return;
        }

        const command: CrearVentaCommand = {
            idUsuario: user.idUsuario,
            comprobante: cliente.comprobante,
            tipoDocumento: cliente.comprobante === "FACTURA" ? "RUC" : (cliente.documento ? "DNI" : undefined),
            numeroDocumento: cliente.documento || undefined,
            clienteNombre: cliente.nombre || "Cliente General",
            clienteEmail: cliente.email || undefined,
            detalles: cart.map((item): DetalleVenta => ({
                idProducto: item.idProducto,
                cantidad: item.quantity
            }))
        };

        try {
            Swal.fire({ title: 'Procesando venta...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

            // 1. Creamos la venta en el servidor
            const response = await ventaService.crearVenta(command);

            // 2. Preparamos el objeto para que coincida exactamente con la interfaz MovimientoResponse
            // Esto asegura que RegistroPago lo entienda de inmediato
            const ventaParaNavegar: MovimientoResponse = {
                idVenta: response.idVenta,
                clienteNombre: command.clienteNombre || "Cliente General",
                total: totalMoney,
                estado: "PENDIENTE",
                detalles: cart.map(item => ({
                    idProducto: item.idProducto,
                    producto: item.nombre,
                    cantidad: item.quantity,
                    precioUnitario: item.precioVenta
                }))
            };

            const result = await Swal.fire({
                title: "¡Venta Registrada!",
                text: `Venta #${response.idVenta} creada con éxito. ¿Deseas proceder al registro del pago ahora?`,
                icon: "success", // Cambiado a success porque ya se guardó
                showCancelButton: true,
                confirmButtonColor: "#7c3aed",
                cancelButtonColor: "#94a3b8",
                confirmButtonText: "Sí, cobrar ahora",
                cancelButtonText: "Después",
                allowOutsideClick: false
            });

            clearCart();

            if (result.isConfirmed) {
                // 3. PASAMOS EL STATE: Igual que haces en el Historial
                navigate(`/registro-pago/${response.idVenta}`, {
                    state: { v: ventaParaNavegar }
                });
            } else {
                navigate("/historial-ventas");
            }
        } catch (error) {
            Swal.fire("Error", "No se pudo registrar la venta", "error");
        }
    };

    return (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* LISTADO DEL CARRITO */}
            <div className="md:col-span-2 space-y-4">
                <div className="flex justify-between items-end">
                    <h2 className="text-2xl font-bold text-gray-800">Resumen de Venta</h2>
                    <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-600 underline">
                        Vaciar carrito
                    </button>
                </div>

                {cart.length === 0 ? (
                    <div className="bg-white p-10 rounded-xl border border-dashed text-center text-gray-400">
                        No hay productos seleccionados
                    </div>
                ) : (
                    cart.map(item => (
                        <div key={item.idProducto} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
                            <div className="flex items-center gap-4">
                                {item.imagen && (
                                    <img src={`${import.meta.env.VITE_API_URL}${item.imagen}`} alt={item.nombre} className="w-12 h-12 object-cover rounded-lg" />
                                )}
                                <div>
                                    <p className="font-bold text-gray-700">{item.nombre}</p>
                                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">{item.marca}</p>
                                    <p className="text-sm font-semibold text-violet-600">S/{item.precioVenta}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-gray-200 sm:border-none pt-2 sm:pt-0">
                                {/* BOTONES DE CANTIDAD */}
                                <div className="flex items-center gap-3 bg-violet-50 p-1 rounded-xl border border-gray-100">
                                    <button
                                        onClick={() => decrease(item.idProducto)}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-gray-100 active:scale-90 transition-all text-violet-600"
                                    >
                                        −
                                    </button>
                                    <span className="w-8 text-center font-bold text-gray-700 text-sm">
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => increase(item.idProducto)}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm hover:bg-gray-100 active:scale-90 transition-all text-violet-600"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="text-right min-w-[100px]">
                                    <p className="font-bold text-gray-800">S/{(item.precioVenta * item.quantity).toFixed(2)}</p>
                                    <button
                                        onClick={() => removeItem(item.idProducto)}
                                        className="text-xs text-red-400 hover:underline"
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
                {/* VOLVER */}
                <div className="mt-8">
                    <Link
                        to="/nueva-venta"
                        className="text-sm text-gray-500 hover:text-norkys-verde transition"
                    >
                        ← Volver al listado
                    </Link>
                </div>
            </div>

            {/* FORMULARIO CLIENTE Y TOTAL */}
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 h-fit space-y-4">
                <h2 className="font-bold text-lg text-gray-700 mb-2">Datos de Facturación</h2>

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Tipo Comprobante</label>
                    <select
                        value={cliente.comprobante}
                        onChange={e => setCliente({ ...cliente, comprobante: e.target.value })}
                        className="w-full p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500"
                    >
                        <option value="BOLETA">Boleta</option>
                        <option value="FACTURA">Factura (RUC)</option>
                    </select>
                </div>

                <div>
                    {/*si se escoge factura, el input se vuelve obligatorio */}
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Nombre / Razón Social</label>
                    <input
                        type="text"
                        value={cliente.nombre}
                        placeholder="Ej. Juan Perez"
                        className="w-full p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500"
                        onChange={e => setCliente({ ...cliente, nombre: e.target.value })}
                    />
                </div>

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Documento (DNI/RUC)</label>
                    {/*si es dni son 8 digitos(opcional), si es ruc son 11(obligatorio) */}
                    <input
                        type="text"
                        maxLength={cliente.comprobante === "FACTURA" ? 11 : 8}
                        placeholder="Número de documento"
                        className="w-full p-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500"
                        onChange={e => {
                            const val = e.target.value.replace(/\D/g, ''); // Solo números
                            setCliente({ ...cliente, documento: val });
                        }}
                    />
                </div>

                <div className="border-t border-gray-200 pt-6 mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-500 font-medium">Total a pagar:</span>
                        <span className="text-3xl font-black text-violet-700">S/{totalMoney.toFixed(2)}</span>
                    </div>

                    <button
                        onClick={finalizarVenta}
                        disabled={cart.length === 0}
                        className="w-full bg-violet-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-violet-200 hover:bg-violet-700 active:scale-95 transition-all disabled:bg-gray-300 disabled:shadow-none"
                    >
                        Confirmar Venta
                    </button>

                    <p className="text-[10px] text-center text-gray-400 mt-4">
                        Casa del Play POS System - Módulo de Ventas
                    </p>
                </div>

            </div>

        </div>
    );
}