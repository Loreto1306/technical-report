import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';

export function SchemaBlock({ field, onRemove, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempField, setTempField] = useState({ ...field });

  // Hooks do DnD-Kit para este item específico
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const handleSave = () => {
    // Passa os dados atualizados de volta para a tela principal
    onUpdate(field.id, tempField.nome, tempField.descricao, tempField.tipo);
    setIsEditing(false);
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      // VISUAL CROPPED: Borda tracejada, sem fundo branco fixo
      className={`relative p-5 border-2 border-dashed transition-all
        ${isDragging ? 'border-[#C27A59] bg-[#EAE5DF]' : 'border-[#D4CFC9] bg-transparent hover:border-[#C27A59] hover:bg-[#F0ECE7]'}`}
    >
      {/* Alça de arrastar */}
      <div {...attributes} {...listeners} className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab text-[#A39B92] hover:text-[#C27A59] p-2 outline-none">
        <GripVertical size={18} />
      </div>

      <div className="pl-8 pr-8">
        {isEditing ? (
          <div className="space-y-4">
            <div className="flex gap-4">
              <input
                type="text"
                value={tempField.nome}
                placeholder="nome_da_chave"
                onChange={(e) => setTempField({ ...tempField, nome: e.target.value })}
                className="w-full bg-transparent border-b border-[#C27A59] text-[#3E362E] font-mono text-sm py-2 outline-none placeholder-[#A39B92]"
              />
              <select 
                value={tempField.tipo}
                onChange={(e) => setTempField({ ...tempField, tipo: e.target.value })}
                className="bg-transparent border-b border-[#D4CFC9] text-[#3E362E] text-sm py-2 outline-none focus:border-[#C27A59]"
              >
                <option value="string">Texto</option>
                <option value="number">Número</option>
                <option value="list_string">Lista de Textos (Array)</option>
              </select>
            </div>
            <input
              type="text"
              value={tempField.descricao}
              placeholder="Instrução para a IA..."
              onChange={(e) => setTempField({ ...tempField, descricao: e.target.value })}
              className="w-full bg-transparent border-b border-[#D4CFC9] focus:border-[#C27A59] text-[#3E362E] text-sm py-2 outline-none transition-colors placeholder-[#A39B92]"
            />
            <button onClick={handleSave} className="mt-2 text-xs font-bold tracking-widest uppercase text-[#C27A59] hover:text-[#9B5F42]">
              Confirmar
            </button>
          </div>
        ) : (
          <div className="cursor-pointer" onClick={() => setIsEditing(true)}>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#A39B92] border border-[#D4CFC9] px-1.5 py-0.5">
                {field.tipo}
              </span>
              <p className="font-mono text-sm font-semibold text-[#8C5D47]">
                {field.nome || "definir_chave"}
              </p>
            </div>
            <p className="text-sm text-[#736B63] mt-2">
              {field.descricao || "Clique para editar as instruções de busca..."}
            </p>
          </div>
        )}
      </div>

      <button onClick={() => onRemove(field.id)} className="absolute top-4 right-4 text-[#A39B92] hover:text-[#D9534F] transition-colors">
        <X size={18} />
      </button>
    </div>
  );
}