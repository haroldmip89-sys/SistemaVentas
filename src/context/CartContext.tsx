import { createContext, useContext, useState, useEffect} from "react";
import type{ ReactNode } from "react";
import type { ProductoDTO } from "../types/producto";
import Swal from "sweetalert2";

// Definimos qué tiene un producto dentro del carrito
export interface CartItem extends ProductoDTO {
    quantity: number;
}

// Definimos qué ofrece nuestro contexto (para el autocompletado de TS)
interface CartContextType {
    cart: CartItem[];
    totalItems: number;
    totalMoney: number;
    addToCart: (producto: ProductoDTO, quantity: number) => void;
    increase: (id: number) => void;
    decrease: (id: number) => void;
    removeItem: (id: number) => void;
    clearCart: () => void;
    imprimirJsonVenta: (datosCliente: any) => void; // Para simular la API
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>(() => {
        const saved = localStorage.getItem("cart");
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const totalMoney = cart.reduce((acc, item) => acc + (item.precioVenta * item.quantity), 0);

    const addToCart = (producto: ProductoDTO, quantity: number) => {
        setCart((prev) => {
            const exists = prev.find((p) => p.idProducto === producto.idProducto);
            
            if (exists) {
                // Validar si la suma de lo que ya tengo + lo nuevo supera el stock
                if (exists.quantity + quantity > producto.stockActual) {
                    Swal.fire("Stock insuficiente", `Solo puedes agregar ${producto.stockActual - exists.quantity} más`, "warning");
                    return prev;
                }
                return prev.map((p) =>
                    p.idProducto === producto.idProducto
                        ? { ...p, quantity: p.quantity + quantity }
                        : p
                );
            }

            // Si es nuevo, validar que la cantidad inicial no supere el stock
            if (quantity > producto.stockActual) {
                Swal.fire("Stock insuficiente", "No puedes agregar más del stock disponible", "warning");
                return prev;
            }

            return [...prev, { ...producto, quantity }];
        });

        // Solo mostrar éxito si realmente se pudo agregar (esto es mejorable con un booleano)
        Swal.fire({
            title: "Agregado",
            text: `${producto.nombre} añadido al carrito`,
            icon: "success",
            toast: true,
            position: 'bottom-start',
            timer: 2000,
            showConfirmButton: false
        });
    };

    const increase = (id: number) => {
        setCart(prev => prev.map(item => {
            if (item.idProducto === id) {
                if (item.quantity < item.stockActual) {
                    return { ...item, quantity: item.quantity + 1 };
                } else {
                    // Notificación rápida de que no hay más stock
                    Swal.fire({
                        title: "Límite alcanzado",
                        text: "No hay más stock disponible",
                        icon: "info",
                        toast: true,
                        position: 'top-end',
                        timer: 2000,
                        showConfirmButton: false
                    });
                    return item;
                }
            }
            return item;
        }));
    };

    const decrease = (id: number) => {
        setCart(prev => {
        const item = prev.find(i => i.idProducto === id);
        
        // Si el item existe y su cantidad es 1, al disminuir se elimina
        if (item && item.quantity === 1) {
            return prev.filter(i => i.idProducto !== id);
        }

        // De lo contrario, disminuye normalmente
        return prev.map(item => 
            item.idProducto === id ? { ...item, quantity: item.quantity - 1 } : item
        );
    });
    };

    const removeItem = (id: number) => {
        setCart(prev => prev.filter(item => item.idProducto !== id));
    };

    const clearCart = () => setCart([]);

    // --- SIMULACIÓN DE API ---
    const imprimirJsonVenta = (cliente: any) => {
        const jsonParaApi = {
            idUsuario: 1, // Simulado
            comprobante: cliente.comprobante,
            tipoDocumento: cliente.tipoDocumento || null,
            numeroDocumento: cliente.numeroDocumento || null,
            clienteNombre: cliente.clienteNombre || "Cliente General",
            clienteEmail: cliente.clienteEmail || null,
            detalles: cart.map(item => ({
                idProducto: item.idProducto,
                cantidad: item.quantity
            }))
        };

        console.log("🚀 Enviando JSON a la API (Simulado):", jsonParaApi);
        
        Swal.fire({
            title: "Venta Simulada",
            html: `<pre style="text-align:left; font-size:10px">${JSON.stringify(jsonParaApi, null, 2)}</pre>`,
            icon: "info"
        });
    };

    return (
        <CartContext.Provider value={{ 
            cart, totalItems, totalMoney, addToCart, increase, 
            decrease, removeItem, clearCart, imprimirJsonVenta 
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error("useCart debe usarse dentro de un CartProvider");
    return context;
};