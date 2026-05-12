import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { usePurchaseCart } from "../context/PurchaseCartContext";
import { ventaService } from "../services/ventaService";
import type { CrearCompraCommand, DetalleCompra } from "../types/venta";
import Swal from "sweetalert2";
import type { Proveedor } from "../types/proveedor";
import { proveedorService } from "../services/proveedorService";

export function ResumenCompra() {
    const { items, totalMoney, removeFromCart, updateCantidad, updatePrecio, clearCart } = usePurchaseCart();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [proveedores, setProveedores] = useState<Proveedor[]>([]);
    const [idProveedorSeleccionado, setIdProveedorSeleccionado] = useState<number>(0);

    const fetchProveedores = async () => {
        try {
            const data = await proveedorService.getAll();
            setProveedores(data);
            // Opcional: Seleccionar el primero por defecto si hay datos
            if (data.length > 0) setIdProveedorSeleccionado(data[0].idProveedor);
        } catch (error) {
            console.error("Error al obtener proveedores:", error);
        }
    };

    useEffect(() => {
        fetchProveedores();
    }, []);

    const finalizarCompra = async () => {
        if (items.length === 0) return;

        if (!user || !user.idUsuario) {
            Swal.fire("Error", "Sesión de usuario no válida", "error");
            return;
        }

        // Construcción del Command siguiendo la estructura del SP
        const command: CrearCompraCommand = {
            idProveedor: idProveedorSeleccionado,
            idUsuario: user.idUsuario,
            detalles: items.map((i): DetalleCompra => ({
                idProducto: i.idProducto,
                cantidad: i.cantidadCompra,
                precioCompra: i.nuevoPrecioCompra
            }))
        };

        console.log("📦 Payload para el SP de Compras:", command);

        try {
            // 1. Llamada real al servicio de C#
            const response = await ventaService.crearCompra(command);

            // 2. Alerta de éxito con SweetAlert2
            await Swal.fire({
                title: '¡Registro Exitoso!',
                text: `La compra #${response.idCompra} ha sido procesada.`,
                icon: 'success',
                confirmButtonColor: '#ea580c', // Naranja temático
                timer: 2500
            });

            // 3. Limpieza de estado y navegación
            clearCart();
            navigate("/productos");

        } catch (error: any) {
            console.error("❌ Error al registrar compra:", error);

            // Manejo de errores amigable
            Swal.fire({
                title: 'Error en el registro',
                text: error.response?.data?.message || 'No se pudo conectar con el servidor. Intente de nuevo.',
                icon: 'error',
                confirmButtonColor: '#d33'
            });
        }
    };

    return (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* LISTADO DE PRODUCTOS A COMPRAR */}
            <div className="md:col-span-2 space-y-4">
                <div className="flex justify-between items-end">
                    <h2 className="text-2xl font-bold text-gray-800">Resumen de Entrada (Compra)</h2>
                    <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-600 underline">
                        Vaciar lista
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="bg-white p-10 rounded-xl border border-dashed text-center text-gray-400">
                        No hay productos para la compra
                    </div>
                ) : (
                    items.map(item => {
                        // Validación de margen de ganancia
                        const sinMargen = item.nuevoPrecioCompra >= item.precioVenta;

                        return (
                            <div key={item.idProducto} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
                                <div className="flex items-center gap-4">
                                    {item.imagen && (
                                        <img src={`${import.meta.env.VITE_API_URL}${item.imagen}`} alt={item.nombre} className="w-12 h-12 object-cover rounded-lg" />
                                    )}
                                    <div>
                                        <p className="font-bold text-gray-700">{item.nombre}</p>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold">{item.marca}</p>

                                        <div className="flex flex-col mt-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400">Costo Unitario:</span>
                                                <input
                                                    type="number"
                                                    value={item.nuevoPrecioCompra}
                                                    onChange={(e) => updatePrecio(item.idProducto, parseFloat(e.target.value) || 0)}
                                                    className={`w-20 px-2 py-0.5 border rounded text-sm font-bold outline-none transition-colors ${sinMargen
                                                        ? "bg-red-50 border-red-500 text-red-600 focus:ring-1 focus:ring-red-500"
                                                        : "text-orange-600 border-gray-200 focus:ring-1 focus:ring-orange-500"
                                                        }`}
                                                />
                                            </div>
                                            {/* Mensaje de Alerta si el costo supera la venta */}
                                            {sinMargen && (
                                                <span className="text-[9px] text-red-500 font-bold mt-1 animate-pulse">
                                                    ⚠️ ¡EL COSTO SUPERA AL P. VENTA (S/ {item.precioVenta})!
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-gray-200 sm:border-none pt-2 sm:pt-0">
                                    {/* CONTROL DE CANTIDAD */}
                                    <div className="flex items-center gap-3 bg-orange-50 p-1 rounded-lg border border-orange-100">
                                        <button
                                            onClick={() => updateCantidad(item.idProducto, item.cantidadCompra - 1)}
                                            className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:bg-orange-100 text-orange-600 font-bold"
                                        >
                                            −
                                        </button>
                                        <span className="w-6 text-center font-bold text-gray-700">
                                            {item.cantidadCompra}
                                        </span>
                                        <button
                                            onClick={() => updateCantidad(item.idProducto, item.cantidadCompra + 1)}
                                            className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:bg-orange-100 text-orange-600 font-bold"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="text-right min-w-[100px]">
                                        <p className={`font-bold ${sinMargen ? "text-red-600" : "text-gray-800"}`}>
                                            S/ {(item.nuevoPrecioCompra * item.cantidadCompra).toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => removeFromCart(item.idProducto)}
                                            className="text-xs text-red-400 hover:underline"
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}

                <div className="mt-8">
                    <Link to="/nueva-compra" className="text-sm text-gray-500 hover:text-orange-600 transition flex items-center gap-2">
                        ← Añadir más productos
                    </Link>
                </div>
            </div>

            {/* PANEL DE PROVEEDOR Y TOTAL */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 h-fit space-y-4 shadow-sm">
                <h2 className="font-bold text-lg text-gray-700 mb-2">Datos de Compra</h2>

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Proveedor</label>
                    <select
                        value={idProveedorSeleccionado}
                        onChange={(e) => setIdProveedorSeleccionado(parseInt(e.target.value))}
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-700"
                    >
                        <option value={0} disabled>Seleccione un proveedor...</option>
                        {proveedores.map((p) => (
                            <option key={p.idProveedor} value={p.idProveedor}>
                                {p.razonSocial}
                            </option>
                        ))}
                    </select>
                </div>

                {/* NOTA NO EDITABLE REEMPLAZANDO EL TEXTAREA */}
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                    <p className="text-xs text-orange-600 font-medium mb-1">Importante:</p>
                    <p className="text-sm text-orange-700 font-medium text-center">
                        ⚠️ Revise los productos y sus precios unitarios antes de registrar la compra.
                    </p>
                </div>

                <div className="border-t border-gray-100 pt-6 mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-500 font-medium">Total: </span>
                        <span className="text-3xl font-black text-orange-600">S/ {totalMoney.toFixed(2)}</span>
                    </div>

                    <button
                        onClick={finalizarCompra}
                        disabled={items.length === 0}
                        className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-100 hover:bg-orange-700 active:scale-95 transition-all disabled:bg-gray-300 disabled:shadow-none"
                    >
                        Registrar Ingreso
                    </button>

                    <p className="text-[10px] text-center text-gray-400 mt-4">
                        Módulo de Abastecimiento - Inventario Actualizable
                    </p>
                </div>
            </div>
        </div>
    );
}