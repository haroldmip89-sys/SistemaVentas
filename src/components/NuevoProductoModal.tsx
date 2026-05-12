import { useState,useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { productoService } from "../services/productoService";
import { marcaService } from "../services/marcaService"; 
import { categoriaService } from "../services/categoriaService";
import type { ProductoForm } from "../types/producto";
import Swal from "sweetalert2";
import type { Marca } from "../types/marca";
import type { Categoria } from "../types/categoria";

interface Props {
    onClose: () => void;
    onSuccess: () => void;
}

export function NuevoProductoModal({ onClose, onSuccess }: Props) {
    const [preview, setPreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Estados para las opciones del servidor
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [todasCategorias, setTodasCategorias] = useState<Categoria[]>([]);

    const [form, setForm] = useState<ProductoForm>({
        nombre: '',
        descripcion: '',
        idMarca: 1, // O un valor por defecto válido
        precioVenta: 0,
        categorias: [],
        estado: true, // Por defecto activo al crear
        imagen: null
    });

    // Cargar marcas y categorías al montar el modal
    useEffect(() => {
        const cargarOpciones = async () => {
            try {
                const [resMarcas, resCats] = await Promise.all([
                    marcaService.getAll(), // Ajusta según tu API
                    categoriaService.getAll()
                ]);
                setMarcas(resMarcas);
                setTodasCategorias(resCats);
                
                // Seleccionar la primera marca por defecto si existe
                if (resMarcas.length > 0) {
                    setForm(prev => ({ ...prev, idMarca: resMarcas[0].idMarca }));
                }
            } catch (error) {
                console.error("Error cargando catálogos", error);
            }
        };
        cargarOpciones();
    }, []);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        // Manejo especial para números
        const finalValue = (type === 'number' || name === 'idMarca') ? Number(value) : value;
        
        setForm(prev => ({ ...prev, [name]: finalValue }));
    };

    // Lógica para las casillas de categorías
    const handleCategoryToggle = (id: number) => {
        setForm(prev => {
            const exists = prev.categorias.includes(id);
            if (exists) {
                return { ...prev, categorias: prev.categorias.filter(c => c !== id) };
            } else {
                return { ...prev, categorias: [...prev.categorias, id] };
            }
        });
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
        if (form.idMarca === 0) return Swal.fire("Error", "Debes seleccionar una marca", "error");
        // Validación básica
        if (form.precioVenta <= 0) {
            return Swal.fire("Atención", "El precio debe ser mayor a 0", "warning");
        }

        try {
            setIsSubmitting(true);
            await productoService.create(form); 

            Swal.fire({
                title: "¡Creado!",
                icon: "success",
                text: "Producto registrado exitosamente",
                confirmButtonColor: "#7c3aed",
            }).then(() => {
                onSuccess();
                onClose();
            });

        } catch (error) {
            Swal.fire({
                title: "Error",
                text: "No se pudo crear el producto",
                icon: "error",
                confirmButtonColor: "#ef4444"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                <div className="px-8 py-5 border-b flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-2xl font-black text-gray-800">Registrar Producto</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* COLUMNA IZQUIERDA: Datos */}
                    <div className="space-y-5">
                        <div>
                            <label className="text-xs font-black uppercase text-gray-400 mb-1 block">Información Principal</label>
                            <input
                                type="text"
                                name="nombre"
                                placeholder="Nombre del producto..."
                                value={form.nombre}
                                onChange={handleChange}
                                className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-violet-500 outline-none transition-all"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-black uppercase text-gray-400 mb-1 block">Precio (S/)</label>
                                <input
                                    type="number"
                                    name="precioVenta"
                                    step="0.01"
                                    value={form.precioVenta}
                                    onChange={handleChange}
                                    className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-violet-500 outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-black uppercase text-gray-400 mb-1 block">Marca</label>
                                <select
                                    name="idMarca"
                                    value={form.idMarca}
                                    onChange={handleChange}
                                    className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-violet-500 outline-none bg-white"
                                    required
                                >
                                    {marcas.map(m => (
                                        <option key={m.idMarca} value={m.idMarca}>{m.nombre}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-black uppercase text-gray-400 mb-1 block">Categorías</label>
                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-3 border-2 border-gray-50 rounded-xl bg-gray-50/30">
                                {todasCategorias.map(cat => (
                                    <label key={cat.idCategoria} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={form.categorias.includes(cat.idCategoria)}
                                            onChange={() => handleCategoryToggle(cat.idCategoria)}
                                            className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500"
                                        />
                                        <span className="text-sm text-gray-600 group-hover:text-violet-600 transition-colors">
                                            {cat.nombre}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: Multimedia */}
                    <div className="space-y-6 flex flex-col">
                        <div className="flex-1">
                            <label className="text-xs font-black uppercase text-gray-400 mb-2 block">Imagen de Portada</label>
                            <div className="mt-2 flex flex-col items-center p-6 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                                {preview ? (
                                    <img src={preview} alt="Preview" className="h-48 object-contain mb-4 rounded-lg shadow-sm" />
                                ) : (
                                    <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-sm">Click para subir imagen</span>
                                    </div>
                                )}
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleFileChange} 
                                    className="absolute inset-0 opacity-0 cursor-pointer" 
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                                        Cancelar
                            </button>
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="flex-[2] bg-violet-600 text-white rounded-2xl font-bold shadow-xl shadow-violet-200 hover:bg-violet-700 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Guardando...' : 'Guardar Producto'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}