import React from 'react';
import { Upload, FileText, X } from 'lucide-react';

export function PDFInput({ file, setFile }) {
  return (
    <div className="bg-white p-7 rounded-3xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
          <FileText size={20} strokeWidth={2.5} />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-slate-950">
          Documento de Entrada
        </h2>
      </div>
      
      {!file ? (
        <label className="group flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer bg-slate-50/50 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200">
          <div className="flex flex-col items-center justify-center text-center px-4">
            <div className="bg-white p-3 rounded-full shadow-sm border border-slate-100 mb-3 group-hover:scale-110 group-hover:text-blue-600 transition-all text-slate-400">
              <Upload size={24} strokeWidth={2} />
            </div>
            <p className="text-sm font-medium text-slate-700">
              Arraste o PDF ou <span className="text-blue-600 font-semibold">procure</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">Manual, Parecer, Nota Técnica (Máx 10MB)</p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </label>
      ) : (
        <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
          <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 text-blue-600">
            <FileText size={24} />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
            <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button 
            onClick={() => setFile(null)}
            className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-full transition"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}