import type { ProductoDTO } from "../types/producto";

interface Props {
    producto: ProductoDTO;
    isAdded: boolean;
    marcaColor?: string; 
    onAdd: (p: ProductoDTO) => void;
}

export function ProductoCompraCard({ producto, isAdded, marcaColor, onAdd }: Props) {
    return (
        <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            
            {/* IMAGEN Y MARCA */}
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
                
                {/* Badge de Marca con color de la DB */}
                <div 
                    className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black text-white shadow-md transition-transform group-hover:scale-105"
                    style={{ backgroundColor: marcaColor || "#6b7280" }}
                >
                    {producto.marca}
                </div>
            </div>

            {/* CONTENIDO */}
            <div className="px-4 py-3 flex flex-col flex-grow">
                <h3 className="font-bold text-gray-800 line-clamp-2 h-8" title={producto.nombre}>
                    {producto.nombre}
                </h3>

                {/* CATEGORÍAS ADICIONADAS */}
                <div className="flex flex-wrap gap-1 mb-1">
                    {producto.categorias && producto.categorias.length > 0 ? (
                        producto.categorias.map(cat => (
                            <span
                                key={cat.idCategoria}
                                style={{ 
                                    backgroundColor: `${cat.colorHex || '#ccc'}15`, 
                                    color: cat.colorHex || '#999',
                                    border: `1px solid ${cat.colorHex || '#ccc'}30`
                                }}
                                className="text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider"
                            >
                                {cat.nombre}
                            </span>
                        ))
                    ) : (
                        <span className="text-[9px] text-gray-300 uppercase italic">Sin categoría</span>
                    )}
                </div>
                
                <div className="flex justify-between items-center text-xs mb-2 border-t border-gray-50 pt-2">
                    <span className="text-gray-400 font-medium">Stock actual:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-lg ${
                        producto.stockActual <= 5 
                        ? 'bg-red-50 text-red-600 border border-red-100' 
                        : 'bg-gray-50 text-gray-600 border border-gray-100'
                    }`}>
                        {producto.stockActual} unidades
                    </span>
                </div>

                <div className="mt-auto pt-2 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-tighter">Costo Ref.</span>
                        <span className="text-lg font-black text-gray-900">
                            S/ {producto.costoPromedio > 0 ? producto.costoPromedio.toFixed(2) : "0.00"}
                        </span>
                    </div>
                    
                    <button
                        onClick={() => onAdd(producto)}
                        disabled={isAdded}
                        className={`${
                            isAdded 
                            ? 'bg-green-50 text-green-600 cursor-not-allowed border border-green-200' 
                            : 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-100 active:scale-95'
                        } px-4 py-2 rounded-xl transition-all font-bold text-sm flex items-center gap-2`}
                    >
                        {isAdded ? (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span>Listo</span>
                            </>
                        ) : (
                            "Seleccionar"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}