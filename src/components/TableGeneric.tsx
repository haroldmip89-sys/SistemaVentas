import { HiPencilAlt, HiTrash, HiCheckCircle } from "react-icons/hi";

interface Column {
    header: string;
    key: string; // El nombre del campo en el JSON (ej: 'razonSocial')
    render?: (item: any) => React.ReactNode; // Para casos especiales como el color o estados
}

interface TableGenericProps {
    data: any[];
    loading: boolean;
    idField: string;
    columns: Column[]; // <-- Nueva propiedad dinámica
    onEdit: (item: any) => void;
    onToggle: (id: number, estado: boolean) => void;
}

export function TableGeneric({ data, loading, idField, columns, onEdit, onToggle }: TableGenericProps) {
    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            {columns.map((col, index) => (
                                <th key={index} className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    {col.header}
                                </th>
                            ))}
                            <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length + 1} className="p-12 text-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-6 h-6 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                                        <span className="text-sm font-bold text-gray-400 italic">Cargando registros...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + 1} className="p-12 text-center text-gray-400 font-medium italic">
                                    No se encontraron datos para mostrar.
                                </td>
                            </tr>
                        ) : (
                            data.map((item) => (
                                <tr key={item[idField]} className="hover:bg-gray-50/50 transition-colors group">
                                    {columns.map((col, index) => (
                                        <td key={index} className="p-4">
                                            {/* Si hay un render especial lo usamos, sino mostramos el texto plano */}
                                            {col.render ? col.render(item) : (
                                                <span className="font-bold text-gray-700">{item[col.key] || '---'}</span>
                                            )}
                                        </td>
                                    ))}

                                    {/* ACCIONES (Se mantienen fijas) */}
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => onEdit(item)}
                                                className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-all"
                                                title="Editar"
                                            >
                                                <HiPencilAlt size={20} />
                                            </button>

                                            <button
                                                onClick={() => onToggle(item[idField], item.estado)}
                                                className={`p-2 rounded-xl transition-all ${item.estado
                                                        ? 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                                                        : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                                                    }`}
                                                title={item.estado ? "Desactivar" : "Activar"}
                                            >
                                                {item.estado ? <HiTrash size={20} /> : <HiCheckCircle size={20} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}