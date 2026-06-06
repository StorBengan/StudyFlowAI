import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StudySession, TopicHierarchyItem, generateTTSAudio } from '../../services/geminiService';
import { ModuleSelector } from './ModuleSelector';
import { StudyPlanTool } from '../tools/StudyPlanTool';
import { SummarizerTool } from '../tools/SummarizerTool';
import { QuizTool } from '../tools/QuizTool';
import { TutorTool } from '../tools/TutorTool';
import { FlashcardTool } from '../tools/FlashcardTool';
import { PodcastTool } from '../tools/PodcastTool';
import { WorkspaceSetupView } from './WorkspaceSetupView';
import { 
  Clock, 
  Calendar, 
  AlertTriangle, 
  Zap, 
  Volume2, 
  Play, 
  Pause, 
  Sparkles, 
  Target, 
  Brain, 
  BookOpen, 
  CheckCircle2, 
  ChevronDown, 
  TrendingUp, 
  Award, 
  ListTodo, 
  Flame, 
  CornerDownRight, 
  RotateCcw,
  Activity,
  Headphones,
  Check,
  ShieldCheck,
  Bookmark,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface WorkspaceViewProps {
  session: StudySession;
  onUpdate: (id: string, updates: Partial<StudySession>) => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({ session, onUpdate }) => {
  const [activeModule, setActiveModule] = useState<'overview' | 'plan' | 'summary' | 'quiz' | 'flashcards' | 'tutor' | 'podcast'>('overview');
  const [expandedTopicIdx, setExpandedTopicIdx] = useState<number | null>(0);
  
  // Dashboard Audio State
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [progress, setProgress] = useState<number>(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const dashboardAudioRef = useRef<HTMLAudioElement | null>(null);

  // Dynamic progress variables from Study Plan
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const plan = session.plan;

  // Cleanup audio on unmount or tab change
  useEffect(() => {
    return () => {
      if (dashboardAudioRef.current) {
        dashboardAudioRef.current.pause();
        setIsPlaying(false);
      }
    };
  }, [activeModule]);

  // Read study plan progress from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`study-tasks-[${session.id}]`);
      if (stored) {
        setCompletedTasks(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load completed tasks in workspace dashboard:", e);
    }
  }, [session.id, activeModule]);

  // Compute tasks metrics
  const totalTasks = plan?.days.reduce((acc, curr) => acc + curr.tasks.length, 0) || 0;
  const completedCount = plan?.days.reduce((acc, curr) => {
    let dayCount = 0;
    curr.tasks.forEach((_, i) => {
      if (completedTasks.includes(`day-${curr.day}-task-${i}`)) {
        dayCount++;
      }
    });
    return acc + dayCount;
  }, 0) || 0;

  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Calculate exam countdown days
  const getDaysUntilExam = () => {
    if (!session.examDate) return 0;
    const exam = new Date(session.examDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays < 0 ? 0 : diffDays;
  };

  const daysRemaining = getDaysUntilExam();

  // Dynamic Greeting based on Swedish local time
  const getGreetingSwedish = () => {
    const hours = new Date().getHours();
    if (hours < 10) return "God morgon";
    if (hours < 17) return "Hej";
    return "God kväll";
  };

  const handlePlayAudioBrief = async () => {
    const transcript = session.summary?.audioTranscript;
    if (!transcript) return;

    if (audioUrl) {
      if (isPlaying) {
        dashboardAudioRef.current?.pause();
        setIsPlaying(false);
      } else {
        dashboardAudioRef.current?.play().catch(e => console.error(e));
        setIsPlaying(true);
      }
      return;
    }

    setAudioLoading(true);
    setAudioError(null);
    try {
      const base64Data = await generateTTSAudio(transcript);
      const binary = atob(base64Data);
      const array = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([array], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      const audio = new Audio(url);
      dashboardAudioRef.current = audio;
      audio.playbackRate = playbackRate;

      audio.addEventListener('timeupdate', () => {
        if (audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setProgress(0);
      });

      audio.play().catch(e => console.error(e));
      setIsPlaying(true);
    } catch (err: any) {
      console.error("Dashboard TTS backend error:", err);
      setAudioError(err?.message || "Ljudgenereringen kan inte utföras just nu. Kontrollera din Gemini API-nyckel.");
      setIsPlaying(false);
    } finally {
      setAudioLoading(false);
    }
  };

  const handleSpeedChange = () => {
    const nextRate = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(nextRate);
    if (dashboardAudioRef.current) {
      dashboardAudioRef.current.playbackRate = nextRate;
    }
  };

  const handleResetAudio = () => {
    if (dashboardAudioRef.current) {
      dashboardAudioRef.current.currentTime = 0;
      dashboardAudioRef.current.play().catch(e => console.error(e));
      setIsPlaying(true);
    }
  };

  const formatAudioTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const currentSeconds = dashboardAudioRef.current 
    ? Math.round(dashboardAudioRef.current.currentTime) 
    : 0;
  
  const totalSeconds = dashboardAudioRef.current 
    ? Math.round(dashboardAudioRef.current.duration || 300) 
    : 300;

  // Render setup view if no content loaded
  const hasMaterial = session.materialText && session.plan;

  if (!hasMaterial) {
    return (
      <div className="w-full flex-grow flex flex-col">
        <div className="flex-grow bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 md:p-8 relative backdrop-blur-3xl flex flex-col justify-start">
          <WorkspaceSetupView session={session} onUpdate={onUpdate} />
        </div>
      </div>
    );
  }

  // Fallback for topicsHierarchy if missing
  const activeHierarchy: TopicHierarchyItem[] = (session.topicsHierarchy && session.topicsHierarchy.length > 0)
    ? session.topicsHierarchy
    : (session.summary?.keyPoints || []).map((topic, i) => {
        const isFirst = i === 0;
        const isEven = i % 2 === 0;
        return {
          areaName: topic,
          importanceLevel: isFirst ? 'High' : isEven ? 'Medium' : 'Low',
          difficultyLevel: isFirst ? 'Complex' : isEven ? 'Synthesis' : 'Basic',
          recommendedHours: isFirst ? '3-4 timmar' : '1-2 timmar',
          spacingNeed: isFirst ? 'High' : 'Medium',
          subconcepts: [
            {
              name: `Djuptillämpning av ${topic.toLowerCase()}`,
              explanation: `Fokusera på centrala principer, metodik samt bärande förklaringsmodeller inom "${topic}".`,
              examLikelihood: isFirst ? 'Very High' : 'High'
            },
            {
              name: `Teori och begreppsförståelse`,
              explanation: `Att memorera definitioner, orsakssamband och formler baserade på betygskriterierna.`,
              examLikelihood: isEven ? 'High' : 'Medium'
            }
          ]
        };
      });

  return (
    <div className="w-full flex-grow flex flex-col space-y-6">
      
      {/* Dynamic Header Section */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.2em] bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/15">
              STUDYSPACE COHORT
            </span>
            {session.priority === 'speed' ? (
              <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/15 text-[10px] font-bold text-amber-500 flex items-center gap-1.5 font-mono">
                <Zap className="w-3 h-3 fill-amber-500/10" /> SNABB REPETITION
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/15 text-[10px] font-bold text-cyan-500 flex items-center gap-1.5 font-mono">
                <Brain className="w-3 h-3" /> DJUP PEDAGOGIK
              </span>
            )}
            <span className="text-zinc-600 font-bold">•</span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-[9px] text-zinc-400 font-bold tracking-wide uppercase font-mono">
              LEVEL: {session.complexity || "Gymnasienivå"}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-display font-black tracking-tight text-white leading-tight">
            {session.subject}
          </h1>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400 font-semibold font-mono">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-cyan-500" /> Provdatum: {session.examDate}
            </span>
            <span className="text-zinc-700 font-bold">/</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-500" /> {session.hoursPerDay}h intensitet per dag
            </span>
            {daysRemaining > 0 && (
              <>
                <span className="text-zinc-700 font-bold">/</span>
                <span className="text-cyan-400 font-extrabold flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> {daysRemaining} dagar kvar
                </span>
              </>
            )}
          </div>
        </div>

        {/* Modular Navigation */}
        <div className="shrink-0 self-start lg:self-center">
          <ModuleSelector activeModule={activeModule} onModuleChange={setActiveModule} />
        </div>
      </header>

      {/* Primary Workspace Window */}
      <div className="flex-grow bg-white/[0.015] border border-white/5 rounded-[2.5rem] p-6 md:p-8 relative backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
        
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, scale: 0.99, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.01, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-full"
          >
            
            {/* OVERVIEW MODULE: THE EXECUTIVE DASHBOARD */}
            {activeModule === 'overview' && (
              <div className="space-y-8 pb-4">
                
                {/* Visual Banner Welcome */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-br from-cyan-950/15 via-transparent to-transparent border border-cyan-500/10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/[0.03] blur-[60px] rounded-full pointer-events-none" />
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-cyan-400 tracking-[0.2em] block">STUDIESTATUS-BRIEFING</span>
                    <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
                      {getGreetingSwedish()}, dags att uppnå betygsmålen!
                    </h2>
                    <p className="text-zinc-400 text-xs font-medium max-w-xl leading-relaxed">
                      AI-coachen har bearbetat materialet och genererat en optimal inlärningsstruktur. Nedan ser du den identifierade begreppshierarkin, studiestatistik samt en interaktiv ljudguide.
                    </p>
                  </div>
                  
                  {/* Countdown Badge */}
                  <div className="p-4 bg-zinc-950/45 border border-white/5 rounded-2xl shrink-0 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/5 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Flame className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-zinc-500 uppercase tracking-wider block font-mono">Dagar till examination</span>
                      <span className="text-base font-extrabold text-white font-mono">{daysRemaining} dagar</span>
                    </div>
                  </div>
                </div>

                {/* Bento Grid layout */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  
                  {/* Left Column (3/5): Main Info & Spacing */}
                  <div className="lg:col-span-3 space-y-6">
                    
                    {/* Semantic Concept Map Tree */}
                    <div className="p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5 space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/[0.02] blur-[50px] rounded-full pointer-events-none" />
                      
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-cyan-400" />
                          <span className="text-[10px] uppercase font-black tracking-widest text-zinc-300">Semantisk Kunskapshierarki</span>
                        </div>
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Klicka för att vika ut</span>
                      </div>

                      <div className="space-y-3">
                        {activeHierarchy.map((item, topicIdx) => {
                          const isExpanded = expandedTopicIdx === topicIdx;
                          
                          // Priorities mapped to svenska
                          const isHigh = item.importanceLevel === 'High';
                          const isMed = item.importanceLevel === 'Medium';
                          const levelLabel = isHigh ? "Mest centralt" : isMed ? "Viktigt (Medel)" : "Komplement";
                          const levelColor = isHigh 
                            ? "text-rose-400 bg-rose-400/5 border-rose-400/10" 
                            : isMed 
                            ? "text-amber-400 bg-amber-400/5 border-amber-400/10" 
                            : "text-zinc-500 bg-zinc-500/5 border-zinc-500/10";
                          
                          // Difficulties
                          const isComplex = item.difficultyLevel === 'Complex';
                          const isSynthesis = item.difficultyLevel === 'Synthesis';
                          const diffTitle = isComplex ? "Komplex (A-nivå)" : isSynthesis ? "Syntes (C-nivå)" : "Grund (E-nivå)";
                          const diffColorClass = isComplex 
                            ? "text-red-400 bg-red-400/5 border-red-400/10" 
                            : isSynthesis 
                            ? "text-amber-400 bg-amber-400/5 border-amber-400/10" 
                            : "text-emerald-400 bg-emerald-400/5 border-emerald-400/10";

                          return (
                            <div 
                              key={topicIdx}
                              className={cn(
                                "rounded-2xl border transition-all duration-300",
                                isExpanded 
                                  ? "bg-white/[0.03] border-cyan-500/20 shadow-[0_4px_25px_rgba(6,182,212,0.06)]" 
                                  : "bg-white/[0.01] border-white/5 hover:border-white/10 hover:bg-white/[0.02]"
                              )}
                            >
                              <button 
                                onClick={() => setExpandedTopicIdx(isExpanded ? null : topicIdx)}
                                className="w-full p-4 flex items-center justify-between text-left gap-3 select-none"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={cn(
                                    "w-1.5 h-1.5 rounded-full shrink-0",
                                    isHigh ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]" : isMed ? "bg-amber-500" : "bg-emerald-500"
                                  )} />
                                  <div className="min-w-0">
                                    <span className="text-zinc-100 text-sm font-extrabold block truncate leading-tight">{item.areaName}</span>
                                    <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block mt-0.5">
                                      ⏱️ {item.recommendedHours || "2-3h"} • Repetitionsbehov: {item.spacingNeed || "Medel"}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className={cn("hidden sm:inline-block px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider rounded border", diffColorClass)}>
                                    {diffTitle}
                                  </span>
                                  <ChevronDown className={cn("w-4 h-4 text-zinc-500 transition-transform", isExpanded && "rotate-180")} />
                                </div>
                              </button>

                              <AnimatePresence initial={false}>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22 }}
                                    className="overflow-hidden border-t border-white/5 bg-black/35 rounded-b-2xl pb-3"
                                  >
                                    <div className="p-4 space-y-3">
                                      {/* Accompanying Tags */}
                                      <div className="flex flex-wrap gap-1.5">
                                        <span className={cn("px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded border font-mono", levelColor)}>
                                          Betygsnivå: {levelLabel}
                                        </span>
                                        <span className="px-1.5 py-0.5 text-[8px] font-bold text-zinc-400 bg-white/5 border border-white/10 rounded font-mono uppercase">
                                          Diff-Index: {item.difficultyLevel}
                                        </span>
                                      </div>

                                      {/* Subconcepts Map */}
                                      <div className="space-y-3.5 pl-3 border-l border-zinc-800 relative">
                                        {item.subconcepts && item.subconcepts.map((sub, sIdx) => {
                                          const isHighRisk = sub.examLikelihood === 'Very High' || sub.examLikelihood === 'High';
                                          const riskBadge = isHighRisk ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-zinc-800 border-zinc-700 text-zinc-400";
                                          
                                          return (
                                            <div key={sIdx} className="space-y-0.5 relative">
                                              {/* Thread bullet */}
                                              <div className="absolute -left-[16.5px] top-[7px] w-2 h-2 rounded-full border border-cyan-500/30 bg-zinc-950" />
                                              <div className="flex items-center justify-between gap-2">
                                                <span className="text-zinc-200 text-xs font-bold">{sub.name}</span>
                                                <span className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border shrink-0 font-mono", riskBadge)}>
                                                  Provrisk: {sub.examLikelihood}
                                                </span>
                                              </div>
                                              <p className="text-[11px] text-zinc-400 leading-relaxed max-w-xl font-semibold">
                                                {sub.explanation}
                                              </p>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Core Tips */}
                    {session.studyTip && (
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/5 to-transparent border border-amber-500/10 relative overflow-hidden flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-500">
                          <Bookmark className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-black tracking-widest text-amber-500 block">REKOMMENDERAD METODIK</span>
                          <p className="text-xs text-zinc-300 font-semibold leading-relaxed italic mt-1">
                            "{session.studyTip}"
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right Column (2/5): Audio Player & Analytics */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Audio Coach Panel */}
                    {session.summary?.audioTranscript && (
                      <div className="p-6 rounded-[2rem] bg-zinc-900/60 border border-white/5 relative overflow-hidden group">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-500/[0.03] blur-[70px] rounded-full pointer-events-none" />
                        
                        <div className="flex items-center gap-3 mb-5">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                            <Headphones className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block">AI-LJUDELEMENT</span>
                            <h3 className="text-sm font-black text-white leading-tight">Ljudsammanfattning</h3>
                          </div>
                        </div>

                        <p className="text-xs text-zinc-400 leading-relaxed font-semibold mb-6">
                          Lyssna på en 5-minuters professionellt kurerad ljudsammanfattning anpassad efter dina nyckelpunkter.
                        </p>

                        {/* Interactive bars */}
                        <div className="h-10 flex items-center justify-center gap-1.5 bg-black/45 rounded-xl border border-white/5 mb-6">
                          {isPlaying && !audioLoading ? (
                            [...Array(15)].map((_, i) => (
                              <motion.div 
                                key={i}
                                animate={{ scaleY: [1, 2.4, 1], opacity: [0.5, 1, 0.5] }}
                                transition={{ repeat: Infinity, duration: 0.5 + (i % 3) * 0.15, ease: "easeInOut" }}
                                className="w-[3px] h-4 bg-cyan-500 rounded-full"
                              />
                            ))
                          ) : (
                            <div className="w-4/5 h-[3px] bg-white/10 rounded-full overflow-hidden relative">
                              {audioUrl && <div className="h-full bg-cyan-500 duration-200" style={{ width: `${progress}%` }} />}
                            </div>
                          )}
                        </div>

                        {/* Player control timeline row */}
                        <div className="flex items-center justify-between text-[11px] font-mono font-bold text-zinc-500 mb-6">
                          <span>{formatAudioTime(currentSeconds)}</span>
                          <span>{formatAudioTime(totalSeconds)}</span>
                        </div>

                        {/* Button control triggers */}
                        <div className="flex items-center justify-between gap-4">
                          <button 
                            onClick={handleSpeedChange}
                            className="px-3 py-1.5 rounded-lg bg-white/5 text-[10px] font-black tracking-widest border border-white/5 text-zinc-400 hover:text-white"
                          >
                            {playbackRate}x
                          </button>
                          
                          <button
                            onClick={handlePlayAudioBrief}
                            disabled={audioLoading}
                            className="w-12 h-12 rounded-full bg-cyan-500 text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50"
                          >
                            {audioLoading ? (
                              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4.5 h-4.5 border-2 border-black border-t-transparent rounded-full" />
                            ) : isPlaying ? (
                              <Pause className="w-5 h-5 fill-current" />
                            ) : (
                              <Play className="w-5 h-5 fill-current pl-0.5" />
                            )}
                          </button>

                          <button
                            onClick={handleResetAudio}
                            disabled={!audioUrl}
                            className="p-3 rounded-full bg-white/5 text-zinc-400 hover:text-white border border-white/5 disabled:opacity-35"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </div>

                        {audioError && <p className="text-rose-400 text-[10px] font-mono mt-3 text-center">{audioError}</p>}
                      </div>
                    )}

                    {/* Progress Progression Circle card */}
                    <div className="p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5 flex flex-col items-center text-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/[0.02] blur-[40px] rounded-full pointer-events-none" />
                      
                      <div className="w-full flex items-center justify-between mb-4 border-b border-white/5 pb-2 text-left">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-emerald-400" />
                          <span className="text-[10px] uppercase font-black tracking-widest text-zinc-300">Studieprogression</span>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded px-1.5 uppercase font-mono">
                          {progressPercent}%
                        </span>
                      </div>

                      {/* Progression Wheel */}
                      <div className="relative w-24 h-24 flex items-center justify-center my-2">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            className="stroke-zinc-800"
                            strokeWidth="4"
                            fill="transparent"
                          />
                          <motion.circle
                            cx="48"
                            cy="48"
                            r="42"
                            className="stroke-cyan-500"
                            strokeWidth="5"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 42}
                            animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - progressPercent / 100) }}
                            transition={{ duration: 0.8 }}
                          />
                        </svg>
                        <span className="absolute text-sm font-black text-white font-mono">{progressPercent}%</span>
                      </div>

                      <div className="space-y-1.5 mt-2">
                        <h4 className="text-xs font-bold text-zinc-300">
                          {completedCount} av {totalTasks} bockade moment
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-medium">Bocka av uppgifter i studieplanen för att höja ditt progress-facit.</p>
                      </div>
                    </div>

                    {/* Quiz Performance Card Indicator */}
                    <div className="p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5 space-y-3">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-cyan-400" />
                          <span className="text-[10px] uppercase font-black tracking-widest text-zinc-300">Snabbquiz Analytics</span>
                        </div>
                      </div>

                      {session.quizPerformance && session.quizPerformance.length > 0 ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-zinc-400">Senaste resultat:</span>
                            <span className="text-sm font-black text-emerald-400 font-mono">
                              {session.quizPerformance[session.quizPerformance.length - 1].score}%
                            </span>
                          </div>

                          {/* Identified Weaknesses Tags */}
                          {session.quizPerformance[session.quizPerformance.length - 1].weaknesses && (
                            <div className="space-y-1.5">
                              <span className="text-[9px] text-zinc-500 uppercase font-black font-mono">Fokusområden för repetition:</span>
                              <div className="flex flex-wrap gap-1">
                                {session.quizPerformance[session.quizPerformance.length - 1].weaknesses.map((w, idx) => (
                                  <span key={idx} className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-rose-500/10 border border-rose-500/25 text-rose-400 font-mono uppercase">
                                    {w}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4 space-y-3">
                          <p className="text-[11px] text-zinc-500 font-semibold leading-relaxed">
                            Inga quiz-resultat registrerade än. Gör ett quiz för att identifiera svaga punkter.
                          </p>
                          <button 
                            onClick={() => setActiveModule('quiz')}
                            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black text-zinc-300 hover:text-white hover:bg-white/10 transition-all uppercase tracking-wider"
                          >
                            Utmana dig själv
                          </button>
                        </div>
                      )}
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* CLASSIC MODULES MOUNT */}
            {activeModule === 'plan' && (
              <StudyPlanTool session={session} onUpdate={(updates) => onUpdate(session.id, updates)} />
            )}
            {activeModule === 'summary' && (
              <SummarizerTool session={session} onUpdate={(updates) => onUpdate(session.id, updates)} />
            )}
            {activeModule === 'quiz' && (
              <QuizTool session={session} onUpdate={(updates) => onUpdate(session.id, updates)} />
            )}
            {activeModule === 'tutor' && (
              <TutorTool session={session} />
            )}
            {activeModule === 'flashcards' && (
              <FlashcardTool session={session} onUpdate={(updates) => onUpdate(session.id, updates)} />
            )}
            {activeModule === 'podcast' && (
              <PodcastTool session={session} onUpdate={onUpdate} />
            )}

          </motion.div>
        </AnimatePresence>

      </div>

    </div>
  );
};
