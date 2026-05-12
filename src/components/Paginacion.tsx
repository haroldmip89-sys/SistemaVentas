interface PaginacionProps {
    page: number;
    totalPaginas: number;
    loading: boolean;
    onPageChange: (newPage: number) => void;
}

export function Paginacion({ page, totalPaginas, loading, onPageChange }: PaginacionProps) {
    return (
        <div className="flex items-center gap-4 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
            <button
                className="px-3 py-1.5 border rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
                disabled={page === 1 || loading}
                onClick={() => onPageChange(page - 1)}
            >
                &larr; Anterior
            </button>

            <div className="text-sm font-medium text-gray-700 min-w-[100px] text-center">
                Página <span className="text-violet-600 font-bold">{page}</span> de {totalPaginas}
            </div>

            <button
                className="px-3 py-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm font-medium"
                disabled={page >= totalPaginas || loading}
                onClick={() => onPageChange(page + 1)}
            >
                Siguiente &rarr;
            </button>
        </div>
    );
}