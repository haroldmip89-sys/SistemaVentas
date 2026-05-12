import { useEffect, useState } from "react";
import { categoriaService } from "../services/categoriaService";
import type { Categoria } from "../types/categoria";
import { TableGeneric } from "../components/TableGeneric";
import { ModalEntity } from "../components/ModalEntity";

export function Categorias() {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [seleccionado, setSeleccionado] = useState<Categoria | null>(null);
    const columnasCategorias = [
        {
            header: 'Nombre',
            key: 'nombre',
            render: (m: Categoria) => (
                <div className="flex items-center gap-3">
                    <div
                        className="w-3 h-3 rounded-full border border-black/5 shadow-sm"
                        style={{ backgroundColor: m.colorHex || '#cbd5e1' }}
                    />
                    <span className="font-bold text-gray-700">{m.nombre}</span>
                </div>
            )
        },
        {
            header: 'Descripción',
            key: 'descripcion',
            render: (m: Categoria) => (
                <span className="text-sm text-gray-500">{m.descripcion || '---'}</span>
            )
        },
        {
            header: 'Estado',
            key: 'estado',
            render: (m: Categoria) => (
                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${m.estado ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {m.estado ? 'ACTIVO' : 'INACTIVO'}
                </span>
            )
        }
    ];

    const cargarCategorias = async () => {
        try {
            setLoading(true);
            const data = await categoriaService.getAll();
            setCategorias(data);
        } catch (error) {
            console.error("Error al cargar categorías", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarCategorias();
    }, []);

    const handleToggle = async (id: number, estadoActual: boolean) => {
        try {
            await categoriaService.changeEstado(id, !estadoActual);
            cargarCategorias();
        } catch (error) {
            alert("Error al cambiar estado de la categoría");
        }
    };

    const handleSave = async (payload: any) => {
        try {
            if (seleccionado) {
                await categoriaService.update(seleccionado.idCategoria, payload);
            } else {
                await categoriaService.create(payload);
            }
            setModalOpen(false);
            cargarCategorias();
        } catch (error) {
            alert("Error al guardar la categoría");
        }
    };

    return (
        <>
            {/* ENCABEZADO */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Categorías</h2>
                    <p className="text-gray-500">Organiza tus productos por grupos</p>
                </div>
                <button
                    onClick={() => { setSeleccionado(null); setModalOpen(true); }}
                    className="bg-violet-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-violet-700 transition-all shadow-lg shadow-violet-300 flex items-center gap-2"
                >
                    <span className="text-xl">+</span> Nueva Categoría
                </button>
            </div>
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
                </div>

            ) : (
                <div className="animate-in fade-in duration-500">
                    {/* TABLA GENÉRICA */}
                    <TableGeneric
                        data={categorias}
                        loading={loading}
                        idField="idCategoria"
                        columns={columnasCategorias}
                        onEdit={(c) => { setSeleccionado(c); setModalOpen(true); }}
                        onToggle={handleToggle}
                    />
                </div>
            )}
            {/* MODAL GENÉRICO */}
            <ModalEntity
                title="Categoría"
                isOpen={modalOpen}
                initialData={seleccionado}
                onClose={() => setModalOpen(false)}
                onSave={handleSave}
            />
        </>
    );
}