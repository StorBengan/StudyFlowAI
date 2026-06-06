import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BrainCircuit, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Trophy, 
  ArrowRight, 
  AlertCircle,
  Wand2,
  RefreshCw,
  Check
} from 'lucide-react';
import { generateQuiz, adjustStudyPlan, QuizQuestion, StudySession } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface QuizToolProps {
  session: StudySession;
  onUpdate: (updates: Partial<StudySession>) => void;
}

export const QuizTool: React.FC<QuizToolProps> = ({ session, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  
  // Track specific topics or questions answered incorrectly
  const [wrongAnswersList, setWrongAnswersList] = useState<string[]>([]);
  const [isAdjustingPlan, setIsAdjustingPlan] = useState(false);
  const [planAdjustedSuccess, setPlanAdjustedSuccess] = useState(false);

  const quizzes = session.quizzes || null;

  const handleStart = async () => {
    setLoading(true);
    setWrongAnswersList([]);
    setPlanAdjustedSuccess(false);
    try {
      const geminiTopics = session.topicsHierarchy?.map(t => t.areaName) || [];
      const result = await generateQuiz(session.materialText, geminiTopics);
      onUpdate({ quizzes: result });
      setCurrentQuestionIndex(0);
      setScore(0);
      setShowResult(false);
      setSelectedOption(null);
      setIsAnswered(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    
    const currentQuestion = quizzes![currentQuestionIndex];
    if (index === currentQuestion.correctAnswer) {
      setScore(score + 1);
    } else {
      // Append the question or key concept to wrongAnswersList for adaptive planning
      setWrongAnswersList(prev => [...prev, currentQuestion.question]);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex + 1 < quizzes!.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
      
      // Save quiz results in academic record list
      const finalScorePercentage = (score / quizzes!.length) * 100;
      onUpdate({ 
        quizPerformance: [
          ...session.quizPerformance, 
          { score: finalScorePercentage, weaknesses: wrongAnswersList }
        ] 
      });
    }
  };

  const handleAdaptPlan = async () => {
    if (wrongAnswersList.length === 0 || !session.plan) return;
    
    setIsAdjustingPlan(true);
    try {
      const updatedPlan = await adjustStudyPlan(session.plan, wrongAnswersList);
      onUpdate({ plan: updatedPlan });
      setPlanAdjustedSuccess(true);
    } catch (err) {
      console.error("Adaptive adjustment error:", err);
    } finally {
      setIsAdjustingPlan(false);
    }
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
          <BrainCircuit className="w-8 h-8 text-brand-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div>
          <h3 className="text-xl font-bold mb-2">Skapar ditt anpassade quiz...</h3>
          <p className="text-zinc-500 text-sm max-w-sm mx-auto">Vår AI kammar igenom ditt källmaterial för att generera pedagogiska flervalsfrågor och djupa förklaringar.</p>
        </div>
      </div>
    );
  }

  if (showResult) {
    const totalQuestions = quizzes?.length || 5;
    const percentage = Math.round((score / totalQuestions) * 100);
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-xl mx-auto">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-6"
        >
          <Trophy className="w-10 h-10 text-brand-400" />
        </motion.div>
        
        <h2 className="text-4xl font-display font-bold mb-2">{percentage}% Rätt!</h2>
        <p className="text-zinc-500 mb-8">Du besvarade {score} av {totalQuestions} frågor helt korrekt.</p>
        
        {/* Adaptive section based on mistakes */}
        {wrongAnswersList.length > 0 && (
          <div className="w-full p-6 rounded-3xl bg-[#0c0c0c] border border-white/5 text-left mb-8 space-y-4">
             <div className="flex items-center gap-2 text-amber-500 text-xs font-bold uppercase tracking-wider">
               <AlertCircle className="w-4 h-4" /> Behov av förstärkning identifierat
             </div>
             <p className="text-xs text-zinc-400 leading-relaxed">
               AI upptäckte utmaningar gällande {wrongAnswersList.length} områden. Du kan låta AI skriva om din aktiva studieplan för att automatiskt schemalägga extra fokus och repetition för dessa koncept.
             </p>
             
             {planAdjustedSuccess ? (
               <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold flex items-center gap-2">
                 <Check className="w-4 h-4" /> Studieplanen har uppdaterats för att åtgärda dina svårigheter!
               </div>
             ) : (
               <button
                 onClick={handleAdaptPlan}
                 disabled={isAdjustingPlan}
                 className="w-full py-3 rounded-xl bg-brand-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-brand-600 active:scale-[0.98] transition-all disabled:opacity-40"
               >
                 {isAdjustingPlan ? (
                   <>
                     <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
                     Anpassar Studieplan...
                   </>
                 ) : (
                   <>
                     <Wand2 className="w-4 h-4" /> Anpassa studieplan utifrån mina fel
                   </>
                 )}
               </button>
             )}
          </div>
        )}

        <div className="flex gap-4">
          <button 
            onClick={handleStart}
            className="px-6 py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Gör om Quiz
          </button>
          <button 
             onClick={() => setShowResult(false)} 
             className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all"
          >
            Stäng resultat
          </button>
        </div>
      </div>
    );
  }

  if (quizzes) {
    const q = quizzes[currentQuestionIndex];
    return (
      <div className="max-w-2xl mx-auto h-full flex flex-col justify-center py-6">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-black text-brand-400 uppercase tracking-[0.2em]">Fråga {currentQuestionIndex + 1} av {quizzes.length}</span>
            <div className="flex gap-1.5">
              {quizzes.map((_, i) => (
                <div key={i} className={cn(
                  "w-6 h-1 rounded-full transition-all duration-300",
                  i === currentQuestionIndex ? "bg-brand-500 w-10 animate-pulse" : i < currentQuestionIndex ? "bg-emerald-500/35" : "bg-white/5"
                )} />
              ))}
            </div>
          </div>
          <h2 className="text-2xl font-display font-bold leading-tight text-zinc-100">{q.question}</h2>
        </div>

        <div className="grid gap-3">
          {q.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              disabled={isAnswered}
              className={cn(
                "w-full p-5 rounded-2xl border text-left transition-all relative flex items-center justify-between group cursor-pointer",
                isAnswered 
                  ? idx === q.correctAnswer 
                    ? "bg-green-500/10 border-green-500/50 text-green-400 shadow-[0_0_15px_rgba(16,185,129,0.05)]" 
                    : selectedOption === idx 
                      ? "bg-red-500/10 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.05)]" 
                      : "bg-white/5 border-white/10 opacity-30 cursor-not-allowed"
                  : "bg-white/5 border-white/10 hover:border-brand-500/40 hover:bg-white/[0.06]"
              )}
            >
              <div className="flex items-center gap-4">
                 <div className={cn(
                   "w-6 h-6 rounded-lg text-[10px] uppercase font-black tracking-widest flex items-center justify-center border",
                   isAnswered
                     ? idx === q.correctAnswer
                       ? "bg-green-500/20 border-green-500/40 text-green-400"
                       : selectedOption === idx
                         ? "bg-red-500/20 border-red-500/40 text-red-400"
                         : "bg-white/5 border-white/5 text-zinc-600"
                     : "bg-white/5 border-white/10 text-zinc-400 group-hover:border-brand-500/40 group-hover:text-white transition-colors"
                 )}>
                    {String.fromCharCode(65 + idx)}
                 </div>
                 <span className="text-sm font-medium">{option}</span>
              </div>
              
              {isAnswered && idx === q.correctAnswer && <CheckCircle2 className="w-5 h-5 shrink-0 text-green-400" />}
              {isAnswered && selectedOption === idx && idx !== q.correctAnswer && <XCircle className="w-5 h-5 shrink-0 text-red-400" />}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {isAnswered && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-8"
            >
              <div className="p-5 rounded-2xl bg-[#0c0c0c] border border-white/5 mb-6">
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                  <span className="font-bold text-brand-400 mr-2 uppercase tracking-wide">Förklaring:</span>
                  {q.explanation}
                </p>
              </div>
              <button 
                onClick={handleNext}
                className="w-full py-4 rounded-xl bg-brand-500 text-white font-bold flex items-center justify-center gap-2 hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/20"
              >
                Nästa fråga <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-6 md:p-12">
      <div className="w-20 h-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center mb-6 group overflow-hidden relative">
        <div className="absolute inset-0 bg-brand-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <BrainCircuit className="w-10 h-10 text-zinc-600 group-hover:text-brand-400 transition-colors" />
      </div>
      <h3 className="text-2xl font-bold mb-3">Testa dina kunskaper</h3>
      <p className="text-zinc-500 max-w-sm mb-8 leading-relaxed text-sm">
        Låt AI finkamma ditt uppladdade material och skapa ett anpassat prov. Identifiera svaga punkter och justera ditt studieschema i realtid.
      </p>
      <button 
        onClick={handleStart}
        className="px-10 py-4 rounded-2xl bg-brand-500 text-white font-bold hover:scale-105 transition-transform shadow-xl shadow-brand-500/20 flex items-center gap-2"
      >
        <Sparkles className="w-5 h-5" /> Generera Snabbquiz
      </button>
    </div>
  );
};
