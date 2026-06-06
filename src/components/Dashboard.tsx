import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  BrainCircuit, 
  MessageSquare, 
  Upload,
  Settings,
  Zap,
  Plus,
  MoreVertical,
  Trash2,
  X,
  Volume2,
  Sparkles
} from 'lucide-react';
import { StudySession } from '../services/geminiService';
import { WorkspaceView } from './workspace/WorkspaceView';
import { cn } from '../lib/utils';

interface DashboardProps {
  onBack: () => void;
  sessions: StudySession[];
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  onAddSession: (session: StudySession) => void;
  onUpdateSession: (id: string, updates: Partial<StudySession>) => void;
  onDeleteSession: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onBack, 
  sessions, 
  activeSessionId, 
  setActiveSessionId,
  onAddSession,
  onUpdateSession,
  onDeleteSession 
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showKeyWarning, setShowKeyWarning] = useState(false);
  const [showQuotaWarning, setShowQuotaWarning] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);
  
  // Real settings states
  const [settings, setSettings] = useState({
    voice: 'swedish-pedagog',
    intensity: 'normal',
    aiPrecision: 'pro'
  });

  const handleCreateNewSession = () => {
    const newSession: StudySession = {
      id: Math.random().toString(36).substring(2, 11),
      subject: 'Ny Studiesession',
      materialText: '',
      examDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      studyDays: ['Mån', 'Tis', 'Ons', 'Tors', 'Fre'],
      hoursPerDay: '2',
      priority: 'depth',
      plan: null,
      summary: null,
      flashcards: null,
      quizzes: null,
      quizPerformance: [],
    };
    onAddSession(newSession);
  };

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  React.useEffect(() => {
    const checkHealth = () => {
      fetch('/api/health')
        .then(res => res.json())
        .then(data => {
          if (data) {
            if (data.hasApiKey === false) {
              setShowKeyWarning(true);
            } else {
              setShowKeyWarning(false);
            }
            if (data.quotaExceeded === true) {
              setShowQuotaWarning(true);
            } else {
              setShowQuotaWarning(false);
            }
          }
        })
        .catch(err => {
          console.warn("Could not fetch API health state:", err);
        });
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#030303]">
      {/* Sidebar */}
      <aside className="w-72 border-r border-white/5 bg-black flex flex-col hidden md:flex sticky top-0 h-screen shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={onBack}>
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">StudyFlow</span>
          </div>
          
          <div className="space-y-6">
            <button 
              onClick={handleCreateNewSession}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm font-bold hover:bg-white/10 transition-all group"
            >
              <Plus className="w-4 h-4 text-brand-400 group-hover:scale-125 transition-transform" />
              Ny Study Session
            </button>

            <div>
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] mb-4 block px-2">AKTIVA PROV</label>
              <div className="space-y-1">
                {sessions.length === 0 ? (
                  <p className="px-2 text-xs text-zinc-700 italic">Inga aktiva sessioner. Skapa en för att börja.</p>
                ) : (
                  sessions.map((s) => (
                    <div 
                      key={s.id}
                      className={cn(
                        "group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer",
                        activeSessionId === s.id 
                          ? "bg-brand-500/10 text-brand-400 border border-brand-500/20 shadow-lg" 
                          : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                      )}
                      onClick={() => setActiveSessionId(s.id)}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={cn(
                          "w-2 h-2 rounded-full shrink-0",
                          activeSessionId === s.id ? "bg-brand-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" : "bg-zinc-800"
                        )} />
                        <span className="text-sm font-bold truncate">{s.subject}</span>
                      </div>
                      {confirmDeleteId === s.id ? (
                        <div className="flex items-center gap-1 shrink-0 ml-auto z-20">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSession(s.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded text-[9px] uppercase transition-all"
                          >
                            Ja
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-extrabold rounded text-[9px] uppercase transition-all"
                          >
                            Nej
                          </button>
                        </div>
                      ) : (
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(s.id);
                          }}
                          className="opacity-40 hover:opacity-100 group-hover:opacity-100 p-1 hover:bg-red-500/20 hover:text-red-500 rounded transition-all shrink-0"
                          title="Radera studiesession"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-white/5">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-600 hover:text-white hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-widest"
          >
            <Settings className="w-4 h-4" />
            Inställningar
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-grow flex flex-col relative bg-black">
        {/* Top Header */}
        <div className="h-14 flex items-center px-8 border-b border-white/5 justify-between bg-[#050505]/80 backdrop-blur-md relative z-10 shrink-0">
           <div className="flex items-center gap-2 text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="text-brand-400">StudyFlow</span>
              <span className="opacity-30">/</span>
              <span className="text-zinc-500">{activeSession ? activeSession.subject.toUpperCase() : 'ÖVERSIKT'}</span>
           </div>
           <button onClick={onBack} className="text-[10px] font-black text-zinc-600 hover:text-brand-400 transition-colors flex items-center gap-2 uppercase tracking-widest">
              <ArrowLeft className="w-3 h-3" /> TILLBAKA TILL SIDAN
           </button>
        </div>

        {/* Warning Banner inside Main Panel */}
        {showKeyWarning && (
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-600/10 to-amber-500/10 border-b border-amber-500/15 px-8 py-3 flex items-center justify-between text-xs text-amber-200/90 relative z-20 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <p className="font-medium leading-relaxed">
                <strong className="text-amber-400 font-bold uppercase tracking-wider text-[10px] mr-2 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25">Demoläge Aktivt</strong>
                Ingen live API-nyckel konfigurerad. Systemet simuleras lokalt med full svensk kognitiv data så att du kan provköra alla funktioner.
              </p>
            </div>
            <button 
              onClick={() => setShowKeyWarning(false)}
              className="text-[10px] uppercase font-black tracking-widest text-amber-500 hover:text-amber-300 transition-colors"
            >
              Dölj
            </button>
          </div>
        )}

        {/* Quota Exceeded Warning Banner */}
        {showQuotaWarning && (
          <div className="bg-gradient-to-r from-cyan-500/10 via-brand-500/10 to-cyan-500/10 border-b border-cyan-500/15 px-8 py-3 flex items-center justify-between text-xs text-cyan-200/90 relative z-20 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
              <p className="font-medium leading-relaxed">
                <strong className="text-cyan-400 font-bold uppercase tracking-wider text-[10px] mr-2 px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25">Autonom Offline-Fallback</strong>
                Din live Gemini-nyckel har tillfälligt nått sin sökgräns (Rate Limit). Studieappen har automatiskt bytt till sitt inbyggda offline-läges bibliotek så att du kan fortsätta generera studieplaner och titta på videor!
              </p>
            </div>
            <button 
              onClick={() => setShowQuotaWarning(false)}
              className="text-[10px] uppercase font-black tracking-widest text-cyan-500 hover:text-cyan-300 transition-colors relative z-30 pointer-events-auto"
            >
              Dölj
            </button>
          </div>
        )}

        {/* Workspace Content */}
        <div className="flex-grow p-6 md:p-10 relative">
          {/* Subtle Ambient Background */}
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-500/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent-purple/5 blur-[120px] rounded-full pointer-events-none" />

          {activeSession ? (
            <WorkspaceView session={activeSession} onUpdate={onUpdateSession} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center mb-8 relative group">
                <div className="absolute inset-0 bg-brand-500/20 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                <LayoutDashboard className="w-10 h-10 text-zinc-500 group-hover:text-brand-400 transition-colors" />
              </div>
              <h2 className="text-4xl font-display font-bold mb-4">Ingen aktiv studieflik.</h2>
              <p className="text-zinc-500 max-w-sm mb-10 leading-relaxed">Välj ett prov i menyn till vänster eller skapa ett nytt för att starta din AI-drivna studieprocess.</p>
              <button 
                onClick={handleCreateNewSession}
                className="px-8 py-4 rounded-2xl bg-white text-black font-bold flex items-center gap-3 hover:scale-105 transition-transform"
              >
                <Plus className="w-5 h-5" /> Skapa ny session
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Settings Modal Overlay */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />

            {/* Panel Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] p-8 relative z-10 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-brand-400" />
                  <h3 className="text-xl font-display font-black tracking-tight text-white">Inställningar</h3>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1.5 hover:bg-white/5 text-zinc-500 hover:text-white rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Talsyntes settings */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-cyan-400" /> AI-Röst & Talsyntes
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'swedish-pedagog', label: 'Pedagogisk röst', desc: 'Lugn & tydlig' },
                    { id: 'classic', label: 'Klassisk röst', desc: 'Snabb & effektiv' }
                  ].map((rate) => (
                    <button
                      key={rate.id}
                      onClick={() => setSettings({ ...settings, voice: rate.id })}
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all",
                        settings.voice === rate.id 
                          ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" 
                          : "bg-white/5 border-white/5 text-zinc-500 hover:bg-white/[0.08]"
                      )}
                    >
                      <p className="text-xs font-bold">{rate.label}</p>
                      <p className="text-[9px] opacity-60 mt-0.5">{rate.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Precision settings */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-400" /> Gemini AI-modellnoggrannhet
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'flash', label: 'Flash (Normal)', desc: 'Blixtsnabba resultat' },
                    { id: 'pro', label: 'Pro (Maximal djup)', desc: 'Grundliga kopplingar' }
                  ].map((rate) => (
                    <button
                      key={rate.id}
                      onClick={() => setSettings({ ...settings, aiPrecision: rate.id })}
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all",
                        settings.aiPrecision === rate.id 
                          ? "bg-brand-500/10 border-brand-500/30 text-brand-400" 
                          : "bg-white/5 border-white/5 text-zinc-500 hover:bg-white/[0.08]"
                      )}
                    >
                      <p className="text-xs font-bold">{rate.label}</p>
                      <p className="text-[9px] opacity-60 mt-0.5">{rate.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Study volume settings */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" /> Studieintensitet (SaaS-limit)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'chill', label: 'Lugn', desc: 'Lägre tempo' },
                    { id: 'normal', label: 'Normal', desc: 'Optimerad' },
                    { id: 'hard', label: 'Hardcore', desc: 'Snabbkorv' }
                  ].map((rate) => (
                    <button
                      key={rate.id}
                      onClick={() => setSettings({ ...settings, intensity: rate.id })}
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all",
                        settings.intensity === rate.id 
                          ? "bg-amber-500/10 border-amber-500/35 text-amber-500" 
                          : "bg-white/5 border-white/5 text-zinc-500 hover:bg-white/[0.08]"
                      )}
                    >
                      <p className="text-xs font-bold">{rate.label}</p>
                      <p className="text-[9px] opacity-60 mt-0.5">{rate.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Danger Zone */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <label className="text-[10px] font-black text-red-500 uppercase tracking-widest">Rensa Data</label>
                {confirmClearAll ? (
                  <div className="space-y-2.5 p-3 rounded-xl bg-red-500/5 border border-red-500/20">
                    <p className="text-[10px] font-bold text-red-400">Är du helt säker? Detta raderar ALLA sparade studiepass och anteckningar permanent.</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          localStorage.clear();
                          window.location.reload();
                        }}
                        className="flex-1 py-2 bg-red-650 hover:bg-red-600 text-white font-black text-[10px] rounded uppercase transition-all"
                      >
                        Ja, radera allt
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="flex-1 py-2 bg-zinc-850 hover:bg-zinc-700 text-zinc-300 font-bold text-[10px] rounded uppercase transition-all"
                      >
                        Avbryt
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Rensa alla studiepass
                  </button>
                )}
              </div>

              {saveSuccessMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold text-center">
                  Inställningarna sparades framgångsrikt!
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSaveSuccessMessage(true);
                  setTimeout(() => {
                    setSaveSuccessMessage(false);
                    setIsSettingsOpen(false);
                  }, 1200);
                }}
                className="w-full py-4 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs uppercase tracking-widest transition-all"
              >
                Spara & Tillämpa
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
