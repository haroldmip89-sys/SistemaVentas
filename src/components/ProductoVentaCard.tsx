import type { ProductoDTO } from "../types/producto";

interface Props {
    producto: ProductoDTO;
    marcaColor?: string; // <--- Nueva prop
    onAdd: (p: ProductoDTO, cant: number) => void;
    disabled?: boolean; // Añade esto
}

export function ProductoVentaCard({ producto, marcaColor, onAdd, disabled }: Props) {

    return (
        <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

            {/* IMAGEN Y MARCA (Mismo tamaño que compras: h-48) */}
            <div className="relative h-60 w-full bg-gray-50 overflow-hidden">
                {producto.imagen ? (
                    <img
                        src={`${import.meta.env.VITE_API_URL}${producto.imagen}`}
                        alt={producto.nombre}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 italic text-xs">
                        Sin imagen
                    </div>
                )}

                {/* Badge de Marca con estilo de ventas */}
                <div
                    className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black text-white shadow-md transition-transform group-hover:scale-105"
                    style={{ backgroundColor: marcaColor || "#6b7280" }}
                >
                    {producto.marca}
                </div>

                {/* Badge de Stock Crítico */}
                {producto.stockActual <= 0 && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-red-600 text-white px-3 py-1 rounded-lg font-bold text-xs">Agotado</span>
                    </div>
                )}
            </div>

            {/* CONTENIDO */}
            <div className="px-4 py-3 flex flex-col flex-grow">
                <h3 className="font-bold text-gray-800 line-clamp-2 h-8" title={producto.nombre}>
                    {producto.nombre}
                </h3>

                {/* CATEGORÍAS (Consolidadas) */}
                <div className="flex flex-wrap gap-1 mb-1">
                    {producto.categorias?.map(cat => (
                        <span
                            key={cat.idCategoria}
                            style={{
                                backgroundColor: `${cat.colorHex || '#ccc'}15`,
                                color: cat.colorHex || '#999',
                                border: `1px solid ${cat.colorHex || '#ccc'}30`
                            }}
                            className="text-[9px] px-2 py-0.5 rounded-md font-bold uppercase"
                        >
                            {cat.nombre}
                        </span>
                    ))}
                </div>

                <div className="flex justify-between items-center text-xs mb-2 border-t border-gray-50 pt-2">
                    <span className="text-gray-400">Disponible:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-lg ${producto.stockActual <= 5
                        ? 'bg-red-50 text-red-600 border border-red-100'
                        : 'bg-gray-50 text-gray-600 border border-gray-100'
                        }`}>
                        {producto.stockActual} und.
                    </span>
                </div>

                <div className="mt-auto pt-2 flex items-center justify-between border-t border-gray-50">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-black">Precio Venta</span>
                        <span className="text-lg font-black text-violet-600">
                            S/ {producto.precioVenta.toFixed(2)}
                        </span>
                    </div>

                    <button
                        onClick={() => onAdd(producto, 1)}
                        disabled={disabled || producto.stockActual <= 0}
                        className="bg-green-500 hover:bg-green-600 disabled:bg-gray-100 disabled:text-gray-400 text-white p-2.5 rounded-xl transition-all active:scale-95 shadow-lg shadow-green-100 flex items-center gap-1 group/btn"
                    >
                        <span className="text-xs font-bold ml-1">Agregar</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover/btn:rotate-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}