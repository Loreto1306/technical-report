import { useState } from 'react';
import { Plus, ArrowRight, Info } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

// Importando os seus módulos separados
import { processarDocumento } from './services/api';
import { SchemaBlock } from './components/SchemaBlock';

export default function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState("Você é um especialista. Extraia os dados do PDF conforme o schema.");
  
  // Estado inicial
  const [fields, setFields] = useState([
    { id: '1', nome: 'fornecedor', tipo: 'string', descricao: 'Nome da empresa fornecedora' }
  ]);

  // Sensores do Drag and Drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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
    // Fundo areia, sem sombras e tipografia clean
    <div className="min-h-screen bg-[#f3efe8] text-[#3E362E] p-8 md:p-16 max-w-7xl mx-auto flex flex-col font-sans">
      
      <header className="mb-16">
        <div className="flex items-center gap-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#2C2420]">
            Pydantic <span className="text-[#C27A59]">Builder.</span>
          </h1>
          
          {/* Ícone de Informação com Tooltip (Hover) */}
          <div className="relative group cursor-help mt-1 md:mt-2">
            <Info size={22} className="text-[#A39B92] hover:text-[#C27A59] transition-colors" />
            
            {/* O Balão Flutuante */}
            <div className="absolute left-0 md:left-1/2 md:-translate-x-1/2 top-full mt-4 w-80 p-5 bg-[#3E362E] text-[#EBE5DC] text-sm opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none">
              
              {/* Triângulo apontando pra cima (Setinha) */}
              <div className="absolute -top-2 left-3 md:left-1/2 md:-translate-x-1/2 border-4 border-transparent border-b-[#3E362E]"></div>
              
              <h3 className="font-bold text-[#C27A59] mb-2 uppercase tracking-widest text-xs">Como funciona?</h3>
              
              <p className="mb-4 text-[#D4CFC9] leading-relaxed">
                Esta ferramenta utiliza IA para ler PDFs não estruturados e extrair dados exatos, gerando um arquivo estruturado.
              </p>
              
              <ol className="space-y-2 text-[#A39B92] text-xs font-mono">
                <li><span className="text-[#C27A59]">1.</span> Faça o upload do documento.</li>
                <li><span className="text-[#C27A59]">2.</span> Defina as regras de leitura no Prompt.</li>
                <li><span className="text-[#C27A59]">3.</span> Crie as chaves (Schema) indicando à IA o que buscar.</li>
                <li><span className="text-[#C27A59]">4.</span> Gere a planilha Excel pronta.</li>
              </ol>
            </div>
          </div>
        </div>
        <p className="text-[#736B63] mt-2 text-lg">Extração de dados técnicos via IA.</p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr,1.8fr] gap-16">
        
        {/* COLUNA ESQUERDA: SETUP (Sem caixas brancas ao redor) */}
        <div className="space-y-12">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47] mb-4">1. Documento</h2>
            <label className="flex w-full border border-[#D4CFC9] border-dashed bg-transparent hover:bg-[#F0ECE7] transition cursor-pointer p-6 text-center justify-center">
              {file ? (
                <span className="text-[#3E362E] font-medium break-all">{file.name}</span>
              ) : (
                <span className="text-[#736B63]">Anexar arquivo PDF</span>
              )}
              <input 
                type="file" 
                className="hidden" 
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files[0] || null)} 
              />
            </label>
          </section>

          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47] mb-4">2. Prompt Base</h2>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={6}
              className="w-full bg-transparent border border-[#D4CFC9] p-4 text-[#3E362E] focus:border-[#C27A59] outline-none resize-none leading-relaxed"
              placeholder="Instruções gerais para a IA..."
            />
          </section>
        </div>

        {/* COLUNA DIREITA: CONSTRUTOR DRAG & DROP MODULAR */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#8C5D47]">3. Estrutura de Extração</h2>
            <button 
              onClick={addField} 
              className="text-[#C27A59] hover:text-[#9B5F42] flex items-center gap-1 text-sm font-bold uppercase tracking-wider transition-colors"
            >
              <Plus size={16} /> Adicionar
            </button>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
            <SortableContext items={fields} strategy={verticalListSortingStrategy}>
              {/* Renderização do componente modularizado */}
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