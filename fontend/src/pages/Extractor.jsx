import { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

// Importando de forma modular
import { processarDocumento } from '../services/api';
import { SchemaBlock } from '../components/SchemaBlock';

export function Extractor() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState("Você é um especialista. Extraia os dados do PDF conforme o schema.");
  
  // Seu estado original
  const [fields, setFields] = useState([
    { id: '1', nome: 'fornecedor', tipo: 'string', descricao: 'Nome da empresa fornecedora' }
  ]);

  // Configuração dos Sensores do Drag & Drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Lógica de reordenação do Drag & Drop
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Suas funções de manipulação do array
  const addField = () => {
    const newField = {
      id: Math.random().toString(36).substring(2, 11),
      nome: '',
      tipo: 'string',
      descricao: ''
    };
    setFields([...fields, newField]);
  };

  const removeField = (id) => {
    setFields(fields.filter(f => f.id !== id));
  };

  // Adaptado para receber os 3 parâmetros do SchemaBlock
  const updateField = (id, nome, descricao, tipo) => {
    setFields(fields.map(f => f.id === id ? { ...f, nome, descricao, tipo } : f));
  };

  const handleExtrair = async () => {
    if (!file) return alert('Por favor, selecione um arquivo PDF.');
    if (fields.length === 0) return alert('Crie pelo menos um campo para extração.');

    setLoading(true);
    try {
      const blob = await processarDocumento(file, fields);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `extracao_${file.name.replace('.pdf', '')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error(error);
      alert('Erro ao processar o documento. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Layout Modular Barroso/Flat
    <div className="min-h-screen p-8 md:p-16 max-w-7xl mx-auto flex flex-col font-sans">
      
      <header className="mb-16">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#2C2420]">
          Pydantic <span className="text-[#C27A59]">Builder.</span>
        </h1>
        <p className="text-[#736B63] mt-2 text-lg">Extração de dados técnicos via IA.</p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr,1.8fr] gap-16">
        
        {/* COLUNA ESQUERDA: SETUP (Flat, sem caixas brancas) */}
        <div className="space-y-12">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47] mb-4">1. Documento</h2>
            <label className="flex w-full border border-[#D4CFC9] border-dashed bg-transparent hover:bg-[#F0ECE7] transition cursor-pointer p-6 text-center justify-center">
              {file ? (
                <span className="text-[#3E362E] font-medium break-all">{file.name}</span>
              ) : (
                <span className="text-[#736B63]">Anexar arquivo PDF</span>
              )}
              <input type="file" className="hidden" accept=".pdf" onChange={(e) => setFile(e.target.files[0] || null)} />
            </label>
          </section>

          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47] mb-4">2. Prompt Base</h2>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={6}
              className="w-full bg-transparent border border-[#D4CFC9] p-4 text-[#3E362E] focus:border-[#C27A59] outline-none resize-none leading-relaxed"
            />
          </section>
        </div>

        {/* COLUNA DIREITA: CONSTRUTOR DRAG & DROP MODULARIZADO */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47]">3. Estrutura de Extração</h2>
            <button onClick={addField} className="text-[#C27A59] hover:text-[#9B5F42] flex items-center gap-1 text-sm font-bold uppercase tracking-wider">
              <Plus size={16} /> Adicionar
            </button>
          </div>

          {/* O Contexto DnD envolve apenas a renderização dos componentes modulares */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
            <SortableContext items={fields} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2 mb-12">
                {fields.map((field) => (
                  <SchemaBlock 
                    key={field.id} 
                    field={field} 
                    onRemove={removeField} 
                    onUpdate={updateField} 
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <button
            onClick={handleExtrair}
            disabled={loading || !file}
            className={`w-full flex justify-between items-center px-8 py-5 text-white text-lg font-bold tracking-wide uppercase transition-colors
              ${loading || !file ? 'bg-[#D4CFC9] cursor-not-allowed' : 'bg-[#C27A59] hover:bg-[#9B5F42]'}`}
          >
            {loading ? 'Processando Documento...' : 'Gerar Planilha'}
            <ArrowRight />
          </button>
        </div>

      </main>
    </div>
  );
}