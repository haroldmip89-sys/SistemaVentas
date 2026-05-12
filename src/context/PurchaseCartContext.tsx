import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { ProductoDTO } from "../types/producto";
import Swal from "sweetalert2";

interface PurchaseItem extends ProductoDTO {
    cantidadCompra: number;
    nuevoPrecioCompra: number;
}

interface PurchaseCartContextType {
    items: PurchaseItem[];
    addToCart: (producto: ProductoDTO) => void;
    removeFromCart: (id: number) => void;
    updateCantidad: (id: number, cant: number) => void;
    updatePrecio: (id: number, precio: number) => void;
    clearCart: () => void;
    totalItems: number;
    totalMoney: number; // Añadido
    imprimirJsonCompra: (idProveedor: number) => void; // Añadido
}

const PurchaseCartContext = createContext<PurchaseCartContextType | undefined>(undefined);

export function PurchaseCartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<PurchaseItem[]>([]);

    const addToCart = (p: ProductoDTO) => {
        setItems(prev => {
            const exists = prev.find(i => i.idProducto === p.idProducto);
            if (exists) return prev;
            return [...prev, { 
                ...p, 
                cantidadCompra: 1, 
                nuevoPrecioCompra: p.costoPromedio || 0 
            }];
        });
    };

    const removeFromCart = (id: number) => setItems(prev => prev.filter(i => i.idProducto !== id));
    
    const updateCantidad = (id: number, cant: number) => {
        if (cant < 1) return;
        setItems(prev => prev.map(i => i.idProducto === id ? { ...i, cantidadCompra: cant } : i));
    };

    const updatePrecio = (id: number, precio: number) => {
        setItems(prev => prev.map(i => i.idProducto === id ? { ...i, nuevoPrecioCompra: precio } : i));
    };

    const clearCart = () => setItems([]);

    const totalItems = items.reduce((acc, item) => acc + item.cantidadCompra, 0);
    const totalMoney = items.reduce((acc, item) => acc + (item.nuevoPrecioCompra * item.cantidadCompra), 0);

    // --- SIMULACIÓN DE API PARA COMPRAS ---
    const imprimirJsonCompra = (idProveedor: number) => {
        const sesion = sessionStorage.getItem("usuario");
        const usuarioObj = sesion ? JSON.parse(sesion) : { idUsuario: 1 };

        const jsonParaApi = {
            idProveedor: idProveedor,
            idUsuario: usuarioObj.idUsuario,
            detalles: items.map(i => ({
                idProducto: i.idProducto,
                cantidad: i.cantidadCompra,
                precioCompra: i.nuevoPrecioCompra
            }))
        };

        console.log("🚀 Enviando JSON de Compra a la API:", jsonParaApi);
        
        Swal.fire({
            title: "Compra Simulada",
            html: `<pre style="text-align:left; font-size:10px">${JSON.stringify(jsonParaApi, null, 2)}</pre>`,
            icon: "warning", // Naranja
            confirmButtonColor: "#ea580c"
        });
    };

    return (
        <PurchaseCartContext.Provider value={{ 
            items, addToCart, removeFromCart, updateCantidad, 
            updatePrecio, clearCart, totalItems, totalMoney, imprimirJsonCompra 
        }}>
            {children}
        </PurchaseCartContext.Provider>
    );
}

export const usePurchaseCart = () => {
    const context = useContext(PurchaseCartContext);
    if (!context) throw new Error("usePurchaseCart debe usarse dentro de PurchaseCartProvider");
    return context;
};