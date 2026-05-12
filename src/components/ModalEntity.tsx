import { useEffect, useState } from "react";

interface ModalEntityProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData: any | null;
    title: string;
}

export function ModalEntity({ isOpen, onClose, onSave, initialData, title }: ModalEntityProps) {
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        colorHex: '#6366f1',
        estado: true
    });

    useEffect(() => {
        if (initialData) setFormData(initialData);
        else setFormData({ nombre: '', descripcion: '', colorHex: '#6366f1', estado: true });
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
                <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-xl font-black text-gray-800">{initialData ? 'Editar' : 'Nueva'} {title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-red-500 text-2xl">&times;</button>
                </div>

                <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
                    <div>
                        <label className="block text-xs font-black text-gray-400 uppercase mb-1">Nombre</label>
                        <input 
                            type="text" required
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.nombre}
                            onChange={e => setFormData({...formData, nombre: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-black text-gray-400 uppercase mb-1">Descripción</label>
                        <textarea 
                            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-violet-500 outline-none resize-none"
                            value={formData.descripcion}
                            onChange={e => setFormData({...formData, descripcion: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-black text-gray-400 uppercase mb-1">Color Identificador</label>
                        <div className="flex gap-3 items-center">
                            <input 
                                type="color" 
                                className="w-12 h-12 rounded-lg cursor-pointer border-none"
                                value={formData.colorHex}
                                onChange={e => setFormData({...formData, colorHex: e.target.value})}
                            />
                            <input 
                                type="text"
                                className="flex-1 px-4 py-2 border rounded-xl font-mono text-sm uppercase"
                                value={formData.colorHex}
                                onChange={e => setFormData({...formData, colorHex: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-xl font-bold bg-gray-100 text-gray-600 hover:bg-gray-200">
                            Cancelar
                        </button>
                        <button type="submit" className="flex-1 px-4 py-3 rounded-xl font-bold bg-gray-800 text-white hover:bg-black transition-all">
                            Guardar Cambios
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}