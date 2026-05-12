import { useEffect, useState } from 'react';
import { proveedorService } from '../services/proveedorService';
import type { Proveedor } from '../types/proveedor';
import { TableGeneric } from '../components/TableGeneric';
import { ProveedorModal } from '../components/ProveedorModal'; // El componente que creamos antes
import Swal from 'sweetalert2';

export function Proveedores() {
    const [proveedores, setProveedores] = useState<Proveedor[]>([]);
    const [loading, setLoading] = useState(true);

    // ESTADOS PARA EL MODAL
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [proveedorSeleccionado, setProveedorSeleccionado] = useState<number | undefined>(undefined);

    const cargarProveedores = async () => {
        try {
            setLoading(true);
            const data = await proveedorService.getAll();
            setProveedores(data);
        } catch (error) {
            console.error("Error al cargar proveedores", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarProveedores();
    }, []);

    const columnas = [
        { header: 'Razón Social', key: 'razonSocial' },
        { header: 'RUC', key: 'ruc' },
        {
            header: 'Contacto',
            key: 'email',
            render: (p: Proveedor) => (
                <div className="flex flex-col">
                    <span className="text-gray-700 font-bold">{p.telefono || '---'}</span>
                    <span className="text-gray-400 text-xs italic">{p.email || 'Sin correo'}</span>
                </div>
            )
        },
        {
            header: 'Estado',
            key: 'estado',
            render: (p: Proveedor) => (
                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${p.estado ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {p.estado ? 'ACTIVO' : 'INACTIVO'}
                </span>
            )
        }
    ];

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: '¿Eliminar proveedor?',
            text: "Esta acción no se puede deshacer.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#7c3aed',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await proveedorService.delete(id);
                Swal.fire('Eliminado', 'Proveedor borrado correctamente', 'success');
                cargarProveedores();
            } catch (error) {
                Swal.fire('Error', 'No se puede eliminar (registros vinculados)', 'error');
            }
        }
    };

    // FUNCIONES PARA ABRIR MODAL
    const handleNuevo = () => {
        setProveedorSeleccionado(undefined); // Reset id para creación
        setIsModalOpen(true);
    };

    const handleEdit = (p: Proveedor) => {
        setProveedorSeleccionado(p.idProveedor); // Set id para edición
        setIsModalOpen(true);
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h2 className="text-2xl font-black text-gray-800 tracking-tighter">Proveedores</h2>
                        <p className="text-gray-500 font-medium">Gestión de suministros y distribuidores</p>
                    </div>

                    <button
                        onClick={handleNuevo}
                        className="bg-violet-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-violet-700 transition-all shadow-sm active:scale-95"
                    >
                        + Nuevo Proveedor
                    </button>
                </div>
                {loading ? (
                    <div className="p-10 text-center font-bold text-violet-600 animate-pulse">Cargando proveedores...</div>
                ) : (
                    <div className='animate-in fade-in duration-500'>
                        <TableGeneric
                            data={proveedores}
                            loading={loading}
                            idField="idProveedor"
                            columns={columnas}
                            onEdit={handleEdit}
                            onToggle={(id) => handleDelete(id)}
                        /></div>
                )}

                {/* RENDER CONDICIONAL DEL MODAL */}
                {isModalOpen && (
                    <ProveedorModal
                        id={proveedorSeleccionado}
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={cargarProveedores}
                    />
                )}
            </div>
        </>
    );
}