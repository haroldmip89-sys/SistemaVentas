import { useState, useEffect } from "react";
import { useNavigate} from "react-router-dom";
import forza from '../assets/forza.jpg';
import forza1 from '../assets/forza1.jpg';
import mario from '../assets/mario.jpg';
import spiderman from '../assets/spiderman.jpg';
import imagen from '../assets/logo-dark.png';
import { useAuth } from "../hooks/useAuth";
const images = [forza, forza1, mario, spiderman];

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prevIndex) =>
                prevIndex === images.length - 1 ? 0 : prevIndex + 1
            );
        }, 5000); // 5 segundos

        return () => clearInterval(interval); // Limpieza al desmontar
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            // 3. Usamos la función del contexto. 
            // Esta ya se encarga de llamar al servicio y guardar en sessionStorage
            await login({ email, password });

            // 4. Si el login es exitoso, navegamos
            navigate('/home');
        } catch (error: any) {
            console.error(error);
            if (error.response) {
                const errorData = error.response.data;
                alert(errorData.message || "Error en las credenciales");
            } else {
                alert("No se pudo conectar con el servidor");
            }
        } finally {
            setLoading(false);
        }
    };
    return (
        <>
            <div className="min-h-screen w-full flex">
                {/* SECCIÓN IZQUIERDA: IMAGEN (Solo visible en pantallas grandes) */}
                <div className="hidden lg:block lg:w-1/2 relative">
                    {images.map((img, index) => (
                        <img
                            key={img}
                            src={img}
                            alt={`Background ${index}`}
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${index === currentImageIndex ? "opacity-100" : "opacity-0"
                                }`}
                        />
                    ))}
                    {/* Overlay opcional para que se vea más elegante */}
                    <div className="absolute inset-0 bg-black/20"></div>
                </div>

                {/* SECCIÓN DERECHA: LOGIN */}
                <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 px-8 py-12">
                    <div className="w-full max-w-md">
                        {/* Logo */}
                        <div className="flex justify-center mb-6">
                            <div className="p-[5px] rounded-full bg-gradient-to-b from-pink-500 to-violet-600 shadow-lg">
                                {/* Fondo blanco (o del color de tu login) para separar el borde de la imagen */}
                                <div className="bg-white rounded-full p-1 flex items-center justify-center overflow-hidden">
                                    <img
                                        src={imagen}
                                        alt="imagen"
                                        className="w-24 rounded-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>
                        {/* Header del Formulario */}
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                Bienvenido de nuevo
                            </h1>
                            <p className="text-gray-500">Por favor, ingresa tus credenciales</p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-xl py-6 px-8 border border-gray-100">
                            <form onSubmit={handleLogin} className="space-y-6">
                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                                        placeholder="admin@sistema.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Botón */}
                                <button
                                    type="submit"
                                    className="w-full flex items-center justify-center bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-violet-200 transition duration-300 transform hover:-translate-y-0.5 active:scale-95"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        "Iniciar Sesión"
                                    )}
                                </button>
                            </form>

                            <div className="mt-5 ">
                                <p className="text-sm text-gray-600 ">
                                    <ol className="list-disc list-inside">
                                        <li>
                                            <strong>Admin:</strong> admin@sistema.com / 123
                                        </li>
                                        <li>
                                            <strong>Inventario:</strong> inventario@sistema.com / 123
                                        </li>
                                        <li>
                                            <strong>Ventas:</strong> ventas@sistema.com / 123
                                        </li>
                                    </ol>
                                    
                                </p>
                            </div>
                        </div>

                        {/* Footer opcional */}
                        <p className="mt-8 text-center text-xs text-gray-400 uppercase tracking-widest">
                            © 2026 La Casa del Play
                        </p>
                    </div>
                </div>
            </div>
        </>
    )
}