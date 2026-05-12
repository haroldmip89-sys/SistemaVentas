import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp() {
    const phoneNumber = "51949034651";
    const message = "Hola, me gustaría realizar una consulta sobre sus productos.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-[60] flex items-center justify-center w-16 h-16 bg-[#25D366] text-white rounded-full shadow-2xl cursor-pointer shadow-green-700 hover:bg-[#128C7E] transition-all duration-300 hover:scale-110 active:scale-95 group"
            aria-label="Chatear en WhatsApp"
        >
            {/* Tooltip opcional que aparece al pasar el mouse */}
            <span className="absolute right-20 bg-white text-gray-700 px-3 py-1 rounded-lg text-sm font-bold shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-gray-100">
                ¿Necesitas ayuda?
            </span>

            {/* Icono de Lucide */}
            <MessageCircle size={32} fill="currentColor" />
            
            {/* Pulso animado para llamar la atención */}
            {/* <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20"></span> */}
        </a>
    );
}