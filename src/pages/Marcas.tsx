import { useEffect, useState } from "react";
import { marcaService } from "../services/marcaService";
import type { Marca } from "../types/marca";
import { TableGeneric } from "../components/TableGeneric";
import { ModalEntity } from "../components/ModalEntity";

export function Marcas() {
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [seleccionado, setSeleccionado] = useState<Marca | null>(null);
    const columnasMarcas = [
        {
            header: 'Nombre',
            key: 'nombre',
            render: (m: Marca) => (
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
            render: (m: Marca) => (
                <span className="text-sm text-gray-500">{m.descripcion || '---'}</span>
            )
        },
        {
            header: 'Estado',
            key: 'estado',
            render: (m: Marca) => (
                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${m.estado ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {m.estado ? 'ACTIVO' : 'INACTIVO'}
                </span>
            )
        }
    ];

    const cargarMarcas = async () => {
        try {
            setLoading(true);
            const data = await marcaService.getAll();
            setMarcas(data);
        } catch (error) {
            console.error("Error al cargar marcas", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarMarcas();
    }, []);

    const handleToggle = async (id: number, estadoActual: boolean) => {
        try {
            await marcaService.changeEstado(id, !estadoActual);
            cargarMarcas();
        } catch (error) {
            alert("Error al cambiar estado de la marca");
        }
    };
    const handleSave = async (payload: any) => {
        if (seleccionado) await marcaService.update(seleccionado.idMarca, payload);
        else await marcaService.create(payload);
        setModalOpen(false);
        cargarMarcas();
    };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Marcas</h2>
                    <p className="text-gray-500">Organiza tus productos por marcas</p>
                </div>
                <button
                    onClick={() => { setSeleccionado(null); setModalOpen(true); }}
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2"
                >
                    <span className="text-xl">+</span> Nueva Marca
                </button>
            </div>
            {loading ?(
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
            </div>
            ) : (
            <div className="animate-in fade-in duration-500">
                <TableGeneric
                    data={marcas}
                    loading={loading}
                    idField="idMarca"
                    columns={columnasMarcas} // <-- Aquí pasas la configuración
                    onEdit={(m) => { setSeleccionado(m); setModalOpen(true); }}
                    onToggle={handleToggle}
                />
            </div>)}
            <ModalEntity
                title="Marca"
                isOpen={modalOpen}
                initialData={seleccionado}
                onClose={() => setModalOpen(false)}
                onSave={handleSave}
            />
        </>
    );
}