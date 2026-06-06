import React, { useState, useEffect, useRef } from 'react';
import { StudySession, generateTTSAudio, generatePodcast, PodcastResult } from '../../services/geminiService';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw,
  Volume2, 
  Download, 
  Sparkles, 
  Headphones, 
  Clock, 
  BookOpen, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2,
  Sliders,
  Sparkle
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface PodcastToolProps {
  session: StudySession;
  onUpdate: (id: string, updates: Partial<StudySession>) => void;
}

export const PodcastTool: React.FC<PodcastToolProps> = ({ session, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [podcastData, setPodcastData] = useState<PodcastResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120); // Simulated baseline duration or actual duration

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isSpeechSynthesisPaused = useRef<boolean>(false);
  const preparedRef = useRef<string | null>(null);

  // Read saved podcast if available to prevent re-generating on tab change
  useEffect(() => {
    const saved = localStorage.getItem(`podcast-data-[${session.id}]`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPodcastData(parsed);
      } catch (e) {
        console.error("Error loading saved podcast data", e);
      }
    }
  }, [session.id]);

  // Automatically prepare TTS audio when podcastData is available
  useEffect(() => {
    if (podcastData && !audioUrl && !loading && preparedRef.current !== podcastData.audioTranscript) {
      preparedRef.current = podcastData.audioTranscript;
      prepareTTSAudio(podcastData.audioTranscript);
    }
  }, [podcastData, audioUrl, loading]);

  // Cleanup audio on unmount or session change
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const stopAudio = () => {
    // Entirely pauses audio without discarding position state
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsPlaying(false);
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    isSpeechSynthesisPaused.current = false;
  };

  const pausePlaybackStateOnly = () => {
    // Gently pauses the speakers/timers without clearing position
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    setIsPlaying(false);
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.pause();
      isSpeechSynthesisPaused.current = true;
    }
  };

  const startGeneration = async () => {
    setLoading(true);
    setError(null);
    stopAudio();
    setAudioUrl(null);
    setProgress(0);
    setCurrentTime(0);

    try {
      const geminiTopics = session.topicsHierarchy?.map(t => t.areaName) || [];
      const result = await generatePodcast(session.materialText, session.subject, geminiTopics);
      setPodcastData(result);
      localStorage.setItem(`podcast-data-[${session.id}]`, JSON.stringify(result));
      
      // Immediately pre-generate TTS audio if available
      await prepareTTSAudio(result.audioTranscript);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Kunde inte analysera materialet för podcasten.");
    } finally {
      setLoading(false);
    }
  };

  const prepareTTSAudio = async (text: string) => {
    try {
      const base64Data = await generateTTSAudio(text);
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

      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration || 120);
      });

      audio.addEventListener('timeupdate', () => {
        if (audio.duration) {
          setCurrentTime(audio.currentTime);
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setProgress(0);
        setCurrentTime(0);
      });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Ljudgenereringen kan inte utföras just nu. Kontrollera din Gemini API-nyckel.");
    }
  };

  const speakFromTime = (targetTime: number) => {
    // Disallowed fallback TTS
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      pausePlaybackStateOnly();
      return;
    }

    if (error) {
      return; // Do not allow playing if in error state
    }

    setIsPlaying(true);

    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.play().catch(e => {
        console.error("Audio play failed:", e);
        setIsPlaying(false);
      });
    } else {
      setIsPlaying(false);
      setError("Inget röstspår är tillgängligt på grund av ett tidigare fel under ljudgenerering.");
    }
  };

  const startSimulatedPlayback = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        // Smooth increments at 100ms intervals instead of 1000ms steps to avoid jumping
        const step = 0.1 * playbackRate;
        const next = prev + step;
        if (next >= duration) {
          setIsPlaying(false);
          if (timerRef.current) clearInterval(timerRef.current);
          setProgress(0);
          return 0;
        }
        setProgress((next / duration) * 100);
        return next;
      });
    }, 100);
  };

  const handleSpeedChange = () => {
    const rates = [0.75, 1, 1.25, 1.5, 2];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIdx];
    setPlaybackRate(nextRate);
    
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    } else {
      if (isPlaying && !audioUrl && podcastData) {
        // Sync SpeechSynthesis utterance immediate rate without restarting from time zero
        speakFromTime(currentTime);
      }
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    const targetTime = (val / 100) * duration;
    setCurrentTime(targetTime);
    setProgress(val);
    
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
    } else {
      if (isPlaying) {
        speakFromTime(targetTime);
      }
    }
  };

  const skipBackward = () => {
    if (!podcastData) return;
    const targetTime = Math.max(0, currentTime - 10);
    setCurrentTime(targetTime);
    setProgress((targetTime / duration) * 100);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
    }
  };

  const skipForward = () => {
    if (!podcastData) return;
    const targetTime = Math.min(duration, currentTime + 10);
    setCurrentTime(targetTime);
    setProgress((targetTime / duration) * 100);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
    }
  };

  const downloadPodcastScript = () => {
    if (!podcastData) return;
    const text = `# ${podcastData.podcastTitle}\n\n${podcastData.description}\n\n---\n\n## PODCAST MANUSKRIPT (Lukas & Ella)\n\n${podcastData.script}`;
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.subject.replace(/\s+/g, '_')}_studiepodcast.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8" id="podcast-tool-container">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase text-brand-400 tracking-[0.2em] bg-brand-950/40 px-3 py-1 rounded border border-brand-500/15">
            PREMIUM AUDIO CORE
          </span>
          <h2 className="text-3xl font-display font-black text-white mt-3">Ljudöversikt</h2>
          <p className="text-zinc-400 text-xs mt-1 max-w-xl">
            Låt AI sammanfatta, strukturera och förklara ditt studiematerial i ett levande podcast-format med programledarna Lukas och Ella.
          </p>
        </div>

        {!loading && !podcastData && (
          <button
            onClick={startGeneration}
            className="px-6 py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs flex items-center gap-2 transition-all self-start mt-2 md:mt-0 shadow-[0_4px_20px_rgba(14,165,233,0.3)] uppercase tracking-wider"
          >
            <Sparkles className="w-4 h-4 animate-pulse" /> Generera podcast-briefing
          </button>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 bg-white/[0.01] border border-white/5 rounded-[2rem] space-y-6">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-brand-500 animate-spin" />
            <Headphones className="w-6 h-6 text-brand-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-white font-bold text-base">Analyserar studiematerial på djupet...</h3>
            <p className="text-zinc-500 text-xs max-w-sm leading-relaxed">
              Skapar podcast-manus, förbereder röstläsning och strukturerar de viktigaste kuggfrågorna inför provet. Detta kan ta upp till 15 sekunder.
            </p>
          </div>
          {/* Animated Waveform */}
          <div className="flex items-center gap-1.5 h-8">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "w-1 rounded-full bg-brand-500 animate-[bounce_1s_infinite]",
                  i % 3 === 0 && "animation-delay-100 h-4",
                  i % 3 === 1 && "animation-delay-300 h-8",
                  i % 3 === 2 && "animation-delay-500 h-6"
                )}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-6 rounded-[2rem] bg-rose-500/5 border border-rose-500/10 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-rose-400 font-bold text-sm">Ett fel uppstod</h4>
            <p className="text-zinc-400 text-xs leading-relaxed">{error}</p>
            <button 
              onClick={startGeneration} 
              className="mt-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold transition-all"
            >
              Försök igen
            </button>
          </div>
        </div>
      )}

      {/* Main Content Dashboard */}
      {!loading && podcastData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Audio Engine Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Podcast Card */}
            <div className="p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden flex flex-col justify-between min-h-[320px]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/[0.04] blur-[50px] rounded-full pointer-events-none" />
              
              <div className="space-y-4">
                <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest block font-mono">NU SPELAS</span>
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-white leading-snug">{podcastData.podcastTitle}</h3>
                  <p className="text-zinc-400 text-xs font-medium mt-1 leading-relaxed">{podcastData.description}</p>
                </div>

                {/* Hosts avatars */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="flex -space-x-3">
                    <div className="w-10 h-10 rounded-full border border-zinc-950 bg-gradient-to-tr from-brand-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm select-none">
                      🎙️
                    </div>
                    <div className="w-10 h-10 rounded-full border border-zinc-950 bg-gradient-to-tr from-fuchsia-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm select-none">
                      📚
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Lukas & Ella</span>
                    <span className="text-[10px] text-zinc-500 font-semibold block">Studiepodden AI-värdar</span>
                  </div>
                </div>
              </div>

              {/* Waveform Visualization when playing */}
              <div className="h-16 flex items-end justify-between py-2 border-b border-white/5">
                {[...Array(24)].map((_, i) => {
                  const activeHeight = isPlaying 
                    ? `h-${Math.floor(Math.random() * 12) + 4}` 
                    : "h-2";
                  return (
                    <div 
                      key={i} 
                      className={cn(
                        "w-1 rounded-full transition-all duration-300",
                        isPlaying ? "bg-brand-500" : "bg-white/10"
                      )}
                      style={{ 
                        height: isPlaying ? `${Math.floor(Math.random() * 32) + 8}px` : "6px",
                        transitionDelay: isPlaying ? `${i * 12}ms` : "0ms"
                      }}
                    />
                  );
                })}
              </div>

              {/* Master Audio Controller UI */}
              <div className="space-y-4 pt-3">
                {/* Timeline slider */}
                <div className="space-y-1.5">
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={progress}
                    onChange={handleSliderChange}
                    className="w-full accent-brand-500 h-1 rounded-lg bg-white/10 cursor-pointer focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-500">
                    <span>{formatTime(currentTime)}</span>
                    <span className="text-brand-400/80">Hastighet: {playbackRate}x</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Main player controls row */}
                <div className="flex items-center justify-between gap-3">
                  <button 
                    onClick={handleSpeedChange} 
                    title="Hastighetskontroll"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-mono font-extrabold flex items-center justify-center transition-all select-none"
                  >
                    {playbackRate}x
                  </button>

                  <button 
                    onClick={skipBackward}
                    title="Spola tillbaka 10s"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={handlePlayPause}
                    className="w-14 h-14 rounded-full bg-white text-black hover:scale-105 active:scale-95 flex items-center justify-center transition-all shadow-[0_4px_25px_rgba(255,255,255,0.2)] focus:outline-none"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-black text-black" />
                    ) : (
                      <Play className="w-5 h-5 fill-black text-black translate-x-0.5" />
                    )}
                  </button>

                  <button 
                    onClick={skipForward}
                    title="Spola framåt 10s"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>

                  <button 
                    onClick={downloadPodcastScript} 
                    title="Exportera podcastmanus"
                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chapters quick-list */}
            <div className="p-6 rounded-[2rem] bg-zinc-900/40 border border-white/5 space-y-4">
              <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider block font-mono">AVSNITTETS KAPITEL</span>
              <div className="space-y-2">
                {podcastData.chapters.map((chapter, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setActiveChapterIdx(index);
                      // Skip simulation to chapter block roughly
                      const estimSeconds = (index / podcastData.chapters.length) * duration;
                      setCurrentTime(estimSeconds);
                      setProgress((estimSeconds / duration) * 100);
                      if (audioRef.current) {
                        audioRef.current.currentTime = estimSeconds;
                      } else {
                        if (isPlaying) {
                          speakFromTime(estimSeconds);
                        }
                      }
                    }}
                    className={cn(
                      "w-full p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between group",
                      activeChapterIdx === index 
                        ? "bg-brand-500/10 border-brand-500/30 text-white" 
                        : "bg-white/[0.01] border-white/5 hover:border-white/10 text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={cn(
                        "w-5 h-5 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0",
                        activeChapterIdx === index ? "bg-brand-500 text-white" : "bg-white/5 text-zinc-500"
                      )}>
                        {index + 1}
                      </span>
                      <span className="font-bold truncate">{chapter.title}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            {/* Regenerate podcast briefing option */}
            <button
              onClick={startGeneration}
              className="w-full py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/15 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wider font-mono select-none"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Generera om podcasten
            </button>
          </div>

          {/* Transcript / Conversation Dialogue view */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Conversation Script Board */}
            <div className="p-6 md:p-8 rounded-[2rem] bg-zinc-900/40 border border-white/5 flex flex-col gap-6 h-[600px] overflow-y-auto">
              
              <div className="flex items-center justify-between border-b border-white/5 pb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-brand-400" />
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-300">Podcast-Manus (Ella & Lukas)</span>
                </div>
                <span className="px-2.5 py-1 rounded bg-zinc-800 text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                  <Sparkle className="w-3 h-3 text-brand-400" /> FULL DIGEST
                </span>
              </div>

              {/* Dynamic Transcript text split by lines with stylish speech dialogue */}
              <div className="space-y-6 flex-grow pr-2">
                {podcastData.script
                  .split('\n')
                  .filter(line => line.trim().includes(':'))
                  .map((quoteLine, idx) => {
                    const separatorIndex = quoteLine.indexOf(':');
                    const speaker = quoteLine.slice(0, separatorIndex).trim();
                    const words = quoteLine.slice(separatorIndex + 1).trim();
                    const isElla = speaker.toLowerCase().includes('ella');

                    return (
                      <div 
                        key={idx} 
                        className={cn(
                          "flex items-start gap-4",
                          isElla ? "flex-row" : "flex-row-reverse"
                        )}
                      >
                        {/* Avatar */}
                        <div className={cn(
                          "w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-base shadow-lg",
                          isElla 
                            ? "bg-gradient-to-tr from-fuchsia-500 to-pink-500 text-white" 
                            : "bg-gradient-to-tr from-brand-500 to-cyan-500 text-white"
                        )}>
                          {isElla ? "👩‍🏫" : "🧑‍🎓"}
                        </div>

                        {/* Speech bubble */}
                        <div className={cn(
                          "p-4 rounded-2xl max-w-[85%] leading-relaxed space-y-1 relative",
                          isElla 
                            ? "bg-white/[0.03] border border-white/5 text-zinc-200 rounded-tl-none" 
                            : "bg-brand-500/5 border border-brand-500/20 text-brand-100 rounded-tr-none"
                        )}>
                          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider block font-mono">
                            {speaker}
                          </span>
                          <p className="text-xs md:text-sm font-medium">{words}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
