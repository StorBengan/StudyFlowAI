import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Check, Clock, Sparkles, AlertCircle, RefreshCw, CheckCircle2, ChevronRight, Activity, BookOpen, Layers } from 'lucide-react';
import { StudySession, adjustStudyPlan } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface StudyPlanToolProps {
  session: StudySession;
  onUpdate: (updates: Partial<StudySession>) => void;
}

export const StudyPlanTool: React.FC<StudyPlanToolProps> = ({ session, onUpdate }) => {
  const [adjusting, setAdjusting] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const plan = session.plan;

  // Load completed tasks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`study-tasks-[${session.id}]`);
      if (stored) {
        setCompletedTasks(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load completed tasks:", e);
    }
  }, [session.id]);

  // Save completed tasks to localStorage
  const saveCompletedTasks = (newTasks: string[]) => {
    setCompletedTasks(newTasks);
    try {
      localStorage.setItem(`study-tasks-[${session.id}]`, JSON.stringify(newTasks));
    } catch (e) {
      console.error("Failed to save completed tasks:", e);
    }
  };

  const handleToggleTask = (day: number, taskIndex: number) => {
    const taskId = `day-${day}-task-${taskIndex}`;
    const newTasks = completedTasks.includes(taskId)
      ? completedTasks.filter(id => id !== taskId)
      : [...completedTasks, taskId];
    saveCompletedTasks(newTasks);
  };

  const handleAdjust = async () => {
    if (!plan) return;
    setAdjusting(true);
    try {
      const weaknesses = session.quizPerformance.length > 0 
        ? session.quizPerformance[session.quizPerformance.length - 1].weaknesses 
        : ["allmän förståelse"];
        
      const newPlan = await adjustStudyPlan(plan, weaknesses);
      onUpdate({ plan: newPlan });
    } catch (err) {
      console.error(err);
    } finally {
      setAdjusting(false);
    }
  };

  if (!plan) return (
    <div className="h-full flex flex-col items-center justify-center text-center p-12">
      <AlertCircle className="w-12 h-12 text-zinc-600 mb-4" />
      <h3 className="text-xl font-bold">Ingen plan hittades</h3>
      <p className="text-zinc-500 text-sm">Något gick fel vid genereringen. Försök byta till en annan flik.</p>
    </div>
  );

  // Compute progress analytics
  const totalTasks = plan.days.reduce((acc, curr) => acc + curr.tasks.length, 0);
  const completedCount = plan.days.reduce((acc, curr) => {
    let dayCount = 0;
    curr.tasks.forEach((_, i) => {
      if (completedTasks.includes(`day-${curr.day}-task-${i}`)) {
        dayCount++;
      }
    });
    return acc + dayCount;
  }, 0);

  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header Info with Progress Structure Tracker */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 rounded-3xl bg-white/[0.02] border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[50px] rounded-full pointer-events-none" />
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.2em] bg-cyan-900/10 px-2 py-0.5 rounded border border-cyan-500/10">PEDAGOGIK</span>
            <span className="text-zinc-600 text-xs">•</span>
            <span className="text-zinc-500 text-xs font-bold font-mono">Anpassad efter källtext</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Din Personliga Studieplan</h2>
          <p className="text-zinc-400 text-xs font-semibold">Taktisk inlärning anpassad efter provdatumet: {session.examDate}</p>
        </div>

        {/* Dynamic Glowing Progress Circle/Structure */}
        <div className="flex items-center gap-4 shrink-0 p-4 bg-zinc-950/40 rounded-2xl border border-white/5">
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="20"
                className="stroke-zinc-800"
                strokeWidth="3.5"
                fill="transparent"
              />
              <motion.circle
                cx="24"
                cy="24"
                r="20"
                className="stroke-cyan-500"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 20}
                animate={{ strokeDashoffset: 2 * Math.PI * 20 * (1 - progressPercent / 100) }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </svg>
            <span className="absolute text-[10px] font-black text-white font-mono">{progressPercent}%</span>
          </div>
          <div>
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-wider block mb-0.5">Din Studieprogression</span>
            <span className="text-xs font-extrabold text-cyan-400 font-mono">
              {completedCount} av {totalTasks} uppgifter bockade
            </span>
          </div>
        </div>

        {/* Custom Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={handleAdjust}
            disabled={adjusting}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs font-extrabold text-zinc-300 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50 duration-200"
          >
            {adjusting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400/20" />}
            Anpassa efter svagheter
          </button>
        </div>
      </div>

      {/* Progress Bar (Interactive feedback line) */}
      <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden relative">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full bg-cyan-500 shadow-[0_0_12px_rgba(34,211,238,0.5)] rounded-full"
        />
      </div>

      {/* Days Schedule Timeline Grid */}
      <div className="space-y-10">
        {plan.days.map((day, idx) => {
          // Dynamic presentation logic to avoid generic fields
          const isHighPrio = day.priority === 'High';
          const isMedPrio = day.priority === 'Medium';
          
          // Difficulty Badge
          const difficultyLabel = isHighPrio ? "Komplex (A-nivå)" : isMedPrio ? "Syntes (C-nivå)" : "Repetitiv (E-nivå)";
          const difficultyClass = isHighPrio 
            ? "text-red-400 bg-red-400/5 border-red-400/10 shadow-[0_0_10px_rgba(248,113,113,0.1)]" 
            : isMedPrio 
            ? "text-amber-400 bg-amber-400/5 border-amber-400/10" 
            : "text-emerald-400 bg-emerald-400/5 border-emerald-400/10";

          return (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="w-full"
            >
              <div className="p-8 sm:p-10 rounded-3xl bg-[#09090b]/40 border border-white/5 hover:border-white/10 transition-all duration-300 relative shadow-xl backdrop-blur-md">
                
                {/* Corner priority background glow */}
                {isHighPrio && (
                  <div className="absolute top-4 right-6 text-[9px] font-black uppercase text-red-500 bg-red-500/10 border border-red-500/15 rounded-md tracking-widest px-2.5 py-0.5">
                    HÖG PRIORITET
                  </div>
                )}
                
                {/* Large Beautiful Card Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-white/5 pb-6">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-black text-lg border transition-all duration-300 shadow-inner",
                      isHighPrio 
                        ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]" 
                        : isMedPrio
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-500"
                    )}>
                      {day.day}
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] block">STUDIEDAG {day.day}</span>
                      <h3 className="text-xl font-display font-medium text-white tracking-tight leading-tight mt-0.5">{day.title}</h3>
                    </div>
                  </div>
                  
                  {/* Difficulty badge & status */}
                  <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                    <span className={cn("px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md border", difficultyClass)}>
                      {difficultyLabel}
                    </span>
                  </div>
                </div>

                {/* Subconcepts AND Tasks in an elegant side-by-side or stacked grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column (Topics / Topics list, 5/12) */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-cyan-400" />
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] font-mono">Ämnesområden / Fokus</span>
                    </div>
                    <div className="space-y-2.5">
                      {day.topics.map((t, i) => (
                        <div key={i} className="flex items-start gap-2.5 p-4 rounded-2xl bg-white/[0.015] border border-white/5 hover:border-white/10 transition-all text-sm font-semibold text-zinc-300 animate-fade-in">
                          <Layers className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column (Tasks list checklist, 7/12) */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] font-mono">Praktiska Uppgifter</span>
                    </div>
                    <ul className="space-y-3">
                      {day.tasks.map((task, i) => {
                        const taskId = `day-${day.day}-task-${i}`;
                        const isChecked = completedTasks.includes(taskId);
                        
                        return (
                          <motion.li 
                            key={i} 
                            onClick={() => handleToggleTask(day.day, i)}
                            whileHover={{ x: 4 }}
                            className={cn(
                              "flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer text-sm select-none font-medium leading-relaxed",
                              isChecked 
                                ? "bg-cyan-500/[0.02] border-cyan-500/20 text-zinc-500 line-through" 
                                : "bg-white/[0.015] border-white/5 text-zinc-300 hover:bg-white/[0.04] hover:border-white/10"
                            )}
                          >
                            <div className={cn(
                              "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200",
                              isChecked 
                                ? "bg-cyan-500 border-cyan-500 text-black shadow-[0_0_10px_rgba(34,211,238,0.3)]" 
                                : "border-zinc-700 bg-black/40"
                            )}>
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3.5px]" />}
                            </div>
                            <span>{task}</span>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
