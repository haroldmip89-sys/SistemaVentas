import { useState } from "react";
import type { FiltrosConsulta } from "../types/venta";
import type { UsuarioDTO } from "../types/usuario";

interface Props {
    params: FiltrosConsulta;
    usuarios: UsuarioDTO[];
    onFilterChange: (filtros: FiltrosConsulta) => void;
    tipo: "Venta" | "Compra";
}

export function FiltrosConsultaHistorial({ params, usuarios, onFilterChange, tipo }: Props) {
    // Estados locales para manejar los inputs antes de aplicar
    const [estado, setEstado] = useState(params.estado || "");
    const [inicio, setInicio] = useState(params.fechaInicio || "");
    const [fin, setFin] = useState(params.fechaFin || "");
    const [usuarioId, setUsuarioId] = useState(params.idUsuario || 0);

    const handleApply = () => {
        onFilterChange({
            estado: estado || undefined,
            fechaInicio: inicio || undefined,
            fechaFin: fin || undefined,
            idUsuario: usuarioId || 0
        });
    };

    const handleReset = () => {
        setEstado("");
        setInicio("");
        setFin("");
        setUsuarioId(0);
        onFilterChange({ estado: "", fechaInicio: "", fechaFin: "", idUsuario: 0 });
    };

    return (
        <div className="bg-white p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-end shadow-sm border border-gray-100">
            {/* Estado */}
            <div className="w-40">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Estado</label>
                <select 
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                >
                    <option value="">Todos</option>
                    <option value="REGISTRADA">Registrada</option>
                    {tipo === "Venta" && <option value="PAGADA">Pagada</option>}
                    <option value="ANULADA">Anulada</option>
                </select>
            </div>

            {/* Fecha Inicio */}
            <div className="w-40">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Desde</label>
                <input 
                    type="date"
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    value={inicio}
                    onChange={(e) => setInicio(e.target.value)}
                />
            </div>

            {/* Fecha Fin */}
            <div className="w-40">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hasta</label>
                <input 
                    type="date"
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    value={fin}
                    onChange={(e) => setFin(e.target.value)}
                />
            </div>

            {/* Usuario (Vendedor o Comprador) */}
            <div className="w-48">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    {tipo === "Venta" ? "Vendedor" : "Responsable"}
                </label>
                <select 
                    className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    value={usuarioId}
                    onChange={(e) => setUsuarioId(Number(e.target.value))}
                >
                    <option value="0">Todos</option>
                    {usuarios.map(u => (
                        <option key={u.idUsuario} value={u.idUsuario}>{u.nombre}</option>
                    ))}
                </select>
            </div>

            {/* Botones */}
            <div className="flex gap-2 ml-auto">
                <button 
                    onClick={handleApply} 
                    className="px-5 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700 transition-colors shadow-sm"
                >
                    Filtrar
                </button>
                <button 
                    onClick={handleReset} 
                    className="px-5 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                    Limpiar
                </button>
            </div>
        </div>
    );
}