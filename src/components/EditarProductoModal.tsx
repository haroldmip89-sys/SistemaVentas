import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { productoService } from "../services/productoService";
import type { ProductoForm } from "../types/producto";
import Swal from "sweetalert2";

interface Props {
    id: number;
    onClose: () => void;
    onSuccess: () => void; // Para recargar la lista al terminar
}

export function EditarProductoModal({ id, onClose, onSuccess }: Props) {
    const [loading, setLoading] = useState(true);
    const [preview, setPreview] = useState<string | null>(null);
    const [form, setForm] = useState<ProductoForm>({
        nombre: '',
        descripcion: '',
        idMarca: 0,
        precioVenta: 0,
        categorias: [],
        estado: false,
        imagen: null
    });

    useEffect(() => {
        const cargarProducto = async () => {
            try {
                const p = await productoService.getById(id);
                setForm({
                    nombre: p.nombre,
                    descripcion: p.descripcion || '',
                    idMarca: p.idMarca,
                    precioVenta: p.precioVenta,
                    categorias: p.categorias.map(c => c.idCategoria),
                    estado: p.estado,
                    imagen: null
                });
                if (p.imagen) setPreview(`${import.meta.env.VITE_API_URL}${p.imagen}`);
            } catch (error) {
                console.error("Error al cargar producto", error);
            } finally {
                setLoading(false);
            }
        };
        cargarProducto();
    }, [id]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        // Verificamos si es un checkbox
        const val = type === 'checkbox' 
            ? (e.target as HTMLInputElement).checked 
            : value;
        setForm(prev => ({ ...prev, [name]: val }));
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setForm(prev => ({ ...prev, imagen: file }));
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            // 1. Actualizar datos generales (PUT)
        await productoService.update(id, form); 
            // 2. Actualizar estado (PATCH)
        //await productoService.changeEstado(id, form.estado);
            Swal.fire({
                title: "¡Éxito!",
                icon: "success",
                text: "Producto actualizado correctamente",
                confirmButtonColor: "#7c3aed", // Un color violeta para que combine con tu UI
            }).then((result) => {
                // 2. Solo cuando el usuario cierra la alerta, ejecutamos el cierre del modal
                if (result.isConfirmed || result.isDismissed) {
                    onSuccess(); // Recarga la lista
                    onClose();   // Cierra el modal
                }
            });

        } catch (error) {
            Swal.fire({
                title: "Error",
                text: "No se pudo actualizar el producto",
                icon: "error",
                confirmButtonColor: "#ef4444"
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header del Modal */}
                <div className="px-8 py-4 border-b flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800">Editar Producto #{id}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <div className="p-8">
                    {loading ? (
                        <div className="py-10 text-center">Cargando datos...</div>
                    ) : (
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Nombre</label>
                                    <input
                                        type="text"
                                        name="nombre"
                                        value={form.nombre}
                                        onChange={handleChange}
                                        className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-violet-500 outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Precio de Venta</label>
                                    <input
                                        type="number"
                                        name="precioVenta"
                                        value={form.precioVenta}
                                        onChange={handleChange}
                                        className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-violet-500 outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Descripción</label>
                                    <textarea
                                        name="descripcion"
                                        value={form.descripcion}
                                        onChange={handleChange}
                                        rows={4}
                                        className="w-full mt-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-violet-500 outline-none"
                                    />
                                </div>
                                {/* <div>
                                    <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            name="estado" // Nombre correcto
                                            checked={form.estado} // Usamos checked en lugar de value
                                            onChange={handleChange}
                                            className="w-5 h-5 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                                        />
                                        <span className="text-sm font-medium text-gray-700">Producto Activo</span>
                                        
                                    </label>
                                    <p className="text-xs text-gray-400 ml-8">
                                        Si se desactiva, no aparecerá en el catálogo de ventas.
                                    </p>
                                </div> */}
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-medium text-gray-700">Imagen del Producto</label>
                                <div className="mt-2 flex flex-col items-center p-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="h-40 object-contain mb-2 rounded-lg" />
                                    ) : (
                                        <div className="h-40 flex items-center text-gray-400">Sin imagen</div>
                                    )}
                                    <input type="file" onChange={handleFileChange} className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 cursor-pointer" />
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                                        Cancelar
                                    </button>
                                    <button type="submit" className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700 shadow-lg shadow-violet-200 transition-all">
                                        Guardar Cambios
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}