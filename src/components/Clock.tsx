import { useState, useEffect } from "react";

export function Clock() {
    const [fecha, setFecha] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setFecha(new Date()), 10000);
        return () => clearInterval(timer);
    }, []);

    const formatoFecha = fecha.toLocaleDateString('es-PE', {
        weekday: 'long', day: 'numeric', month: 'long'
    });
    
    const formatoHora = fecha.toLocaleTimeString('es-PE', {
        hour: '2-digit', minute: '2-digit'
    });

    return (
        <p className="text-xs text-gray-400 font-medium capitalize">
            {formatoFecha} • <span className="text-gray-900 font-bold">{formatoHora}</span>
        </p>
    );
}