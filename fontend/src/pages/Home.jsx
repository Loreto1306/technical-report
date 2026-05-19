import React from 'react';
import { FileSpreadsheet, ArrowRight } from 'lucide-react';

export function Home({ onStart }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-blue-600 p-4 rounded-3xl shadow-lg mb-8 text-white">
        <FileSpreadsheet size={48} />
      </div>
      
      <h1 className="text-5xl font-extrabold tracking-tight text-gray-950 mb-4">
        Extrator de <span className="text-blue-600">Parecer Técnico</span>
      </h1>
      
      <p className="text-lg text-gray-600 max-w-2xl mb-10 leading-relaxed">
        Transforme documentos técnicos não estruturados em planilhas limpas e prontas para análise usando IA. Crie esquemas de extração dinamicamente, sem precisar alterar código.
      </p>
      
      <button 
        onClick={onStart}
        className="group bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all shadow-md hover:shadow-xl"
      >
        Acessar Extrator
        <ArrowRight className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}