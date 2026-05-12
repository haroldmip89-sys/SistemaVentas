import { useState } from "react";
import type { MovimientoParams } from "../types/movimiento";

interface Props {
    params: MovimientoParams;
    onFilterChange: (filtros: Partial<MovimientoParams>) => void;
}

export function FiltrosMovimiento({ params, onFilterChange }: Props) {
    const [tipo, setTipo] = useState(params.tipo || "");
    const [origen, setOrigen] = useState(params.origen || "");

    const handleApply = () => {
        onFilterChange({
            tipo: tipo || undefined,
            origen: origen || undefined,
            page: 1
        });
    };

    const handleReset = () => {
        setTipo("");
        setOrigen("");
        onFilterChange({ tipo: undefined, origen: undefined, page: 1 });
    };

    return (
        <div className="bg-white p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-end shadow-sm">
            <div className="w-44">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo</label>
                <select 
                    className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                >
                    <option value="">Todos</option>
                    <option value="ENTRADA">Entrada</option>
                    <option value="SALIDA">Salida</option>
                </select>
            </div>

            <div className="w-44">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Origen</label>
                <select 
                    className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-violet-500"
                    value={origen}
                    onChange={(e) => setOrigen(e.target.value)}
                >
                    <option value="">Todos</option>
                    <option value="COMPRA">Compra</option>
                    <option value="VENTA">Venta</option>
                    <option value="ANULACION">Anulación</option>
                </select>
            </div>

            <div className="flex gap-2">
                <button onClick={handleApply} className="px-5 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700">
                    Filtrar
                </button>
                <button onClick={handleReset} className="px-5 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200">
                    Limpiar
                </button>
            </div>
        </div>
    );
}