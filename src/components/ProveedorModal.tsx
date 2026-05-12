import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { proveedorService } from "../services/proveedorService";
import type { ProveedorCommand } from "../types/proveedor";
import Swal from "sweetalert2";

interface Props {
    id?: number; // Opcional: si existe, es edición. Si no, es creación.
    onClose: () => void;
    onSuccess: () => void;
}

export function ProveedorModal({ id, onClose, onSuccess }: Props) {
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState<ProveedorCommand>({
        razonSocial: '',
        ruc: '',
        telefono: '',
        email: ''
    });

    useEffect(() => {
        if (id) {
            const cargarProveedor = async () => {
                try {
                    setLoading(true);
                    const p = await proveedorService.getById(id);
                    setForm({
                        razonSocial: p.razonSocial,
                        ruc: p.ruc,
                        telefono: p.telefono || '',
                        email: p.email || ''
                    });
                } catch (error) {
                    console.error("Error al cargar proveedor", error);
                    Swal.fire("Error", "No se pudo obtener la información", "error");
                    onClose();
                } finally {
                    setLoading(false);
                }
            };
            cargarProveedor();
        }
    }, [id]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            if (id) {
                await proveedorService.update(id, form);
            } else {
                await proveedorService.create(form);
            }

            Swal.fire({
                title: "¡Éxito!",
                text: `Proveedor ${id ? 'actualizado' : 'registrado'} correctamente`,
                icon: "success",
                confirmButtonColor: "#7c3aed",
            }).then(() => {
                onSuccess();
                onClose();
            });

        } catch (error) {
            Swal.fire("Error", "Ocurrió un problema al guardar", "error");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                
                {/* Header */}
                <div className="px-8 py-4 border-b flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter">
                        {id ? `Editar Proveedor #${id}` : 'Nuevo Proveedor'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-light">&times;</button>
                </div>

                <div className="p-8">
                    {loading ? (
                        <div className="py-10 text-center animate-pulse text-violet-600 font-bold">Cargando datos...</div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">Razón Social</label>
                                <input
                                    type="text"
                                    name="razonSocial"
                                    value={form.razonSocial}
                                    onChange={handleChange}
                                    placeholder="Ej. Distribuidora Gamer SAC"
                                    className="w-full mt-1 border-gray-100 bg-gray-50 rounded-xl p-3 focus:ring-2 focus:ring-violet-500 outline-none font-bold text-gray-700 transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">RUC (11 dígitos)</label>
                                <input
                                    type="text"
                                    name="ruc"
                                    value={form.ruc}
                                    onChange={handleChange}
                                    maxLength={11}
                                    placeholder="20XXXXXXXXX"
                                    className="w-full mt-1 border-gray-100 bg-gray-50 rounded-xl p-3 focus:ring-2 focus:ring-violet-500 outline-none font-bold text-gray-700 transition-all"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">Teléfono</label>
                                    <input
                                        type="text"
                                        name="telefono"
                                        value={form.telefono}
                                        onChange={handleChange}
                                        className="w-full mt-1 border-gray-100 bg-gray-50 rounded-xl p-3 focus:ring-2 focus:ring-violet-500 outline-none font-bold text-gray-700 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        className="w-full mt-1 border-gray-100 bg-gray-50 rounded-xl p-3 focus:ring-2 focus:ring-violet-500 outline-none font-bold text-gray-700 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button 
                                    type="button" 
                                    onClick={onClose} 
                                    className="flex-1 px-4 py-3 border border-gray-200 text-gray-500 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 px-4 py-3 bg-violet-600 text-white rounded-xl font-black hover:bg-violet-700 shadow-lg shadow-violet-100 transition-all active:scale-95"
                                >
                                    {id ? 'Guardar Cambios' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}