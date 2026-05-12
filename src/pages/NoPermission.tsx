import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react"; // Importamos iconos coherentes

export function NoPermission() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] p-4">
            {/* Tarjeta con estilo moderno */}
            <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-3xl p-10 max-w-md w-full text-center border border-gray-100">
                
                {/* Icono de Escudo/Alerta con gradiente */}
                <div className="flex justify-center mb-6">
                    <div className="p-4 bg-red-50 rounded-2xl text-red-500">
                        <ShieldAlert size={48} strokeWidth={1.5} />
                    </div>
                </div>

                <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">
                    Acceso Restringido
                </h2>
                
                <p className="text-gray-500 mb-8 leading-relaxed">
                    Lo sentimos, tu nivel de usuario no cuenta con los privilegios necesarios para ver este módulo. 
                    <span className="block mt-2 font-medium text-gray-400 text-sm italic">
                        Por favor, contacta con soporte si crees que esto es un error.
                    </span>
                </p>

                {/* Botón con estilo acorde a tu Sidebar (Violeta) */}
                <Link
                    to="/home"
                    className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-violet-600 text-white font-bold rounded-xl shadow-lg shadow-violet-200 hover:bg-violet-700 hover:shadow-violet-300 transition-all active:scale-[0.98]"
                >
                    <ArrowLeft size={18} />
                    Volver al Inicio
                </Link>
            </div>

            {/* Decoración sutil opcional debajo de la tarjeta */}
            <p className="mt-8 text-gray-400 text-xs font-medium uppercase tracking-[3px]">
                © 2026 La Casa del Play
            </p>
        </div>
    );
}