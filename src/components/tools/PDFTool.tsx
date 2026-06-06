import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, Sparkles, BrainCircuit, Book, ShieldCheck, AlertCircle } from 'lucide-react';
import { extractTextFromPDF } from '../../services/pdfService';
import { analyzePDF } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface AnalysisResult {
  summary: string;
  keyTopics: string[];
  flashcards: { term: string; definition: string }[];
  studyTip: string;
}

export const PDFTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Välj en giltig PDF-fil.');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const text = await extractTextFromPDF(file);
      const analysis = await analyzePDF(text);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError('Det gick inte att analysera PDF:en. Den kan vara för stor eller komplex.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-400">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">PDF-analyscenter</h2>
            <p className="text-zinc-500 text-sm italic">Analysera läroböcker, föreläsningsbilder och forskningsartiklar.</p>
          </div>
        </div>

        {/* Upload Area */}
        {!result && !loading && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "p-12 border-2 border-dashed rounded-[3rem] text-center transition-all",
              file ? "border-brand-500/50 bg-brand-500/5 shadow-2xl" : "border-white/10 hover:border-white/20 bg-white/5"
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f?.type === 'application/pdf') setFile(f);
            }}
          >
            <input 
              type="file" 
              accept=".pdf" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
            />
            
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              {file ? (
                <FileText className="w-10 h-10 text-brand-400" />
              ) : (
                <Upload className="w-10 h-10 text-zinc-600" />
              )}
            </div>
            
            <h3 className="text-xl font-bold mb-2">
              {file ? file.name : "Välj en PDF-fil"}
            </h3>
            <p className="text-zinc-500 text-sm max-w-xs mx-auto mb-8">
              Dra och släpp ditt studiematerial här eller klicka för att bläddra bland filer.
            </p>

            <div className="flex gap-4 justify-center">
               {!file ? (
                 <button 
                   onClick={() => fileInputRef.current?.click()}
                   className="px-8 py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all"
                 >
                   Välj fil
                 </button>
               ) : (
                 <button 
                   onClick={handleAnalyze}
                   className="px-8 py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 transition-all glow-blue flex items-center gap-2"
                 >
                   <Sparkles className="w-4 h-4" /> Starta AI-analys
                 </button>
               )}
            </div>
            
            {error && (
              <div className="mt-6 flex items-center justify-center gap-2 text-red-400 text-xs font-medium">
                <AlertCircle className="w-3 h-3" /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="h-[400px] flex flex-col items-center justify-center space-y-6 text-center">
            <div className="w-16 h-16 relative">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-brand-500 border-t-transparent rounded-full"
              />
              <FileText className="w-8 h-8 text-brand-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2">AI-bearbetning...</h3>
              <p className="text-zinc-500 max-w-sm mx-auto">Extraherar text och identifierar nyckelämnen. Detta tar vanligtvis 10-15 sekunder.</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid lg:grid-cols-3 gap-8"
          >
             {/* Summary & Topics */}
            <div className="lg:col-span-2 space-y-8">
              <div className="glass-morphism rounded-[2rem] p-8 md:p-12 relative overflow-hidden group">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                   Sammanfattningsanalys
                </h3>
                <p className="text-zinc-400 leading-relaxed text-lg mb-8 italic">
                  {result.summary}
                </p>
                
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Identifierade nyckelkoncept</h4>
                  <div className="flex flex-wrap gap-2">
                    {result.keyTopics.map((topic, i) => (
                      <span key={i} className="px-4 py-2 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-[2rem] bg-gradient-to-br from-green-500/10 to-transparent border border-green-500/20 flex flex-col md:flex-row gap-6 items-center">
                 <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-8 h-8 text-green-500" />
                 </div>
                 <div>
                    <h4 className="font-bold mb-1">Studietips</h4>
                    <p className="text-zinc-400 text-sm italic">{result.studyTip}</p>
                 </div>
              </div>
            </div>

            {/* Flashcards Panel */}
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Genererade flashcards</h3>
              <div className="space-y-4">
                {result.flashcards.map((card, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-accent-purple/50 transition-all cursor-help group"
                  >
                    <div className="flex items-center gap-2 mb-2 text-accent-purple font-bold text-[10px] uppercase tracking-tighter">
                       <BrainCircuit className="w-3 h-3" /> Term {i + 1}
                    </div>
                    <h5 className="font-bold text-white mb-3">{card.term}</h5>
                    <p className="text-zinc-500 text-xs leading-relaxed group-hover:text-zinc-300 transition-colors">{card.definition}</p>
                  </motion.div>
                ))}
              </div>
              
              <button 
                onClick={() => {
                  setResult(null);
                  setFile(null);
                }}
                className="w-full py-4 rounded-xl border border-white/10 text-zinc-500 hover:text-white hover:bg-white/5 transition-all text-sm font-bold mt-8"
              >
                Analysera en annan PDF
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
