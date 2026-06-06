import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  FileText, 
  Copy, 
  CheckCircle2, 
  Volume2, 
  Play, 
  Pause, 
  BookOpen, 
  ChevronRight, 
  Headphones, 
  RotateCcw
} from 'lucide-react';
import { summarizeNotes, generateTTSAudio, StudySession } from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { cn } from '../../lib/utils';

interface SummarizerToolProps {
  session: StudySession;
  onUpdate: (updates: Partial<StudySession>) => void;
}

export const SummarizerTool: React.FC<SummarizerToolProps> = ({ session, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'audio'>('text');

  // Audio Playback State
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [progress, setProgress] = useState<number>(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const summary = session.summary;

  // Cleanup audio on unmount or session change
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [session.id]);

  const handleSummarize = async () => {
    setLoading(true);
    try {
      const geminiTopics = session.topicsHierarchy?.map(t => t.areaName) || [];
      const result = await summarizeNotes(session.materialText, session.subject, geminiTopics);
      onUpdate({ summary: result });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (summary?.text) {
      navigator.clipboard.writeText(summary.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Convert Gemini Audio base64 speech into playable blob
  const handlePlayAudio = async () => {
    if (!summary?.audioTranscript) return;

    if (audioUrl) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play().catch(e => console.error(e));
        setIsPlaying(true);
      }
      return;
    }

    setAudioLoading(true);
    setAudioError(null);
    try {
      const base64Data = await generateTTSAudio(summary.audioTranscript);
      const binary = atob(base64Data);
      const array = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([array], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.playbackRate = playbackRate;

      // Listeners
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
      console.error("TTS backend failed:", err);
      setAudioError(err?.message || "Ljudgenereringen kan inte utföras just nu. Kontrollera din Gemini API-nyckel.");
      setIsPlaying(false);
    } finally {
      setAudioLoading(false);
    }
  };

  const handleResetAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.error(e));
      setIsPlaying(true);
    }
  };

  const handleSpeedChange = () => {
    const nextRate = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="grid lg:grid-cols-5 gap-8 flex-1 min-h-0">
        
        {/* Left Side: Source Material */}
        <div className="lg:col-span-2 flex flex-col h-full space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              Källmaterial <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 uppercase italic">Textformat</span>
            </label>
            <div className="text-[10px] text-zinc-500 font-bold uppercase">{session.materialText.length} tecken</div>
          </div>
          
          <div className="flex-1 relative overflow-hidden bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col">
            <div className="flex-1 overflow-y-auto text-sm leading-relaxed text-zinc-400 custom-scrollbar pr-4 italic">
              {session.materialText}
            </div>
            
            <div className="h-20 bg-gradient-to-t from-black/85 to-transparent flex items-center justify-center p-4">
              <button 
                disabled={loading}
                onClick={handleSummarize}
                className="px-8 py-3.5 rounded-2xl bg-white text-black font-bold flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-2xl disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-black border-t-transparent rounded-full" />
                    Analyserar...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Generera Multimodalt
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: AI Insights Dashboard */}
        <div className="lg:col-span-3 flex flex-col h-full space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setActiveTab('text')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                  activeTab === 'text'
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/10"
                    : "text-zinc-500 hover:text-white"
                )}
              >
                <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Text</span>
              </button>
              <button
                onClick={() => setActiveTab('audio')}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                  activeTab === 'audio'
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/10"
                    : "text-zinc-500 hover:text-white"
                )}
              >
                <span className="flex items-center gap-1.5"><Volume2 className="w-3.5 h-3.5" /> Ljud</span>
              </button>
            </div>

            {summary && activeTab === 'text' && (
              <button 
                onClick={handleCopy}
                className="p-2 text-zinc-500 hover:text-brand-400 transition-colors flex items-center gap-2 text-xs font-bold"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Kopierat!' : 'Kopiera'}
              </button>
            )}
          </div>
          
          <div className="flex-1 bg-white/[0.03] rounded-3xl border border-white/5 flex flex-col min-h-0 overflow-hidden">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center space-y-4 p-12 text-center">
                 <div className="relative">
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-20 h-20 bg-brand-500/20 blur-2xl rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" 
                    />
                    <Sparkles className="w-8 h-8 text-brand-400 relative z-10" />
                 </div>
                 <h3 className="text-lg font-bold">Destillerar innehåll...</h3>
                 <p className="text-zinc-500 text-xs text-center max-w-xs leading-relaxed">Vi skapar en pedagogisk svensk sammanfattning, röstuppläsning och video-scener för dig på sekunder.</p>
              </div>
            ) : summary ? (
              <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                
                {/* TEXT TAB */}
                {activeTab === 'text' && (
                  <div className="space-y-6">
                    {summary.keyPoints && summary.keyPoints.length > 0 && (
                      <div className="p-4 rounded-2xl bg-brand-500/5 border border-brand-500/20">
                         <h4 className="text-[10px] font-black text-brand-400 uppercase tracking-widest mb-3">Kärnbegrepp att komma ihåg:</h4>
                         <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-zinc-300">
                           {summary.keyPoints.map((point, idx) => (
                             <li key={idx} className="flex gap-2 items-start">
                               <ChevronRight className="w-4 h-4 text-brand-400 shrink-0" />
                               <span>{point}</span>
                             </li>
                           ))}
                         </ul>
                      </div>
                    )}
                    <div className="markdown-body">
                      <ReactMarkdown>{summary.text}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* AUDIO TAB */}
                {activeTab === 'audio' && (
                  <div className="space-y-8 flex flex-col justify-between h-full min-h-[300px]">
                    
                    {/* Audio Player Card Layout */}
                    <div className="p-6 md:p-8 rounded-[2rem] bg-[#0c0c0c] border border-white/5 flex flex-col items-center text-center relative overflow-hidden group">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-brand-500/5 blur-[80px] rounded-full" />
                      
                      <div className="w-16 h-16 rounded-3xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-6">
                        <Headphones className="w-8 h-8" />
                      </div>

                      <h4 className="font-bold text-lg mb-1">{session.subject} Sammanfattad</h4>
                      <p className="text-zinc-500 text-xs">AI-syntetiserad pedagogisk röst som sammanfattar allt det primära.</p>

                      {/* Playback Progress Indicator and Pulser Waves */}
                      <div className="w-full flex items-center h-8 gap-1.5 justify-center mt-6">
                        {isPlaying && !audioLoading ? (
                          [...Array(12)].map((_, i) => (
                            <motion.div 
                              key={i}
                              animate={{ scaleY: [1, 2.8, 1], opacity: [0.5, 1, 0.5] }}
                              transition={{ repeat: Infinity, duration: 0.6 + (i % 3) * 0.15, ease: "easeInOut" }}
                              className="w-[3px] h-4 bg-brand-400 rounded-full origin-center"
                            />
                          ))
                        ) : (
                          <div className="h-[2px] w-48 bg-white/10 rounded-full overflow-hidden relative">
                            {audioUrl && <div className="h-full bg-brand-500 transition-all duration-300" style={{ width: `${progress}%` }} />}
                          </div>
                        )}
                      </div>

                      {/* Controls Row */}
                      <div className="flex items-center gap-4 mt-6">
                        <button 
                          onClick={handleSpeedChange} 
                          title="Ändra hastighet"
                          className="px-3 py-1.5 rounded-lg bg-white/5 text-[10px] font-black tracking-widest border border-white/5 text-zinc-400 hover:text-white"
                        >
                          {playbackRate}x
                        </button>

                        <button
                          onClick={handlePlayAudio}
                          disabled={audioLoading}
                          className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5 cursor-pointer disabled:opacity-50"
                        >
                          {audioLoading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-black border-t-transparent rounded-full" />
                          ) : isPlaying ? (
                            <Pause className="w-6 h-6 fill-current" />
                          ) : (
                            <Play className="w-6 h-6 fill-current pl-1" />
                          )}
                        </button>

                        <button
                          onClick={handleResetAudio}
                          disabled={!audioUrl}
                          className="p-3 rounded-full bg-white/5 text-zinc-400 hover:text-white border border-white/5 disabled:opacity-30"
                          title="Börja om"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>

                      {audioError && (
                        <p className="text-red-400 text-xs mt-4">{audioError}</p>
                      )}
                    </div>

                    {/* Script view */}
                    <div className="space-y-3">
                      <h5 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block font-sans">Ljudmanus:</h5>
                      <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 text-xs leading-relaxed text-zinc-400 italic">
                         "{summary.audioTranscript}"
                      </div>
                    </div>

                  </div>
                )}

                {false && (
                  <div><div><div className="space-y-6">
                          <h4 className="font-bold text-sm">Didaktiskt Bildspel-storyboard</h4>
                          <p className="text-[10px] text-zinc-500 leading-relaxed">Genererad bildspelsöversikt. Perfekt för visuella studenter att memorera scener.</p>
                        </div>
                     </div>

                     <div className="space-y-6">
                       {(summary as any).slideshow?.map((slide, i) => (
                         <div key={i} className="flex gap-4">
                            {/* Timeline node */}
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-brand-500/20 text-brand-400 font-bold border border-brand-500/40 text-xs flex items-center justify-center shrink-0">
                                {slide.slideNumber}
                              </div>
                              {i < ((summary as any).slideshow?.length || 0) - 1 && (
                                <div className="w-[1px] flex-1 bg-white/10 my-1" />
                              )}
                            </div>

                            <div className="flex-1 p-5 rounded-2xl bg-[#0c0c0c] border border-white/5 hover:border-white/10 transition-colors space-y-3">
                              <h5 className="font-bold text-sm text-zinc-200">{slide.title}</h5>
                              
                              <div className="grid md:grid-cols-2 gap-4 text-xs mt-2">
                                <div className="p-3 rounded-xl bg-white/5">
                                   <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mb-1.5 font-mono">🎨 Grafik på skärmen</p>
                                   <p className="text-zinc-400 leading-relaxed italic">{slide.visualDescription}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-brand-500/[0.02] border border-brand-500/5">
                                   <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1.5 font-mono">🎤 Voiceover</p>
                                   <p className="text-zinc-300 leading-relaxed">"{slide.narration}"</p>
                                </div>
                              </div>
                            </div>
                         </div>
                       ))}
                     </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                <FileText className="w-12 h-12 mb-4 text-zinc-800" />
                <h3 className="font-bold text-zinc-600 tracking-tight">Klicka på knappen för att starta</h3>
                <p className="text-xs text-zinc-700 mt-2 max-w-[200px]">AI analyserar ditt material och skapar dina anpassade sammanfattningar.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
