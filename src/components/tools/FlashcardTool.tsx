import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, Check, X, Undo, RefreshCw, ThumbsUp, AlertCircle } from 'lucide-react';
import { generateFlashcards, StudySession } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface FlashcardToolProps {
  session: StudySession;
  onUpdate: (updates: Partial<StudySession>) => void;
}

export const FlashcardTool: React.FC<FlashcardToolProps> = ({ session, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);
  const [practiceCount, setPracticeCount] = useState(0);
  const [history, setHistory] = useState<number[]>([]); // To support undo/back tracking

  const cards = session.flashcards || null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const geminiTopics = session.topicsHierarchy?.map(t => t.areaName) || [];
      const generated = await generateFlashcards(session.materialText, geminiTopics);
      onUpdate({ flashcards: generated });
      setCurrentIndex(0);
      setIsFlipped(false);
      setMasteredCount(0);
      setPracticeCount(0);
      setHistory([]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (status: 'mastered' | 'practice') => {
    if (!cards) return;
    
    setHistory(prev => [...prev, currentIndex]);
    if (status === 'mastered') {
      setMasteredCount(prev => prev + 1);
    } else {
      setPracticeCount(prev => prev + 1);
    }

    setIsFlipped(false);
    
    // Transition card index with delayed effect so state flips don't render back-side instantly
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
    }, 150);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const lastIndex = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setCurrentIndex(lastIndex);
    setIsFlipped(false);
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setMasteredCount(0);
    setPracticeCount(0);
    setHistory([]);
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6 text-center py-12">
        <div className="relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-20 h-20 rounded-full border-4 border-brand-500/10 border-t-brand-500"
          />
          <Brain className="w-8 h-8 text-brand-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div>
          <h3 className="text-xl font-bold mb-2">Destillerar begrepp...</h3>
          <p className="text-zinc-500 text-sm max-w-xs mx-auto">AI skapar anpassade minneskort av de absolut viktigaste definitionerna.</p>
        </div>
      </div>
    );
  }

  // Completed State
  if (cards && currentIndex >= cards.length) {
    const successRate = Math.round((masteredCount / cards.length) * 100);
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 md:p-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6"
        >
          <ThumbsUp className="w-8 h-8 text-emerald-400" />
        </motion.div>
        <h3 className="text-3xl font-display font-bold mb-2">Bra jobbat!</h3>
        <p className="text-zinc-500 text-sm max-w-sm mb-6 leading-relaxed">
          Du har repeterat alla {cards.length} begrepp. Du kände dig självsäker på <span className="text-emerald-400 font-bold">{successRate}%</span> av materialet.
        </p>

        <div className="flex gap-4">
          <button 
            onClick={handleReset}
            className="px-6 py-3 rounded-2xl bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Starta om
          </button>
          <button 
            onClick={handleGenerate}
            className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Generera nya
          </button>
        </div>
      </div>
    );
  }

  // Play Active State
  if (cards && cards.length > 0) {
    const card = cards[currentIndex];
    return (
      <div className="max-w-xl mx-auto h-full flex flex-col justify-center space-y-8 py-6">
        
        {/* Header Indicator */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black text-brand-400 uppercase tracking-widest leading-none">Minneskort {currentIndex + 1} av {cards.length}</span>
          <div className="flex gap-1">
            {cards.map((_, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "w-4 h-1 rounded-full transition-all duration-300",
                  idx === currentIndex ? "bg-brand-500 w-8" : idx < currentIndex ? "bg-emerald-500/40" : "bg-white/5"
                )}
              />
            ))}
          </div>
        </div>

        {/* 3D Flip Card Container */}
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="perspective-1000 h-80 w-full cursor-pointer relative"
        >
          <div className={cn(
            "card-inner w-full h-full relative transition-transform duration-500 transform-style-3d",
            isFlipped ? "rotate-y-180" : ""
          )}>
            
            {/* Front Card Panel */}
            <div className={cn(
              "absolute inset-0 backface-hidden rounded-3xl p-8 bg-[#0c0c0c] border border-white/10 flex flex-col justify-between shadow-2xl overflow-hidden group transition-all duration-500",
              isFlipped ? "opacity-0 pointer-events-none -z-10" : "opacity-100 z-10"
            )}>
              <div className="absolute top-0 right-0 p-6">
                 <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-wider bg-white/5 px-2.5 py-1 rounded-lg">Klicka för att vända</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-500/5 border border-brand-500/10 flex items-center justify-center text-brand-400">
                <Brain className="w-5 h-5" />
              </div>
              <div className="my-auto">
                <h3 className="text-2xl md:text-3xl font-display font-medium text-center text-zinc-100 leading-snug break-words">
                  {card.term}
                </h3>
              </div>
              <div className="text-center text-[11px] text-zinc-500 font-medium">Baksidan förklarar begreppet ingående</div>
            </div>

            {/* Back Card Panel */}
            <div className={cn(
              "absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-8 bg-brand-500/[0.03] border border-brand-500/20 flex flex-col justify-between shadow-brand-500/5 shadow-2xl overflow-hidden transition-all duration-500",
              isFlipped ? "opacity-100 z-10" : "opacity-0 pointer-events-none -z-10"
            )}>
               <div className="absolute top-0 right-0 p-6">
                 <span className="text-[9px] font-bold text-brand-400 uppercase tracking-wider bg-brand-500/10 px-2.5 py-1 rounded-lg">Klicka för att vända</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="my-auto overflow-y-auto max-h-[160px] custom-scrollbar text-center pr-2">
                <p className="text-lg md:text-xl text-zinc-200 leading-relaxed font-sans font-medium">
                  {card.definition}
                </p>
              </div>
              <div className="text-center text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Klicka för att vända tillbaka</div>
            </div>

          </div>
        </div>

        {/* Buttons Row */}
        <div className="flex flex-col space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAction('practice')}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white hover:border-transparent text-red-400 font-bold transition-all shadow-lg text-sm"
            >
              <X className="w-4 h-4 shrink-0" /> Behöver öva mer
            </button>
            <button
              onClick={() => handleAction('mastered')}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white hover:border-transparent text-emerald-400 font-bold transition-all shadow-lg text-sm"
            >
              <Check className="w-4 h-4 shrink-0" /> Kan detta!
            </button>
          </div>

          <div className="flex items-center justify-between px-3">
            <button
              disabled={history.length === 0}
              onClick={handleUndo}
              className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-400 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <Undo className="w-3.5 h-3.5" /> Ångra föregående
            </button>
            <span className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">
              Självsäker: {masteredCount} | Övar: {practiceCount}
            </span>
          </div>
        </div>

      </div>
    );
  }

  // Initial State
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-6 md:p-12">
      <div className="w-20 h-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center mb-6 group overflow-hidden relative">
        <div className="absolute inset-0 bg-brand-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <Brain className="w-10 h-10 text-zinc-600 group-hover:text-brand-400 transition-colors" />
      </div>
      <h3 className="text-2xl font-bold mb-3">Interaktiva Minneskort</h3>
      <p className="text-zinc-500 max-w-xs mb-8 leading-relaxed text-sm">
        Använd AI för att upptäcka och konvertera rörig text till pedagogiska instuderingskort med aktiv inlärningsmetodik.
      </p>
      <button 
        onClick={handleGenerate}
        className="px-10 py-4 rounded-2xl bg-brand-500 text-white font-bold hover:scale-105 transition-transform shadow-xl shadow-brand-500/20 flex items-center gap-2"
      >
        <Sparkles className="w-5 h-5" /> Generera Flashcards
      </button>
    </div>
  );
};
