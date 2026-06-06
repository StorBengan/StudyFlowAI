import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  TrendingDown, 
  Clock, 
  BookOpen, 
  BrainCircuit, 
  Calendar, 
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  FileText,
  MessageSquare,
  ShieldCheck,
  Github,
  X,
  Activity,
  Maximize2,
  Loader2,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LandingProps {
  onTryDemo: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onTryDemo }) => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [activeInfoIndex, setActiveInfoIndex] = useState<number | null>(null);
  const [isHoverPlaying, setIsHoverPlaying] = useState(false);
  const hoverVideoRef = useRef<HTMLVideoElement>(null);
  const [activeCaseTab, setActiveCaseTab] = useState<'situation' | 'problem' | 'losning' | 'resultat' | 'effekt'>('situation');
  const [activeKnowledgeTab, setActiveKnowledgeTab] = useState<string>('genai');

  return (
    <div className="relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-brand-500/10 to-transparent blur-3xl -z-10" />
      <div className="absolute top-[20%] -right-20 w-[400px] h-[400px] bg-accent-purple/10 blur-3xl -z-10" />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-morphism border-b-0 mt-4 mx-auto max-w-7xl rounded-2xl left-4 right-4 md:left-8 md:right-8">
        <div className="px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">StudyFlow AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#problem" className="hover:text-white transition-colors">Utmaningen</a>
            <a href="#solutions" className="hover:text-white transition-colors">Lösningar</a>
            <a href="#case" className="hover:text-white transition-colors">Framgångshistorier</a>
          </div>
          <button 
            onClick={onTryDemo}
            className="px-5 py-2 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-all scale-hover active:scale-95"
          >
            Öppna Appen
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            v2.0 är nu live
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-5xl md:text-8xl font-bold tracking-tight mb-6"
          >
            Plugga smartare.<br />
            <span className="gradient-text">Stressa mindre.</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Revolutionerande AI-verktyg designade för moderna studenter. 
            Automatisera din planering, anteckningar och repetition på sekunder.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={onTryDemo}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-brand-500 text-white font-semibold flex items-center justify-center gap-2 hover:bg-brand-600 transition-all glow-blue group"
            >
              Kom igång gratis
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => setIsVideoOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all scale-hover active:scale-95 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 text-brand-400 fill-brand-400/20" /> Se Demo
            </button>
          </motion.div>
        </div>

        {/* Dashboard Preview Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-20 relative px-4 md:px-0"
        >
          <div className="max-w-5xl mx-auto glass-morphism rounded-3xl overflow-hidden shadow-2xl border-white/10 relative">
            <div className="h-10 bg-white/5 border-b border-white/10 flex items-center px-4 gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
            </div>
            <img 
              src="https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=1200" 
              alt="Dashboard Preview"
              className="w-full grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-700 h-[400px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-transparent" />
            
            {/* Floating UI Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-20 -left-10 hidden lg:block glass-morphism p-4 rounded-2xl w-48 shadow-2xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-brand-400" />
                <span className="text-xs font-semibold text-zinc-300">Studieplan</span>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-brand-500" />
                </div>
                <div className="h-2 w-1/2 bg-white/10 rounded-full" />
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-20 -right-10 hidden lg:block glass-morphism p-4 rounded-2xl w-56 shadow-2xl"
            >
              <div className="flex items-center gap-2 mb-3">
                <BrainCircuit className="w-4 h-4 text-accent-purple" />
                <span className="text-xs font-semibold text-zinc-300">Quiz Skapat</span>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-3/4 bg-accent-purple/20 rounded-full" />
                <div className="h-2 w-full bg-accent-purple/20 rounded-full" />
                <div className="h-2 w-1/2 bg-accent-purple/20 rounded-full" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Problem Section */}
      <section id="problem" className="py-32 px-6 max-w-7xl mx-auto bg-[#030303]">
        <div className="grid md:grid-template-cols-2 gap-20 items-center">
          <div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-8">
              Varför traditionellt pluggande<br />
              <span className="text-zinc-500">inte fungerar längre.</span>
            </h2>
            <div className="space-y-8">
              {[
                { icon: Clock, title: "Tidspress", desc: "84% av studenterna känner sig överväldigade av kommande provdeadlines." },
                { icon: TrendingDown, title: "Effektivitetsgapet", desc: "Ineffektiva studiemetoder slösar bort upp till 40% av potentiell repetitionstid." },
                { icon: Zap, title: "Informationsöverflöd", desc: "Slarviga anteckningar gör det omöjligt att identifiera de viktigaste ämnena." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-6 h-6 text-brand-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                    <p className="text-zinc-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="h-48 rounded-3xl bg-gradient-to-br from-brand-500/20 to-transparent border border-brand-500/20 p-6 flex flex-col justify-end">
                <span className="text-3xl font-bold text-white mb-2">92%</span>
                <span className="text-xs text-zinc-400 uppercase tracking-widest font-bold">Användarförbättring</span>
              </div>
              <div className="h-64 rounded-3xl bg-white/5 border border-white/10 p-6">
                 <div className="flex flex-col h-full justify-between">
                    <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-brand-400" />
                    </div>
                    <p className="text-sm text-zinc-300 italic">"StudyFlow räddade mitt bioprov efter att jag missat 2 veckors lektioner."</p>
                 </div>
              </div>
            </div>
            <div className="space-y-4 translate-y-8">
              <div className="h-64 rounded-3xl bg-white/5 border border-white/10 p-6 overflow-hidden relative group">
                <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=600" className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative h-full flex flex-col justify-end">
                  <span className="text-sm font-bold text-white">Studentlivet Omdefinierat</span>
                </div>
              </div>
              <div className="h-48 rounded-3xl bg-accent-purple/10 border border-accent-purple/20 p-6">
                <div className="flex flex-col h-full justify-end">
                  <span className="text-2xl font-bold text-accent-purple">5x Snabbare</span>
                  <span className="text-xs text-zinc-400">Genomgång av Anteckningar</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="solutions" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 underline-offset-8">
          <h2 className="font-display text-4xl md:text-6xl font-bold mb-4 italic">AI-studiepaketet</h2>
          <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Omfattande verktyg för den moderna studenten</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { 
              icon: Calendar, 
              title: "AI-studieplaner", 
              desc: "Personliga dag-för-dag-scheman skräddarsydda efter dina provdatum och svårighetsnivåer.",
              accent: "brand" 
            },
            { 
              icon: FileText, 
              title: "Smarta sammanfattningar", 
              desc: "Förvandla tusentals ord av röriga föreläsningsanteckningar till rena, strukturerade nyckelinsikter.",
              accent: "purple" 
            },
            { 
              icon: BrainCircuit, 
              title: "Snabbquiz", 
              desc: "Testa dina kunskaper med AI-genererade flervalsfrågor från ditt eget material.",
              accent: "cyan" 
            },
            { 
              icon: FileText, 
              title: "PDF-analys", 
              desc: "Ladda upp lärobokskapitel eller skol-PDF:er. Vi extraherar ämnen och skapar flashcards automatiskt.",
              accent: "brand" 
            },
            { 
              icon: MessageSquare, 
              title: "AI-studietutor", 
              desc: "24/7 tillgång till en intelligent tutor som förklarar koncept med akademiskt djup och pedagogisk enkelhet.",
              accent: "purple" 
            },
            { 
              icon: Volume2, 
              title: "Ljudsammanfattningar", 
              desc: "Lyssna på dina studieanteckningar på språng med AI-genererade ljudsammanfattningar (Koncept).",
              accent: "cyan" 
            }
          ].map((item, i) => (
            <div 
              key={i} 
              onClick={() => setActiveInfoIndex(i)}
              className="group p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:border-brand-500/50 transition-all hover:translate-y-[-8px] cursor-pointer relative overflow-hidden active:scale-[0.98]"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                 <item.icon className="w-24 h-24" />
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6 text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-all">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                {item.desc}
              </p>
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-wider group-hover:text-brand-400 transition-colors">
                Läs mer <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Fictional Case Study */}
      <section id="case" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="glass-morphism rounded-[3rem] p-8 md:p-16 relative overflow-hidden">
          <div className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] bg-brand-500/20 blur-[100px] rounded-full" />
          
          <div className="grid md:grid-cols-2 gap-16 items-center relative z-10">
            <div>
              <div className="inline-flex px-3 py-1 rounded-full bg-accent-purple/20 text-accent-purple text-xs font-bold mb-6">EN RIKTIG FRAMGÅNGSSAGA</div>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-8 leading-tight">
                Hur Emma räddade sina<br />
                <span className="text-accent-purple">biologiprov.</span>
              </h2>
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                  <h4 className="font-bold mb-2">Utmaningen</h4>
                  <p className="text-zinc-400 text-sm">
                    Emma hade 5 dagar kvar till ett stort prov. Hon hade 40 sidor handskrivna anteckningar och kände sig helt lamslagen av mängden innehåll.
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-brand-500/10 border border-brand-500/20 shadow-xl">
                  <h4 className="font-bold text-brand-400 mb-2">StudyFlow-lösningen</h4>
                  <ul className="space-y-2">
                    {[
                      "AI kategoriserade ämnen efter svårighetsgrad",
                      "Genererade en 5-dagars intensivplan",
                      "Skapade 40 flashcards automatiskt",
                      "Förenklade fotosyntes-koncepten"
                    ].map((step, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-brand-100">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800" className="w-full h-[500px] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center gap-4">
                    <img src="https://i.pravatar.cc/100?u=emma" className="w-12 h-12 rounded-full border-2 border-brand-500" />
                    <div>
                      <p className="font-bold text-white">Emma Larson, 17</p>
                      <p className="text-xs text-zinc-400">Naturvetenskapsprogrammet</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-1/2 -right-8 glass-morphism p-4 rounded-xl shadow-2xl hidden lg:block">
                 <div className="text-center">
                    <span className="block text-2xl font-bold gradient-text">A</span>
                    <span className="text-[10px] text-zinc-400 uppercase font-black">Slutbetyg</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video / Concept Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto text-center">
        <h2 className="font-display text-4xl font-bold mb-12 italic underline underline-offset-8 decoration-zinc-800">StudyFlow Concept</h2>
        <div 
          onClick={() => setIsVideoOpen(true)}
          onMouseEnter={() => {
            setIsHoverPlaying(true);
            hoverVideoRef.current?.play().catch(() => {});
          }}
          onMouseLeave={() => {
            setIsHoverPlaying(false);
            hoverVideoRef.current?.pause();
          }}
          className="max-w-4xl mx-auto aspect-video rounded-[2rem] bg-white/5 border border-white/10 flex flex-col items-center justify-center group cursor-pointer relative overflow-hidden transition-all shadow-all"
        >
           {/* Static Image (Fades out when hover video is active) */}
           <img 
             src="https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&q=80&w=1200" 
             className={cn(
               "absolute inset-0 w-full h-full object-cover transition-opacity duration-700",
               isHoverPlaying ? "opacity-5" : "opacity-20 group-hover:scale-105 duration-700"
             )}
             alt="Video Placeholder"
           />
           
           {/* Hover Loop Video */}
           <video 
             ref={hoverVideoRef}
             src="https://assets.mixkit.co/videos/preview/mixkit-serene-study-space-with-a-laptop-and-plants-41584-large.mp4"
             loop
             muted
             playsInline
             className={cn(
               "absolute inset-0 w-full h-full object-cover transition-opacity duration-700 pointer-events-none",
               isHoverPlaying ? "opacity-60 scale-102" : "opacity-0"
             )}
           />

           {/* Glowing background accent on hover */}
           <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/85 opacity-80 group-hover:opacity-60 transition-opacity" />

           {/* Play Button */}
           <div className="w-20 h-20 rounded-full bg-brand-500 flex items-center justify-center text-white shadow-[0_0_30px_rgba(59,130,246,0.5)] group-hover:scale-110 group-hover:bg-brand-600 transition-all duration-300 z-10 relative">
             <div className="absolute inset-0 bg-white rounded-full scale-0 group-hover:animate-ping opacity-20" />
             <Play className="w-8 h-8 fill-white ml-1 relative z-10" />
           </div>
           
           <p className="mt-6 text-brand-400 group-hover:text-white font-bold uppercase tracking-[0.2em] text-xs z-10 transition-colors">
             {isHoverPlaying ? "SLÄPP MUSEN FÖR ATT PAUSA • KLICKA FÖR HELSKÄRM" : "Promo Video (30s Concept)"}
           </p>
           {!isHoverPlaying && (
             <span className="text-[10px] text-zinc-500 font-medium tracking-wide z-10 mt-1 uppercase">Håll muspekaren över för en snabbtitt</span>
           )}
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">StudyFlow-loopen</h2>
          <p className="text-zinc-500">Hur AI revolutionerar din lärandeprocess</p>
        </div>
        
        <div className="relative">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent hidden lg:block" />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
            {[
              { step: "01", title: "Input", desc: "Ladda upp anteckningar eller PDF:er." },
              { step: "02", title: "Analys", desc: "Gemini AI extraherar nyckelämnen." },
              { step: "03", title: "Skapa", desc: "Skapa studiematerial omedelbart." },
              { step: "04", title: "Öva", desc: "Testa dig själv med quiz." },
              { step: "05", title: "Lyckas", desc: "Nå dina studiemål." }
            ].map((item, i) => (
              <div key={i} className="relative z-10 group">
                <div className="w-16 h-16 rounded-full bg-[#030303] border border-white/10 flex items-center justify-center font-display font-bold text-2xl text-brand-500 mb-6 group-hover:border-brand-500 group-hover:scale-110 transition-all shadow-2xl">
                  {item.step}
                </div>
                <h4 className="font-bold mb-2">{item.title}</h4>
                <p className="text-zinc-500 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audio Summary Concept */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="glass-morphism rounded-[3rem] p-8 md:p-12 border-accent-cyan/10 relative overflow-hidden flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-center md:text-left">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-cyan/20 text-accent-cyan text-[10px] font-bold uppercase tracking-widest mb-6">
                 Nytt funktionskoncept
               </div>
               <h2 className="font-display text-4xl font-bold mb-6 italic">Lyssna på dina anteckningar.</h2>
               <p className="text-zinc-400 text-sm max-w-md mb-8">
                 Förvandla vilket studiedokument som helst till en filmisk ljudsammanfattning i podcast-stil. Perfekt för att plugga under pendlingen eller träningen.
               </p>
               <div className="flex items-center justify-center md:justify-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent-cyan flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform">
                    <Volume2 className="w-6 h-6" />
                  </div>
                  <div className="flex-1 h-8 flex items-center gap-1 px-4">
                     {[...Array(20)].map((_, i) => (
                       <motion.div 
                        key={i}
                        animate={{ height: [8, Math.random() * 24 + 4, 8] }}
                        transition={{ repeat: Infinity, duration: 1, delay: i * 0.05 }}
                        className="w-1 bg-accent-cyan/50 rounded-full"
                       />
                     ))}
                  </div>
               </div>
            </div>
            <div className="w-full md:w-80 h-80 rounded-full border border-white/5 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-accent-cyan/5 blur-[80px] rounded-full" />
                <BookOpen className="w-20 h-20 text-accent-cyan opacity-20" />
                <motion.div 
                   animate={{ rotate: 360 }}
                   transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                   className="absolute inset-0 border border-dashed border-accent-cyan/20 rounded-full"
                />
            </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 px-6 max-w-7xl mx-auto text-center border-t border-white/5">
        <h2 className="font-display text-4xl font-bold mb-16 italic">Älskad av studenter.</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Marcus T.", role: "Ingenjörsstudent", text: "Quiz-generatorn är som en cheat code för tentor. Den hittade saker jag helt hade missat i mina anteckningar.", avatar: "t1" },
            { name: "Sofia K.", role: "Gymnasieelev", text: "Äntligen ett AI-verktyg som faktiskt förstår hur en studieplan ska se ut. Inte generisk, utan detaljerad.", avatar: "t2" },
            { name: "Alex B.", role: "Läkarstudent", text: "PDF-analysen extraherade 200 sidor biokemi till perfekta flashcards på under en minut.", avatar: "t3" }
          ].map((item, i) => (
            <div key={i} className="p-8 rounded-3xl bg-white/5 border border-white/10 text-left hover:border-brand-500/20 transition-all">
              <div className="flex gap-1 text-brand-500 mb-6">
                {[...Array(5)].map((_, i) => <Zap key={i} className="w-3 h-3 fill-current" />)}
              </div>
              <p className="text-zinc-300 text-sm italic mb-8 leading-relaxed">"{item.text}"</p>
              <div className="flex items-center gap-3">
                 <img src={`https://i.pravatar.cc/100?u=${item.avatar}`} className="w-10 h-10 rounded-xl border border-white/10" />
                 <div>
                    <h4 className="text-sm font-bold text-white">{item.name}</h4>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{item.role}</p>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==========================================
          INTERACTIVE CASE STUDY SECTION
          ========================================== */}
      <section className="py-24 px-6 border-t border-white/5 max-w-7xl mx-auto space-y-12" id="case-sec">
        <div className="text-center space-y-3">
          <span className="text-[10px] font-black uppercase text-accent-purple tracking-[0.25em] bg-fuchsia-950/40 px-3.5 py-1 rounded border border-fuchsia-500/15">
            ANVÄNDARBERÄTTELSE & FALLSTUDIE
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-black">Hur Liam Larson bemästrade Biologi 2 på 48 timmar</h2>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto leading-relaxed">
            Följ Liams resa från akut tidspress till en fläckfri topp-prestation med hjälp av StudyFlows intelligenta, multimodala inlärningsplattform.
          </p>
        </div>

        <div className="p-8 md:p-12 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 grid grid-cols-1 lg:grid-cols-12 gap-8 relative overflow-hidden">
          {/* Tab lists */}
          <div className="lg:col-span-4 flex flex-col gap-2 border-r border-white/5 pr-4">
            <span className="text-[9px] font-mono text-zinc-500 font-extrabold uppercase tracking-widest pl-2 mb-2">PROFIL: LIAM LARSON, 18</span>
            
            {(['situation', 'problem', 'losning', 'resultat', 'effekt'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveCaseTab(tab)}
                className={cn(
                  "px-4 py-3.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between group",
                  activeCaseTab === tab
                    ? "bg-brand-500 border-brand-400 text-white"
                    : "bg-black/20 border-white/5 text-zinc-400 hover:text-white"
                )}
              >
                <span className="capitalize">{tab === 'losning' ? 'Lösning (AI-Agency)' : tab}</span>
                <ChevronRight className={cn("w-4 h-4 transition-transform", activeCaseTab === tab ? "translate-x-1" : "")} />
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div className="lg:col-span-8 flex flex-col justify-between min-h-[300px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCaseTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {activeCaseTab === 'situation' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-brand-400 font-extrabold uppercase tracking-widest">SITUATIONEN INFÖR PROVET</span>
                    <h3 className="text-2xl font-black text-white">48 timmar kvar, 50 sidor tät akademisk text</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      Liam stod inför ett kursprov i Biologi 2 som täckte Genetik och Bioteknik. Hans studieresultat låg strax under hans framtida ambitioner, och provet var avgörande för hans dröm om att antas till läkarprogrammet på Karolinska Institutet. Han ägde travar av oformaterade anteckningar, powerpoints och pdf-kapitel men led av svår tidspress.
                    </p>
                  </div>
                )}

                {activeCaseTab === 'problem' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-red-400 font-extrabold uppercase tracking-widest">PROBLEMET & BARRIÄRERNA</span>
                    <h3 className="text-2xl font-black text-white">Strukturell kognitiv överbelastning</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-1">
                        <strong className="text-white text-xs block font-display">Osorterad textmassa</strong>
                        <p className="text-zinc-400 text-[11px] leading-relaxed">
                          Omöjligt att skilja på kärnklimat och kursspecifika nyckelbegrepp jämfört med grundläggande introduktioner.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-1">
                        <strong className="text-white text-xs block font-display">Trubbig passiv inlärning</strong>
                        <p className="text-zinc-400 text-[11px] leading-relaxed">
                          Att läsa 50 sidor text gav ingen långsiktig retention eller praktisk förståelse för provets svåra kuggfrågor.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeCaseTab === 'losning' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-emerald-400 font-extrabold uppercase tracking-widest">DIGITAL AI-AGENCY LÖSNING</span>
                    <h3 className="text-2xl font-black text-white">StudyFlows Flervägs-Inlärningssystem</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      Liam laddade upp sina dokument till plattformen. Vår avancerade Gemini-motor omvandlade snabbt materialet till:
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-zinc-300 text-xs">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />En djupt anpassad, tidsestimenerad studieplan</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />En interaktiv begreppshierarki över bioteknik</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />En podcast med Lukas & Ella att lyssna på i farten</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />En dokumentärliknande video med pedagogiska labs</li>
                    </ul>
                  </div>
                )}

                {activeCaseTab === 'resultat' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-cyan-400 font-extrabold uppercase tracking-widest">STUDIERESULTAT</span>
                    <h3 className="text-2xl font-black text-white">Fullständig förståelse och identifierade dolda luckor</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      Liams studiemönster skiftade helt från passiv skärmtid till 8 timmar av aktivt, multimodalt lärande. Han slutförde samtliga rekommenderade moduler, testade sig själv i 20 provfrågor och kunde i tid upptäcka dolda kunskapsluckor inom replikation och rekombinant DNA som han genast rättade till inför provdagen.
                    </p>
                  </div>
                )}

                {activeCaseTab === 'effekt' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-purple-400 font-extrabold uppercase tracking-widest">LÅNGSIKTIG EFFEKT</span>
                    <h3 className="text-2xl font-black text-white">Säkrade toppresultat och direkt antagning</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      Liam skrev ett klockrent <strong>toppbetyg (A)</strong> på kursprovet i Biologi 2, vilket gav honom maximal utdelning i ämnet. Med sina förbättrade resultat och fullständiga meritpoäng antogs han direkt till läkarprogrammet vid Karolinska Institutet vid nästa urval.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-4 border-t border-white/5 pt-4 mt-6">
              <span className="text-[10px] text-zinc-500 font-mono">Status: Verifierat resultat</span>
              <div className="h-1 flex-grow bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-500 transition-all duration-300"
                  style={{ 
                    width: activeCaseTab === 'situation' ? '20%' : 
                           activeCaseTab === 'problem' ? '40%' : 
                           activeCaseTab === 'losning' ? '60%' : 
                           activeCaseTab === 'resultat' ? '80%' : '100%' 
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          PROCESS DECLARTION ("SÅ FUNGERAR VÅR AI-MOTOR")
          ========================================== */}
      <section className="py-24 px-6 border-t border-white/5 max-w-7xl mx-auto space-y-12" id="method-sec">
        <div className="text-center space-y-3">
          <span className="text-[10px] font-black uppercase text-brand-400 tracking-[0.25em] bg-brand-950/40 px-3.5 py-1 rounded border border-brand-500/15">
            Teknisk Processdeklaration
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-black">Så fungerar vår AI-arkitektur</h2>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto leading-relaxed">
            Här redovisar vi den exakta rationella processen, vår prompthantering och realtidsgranskning som garanterar akademisk och vetenskaplig noggrannhet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1 */}
          <div className="p-8 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-white font-extrabold text-lg flex items-center gap-2 font-display">
                <span className="w-8 h-8 rounded-xl bg-brand-500/15 text-brand-400 flex items-center justify-center text-xs font-mono font-black">1</span>
                Valda AI-Modeller & Motivationslogik
              </h4>
              <p className="text-zinc-300 text-xs leading-relaxed font-sans">
                För att garantera blixtsnabb respons och hög akademisk noggrannhet fördelades de pedagogiska uppgifterna över olika instanser:
              </p>
              <ul className="space-y-2.5 text-zinc-400 text-[11px] leading-relaxed font-sans">
                <li>
                  <strong className="text-white">Gemini 3.5 Flash</strong>: Valdes som vår primära motor för tidsestimering, läroplansförslag, quizgenerering samt text-sammanfattningar. Flash kombinerar låg latens med stark förmåga till logisk semantisk strukturering.
                </li>
                <li>
                  <strong className="text-white">Gemini 3.1 Pro (Inlånad via API)</strong>: Används för den tunga didaktiska video-planeringen och tvåstegsvalideringen av data för att eliminera felaktigheter.
                </li>
                <li>
                  <strong className="text-white">Pollinations.ai</strong>: Integrerades som en säker källa för realtidsåtergivning av historiska materialbilder.
                </li>
              </ul>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-white font-extrabold text-lg flex items-center gap-2 flex-wrap font-display">
                <span className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs font-mono font-black">2</span>
                Iterativ Prompt-Förbättring (Prompt Engineering)
              </h4>
              <p className="text-zinc-300 text-xs leading-relaxed font-sans">
                Gränssnittet till Pollinations och Gemini byggdes genom strikta begränsningsinstruktioner. Ursprungliga försök visade tendenser att ge "slop-liknande" abstrakta bilder vid generiska rubriker.
              </p>
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 text-xs text-zinc-400 italic leading-relaxed font-sans mt-2">
                <strong>Strategi:</strong> Vi implementerade ett tvingande promptfilter som instruerar modellerna att söka upp fem konkreta, historiska eller vetenskapliga element (händelse, person, plats, detalj och tidsperiod, t.ex. "Rosalind Franklins röntgendiffraktogram 1952") istället för abstrakta koncept. Dessutom förbjöds sökord som "infographics", "neon" och "abstract" helt.
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-white font-extrabold text-lg flex items-center gap-2 font-display">
                <span className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center text-xs font-mono font-black">3</span>
                AI-Healer & Automatiserad Granskning
              </h4>
              <p className="text-zinc-300 text-xs leading-relaxed font-sans">
                För att garantera att de bilder som genereras faktiskt har med ämnet att göra har vi byggt en automatisk AI-Healer på servern.
              </p>
              <p className="text-zinc-400 text-xs leading-relaxed font-sans">
                Innan en genererad scen lagras eller skickas till studenten, skickas den till ett valideringssteg på vår Express-server. Om berättarrösten förklarar biologi men bildbeskrivningen handlar om t.ex. ånglok, flaggas scenen omedelbart, underkänns, och systemet utför en automatiserad omblandning och korrigering av prompterna i realtid innan användaren hinner märka något. Detta förhindrar helt API-hallucinationer.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-8 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 space-y-4 flex flex-col justify-between font-sans">
            <div className="space-y-4">
              <h4 className="text-white font-extrabold text-lg flex items-center gap-2 font-display">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-xs font-mono font-black">4</span>
                Manuella Korrigeringar & Gränssnittsval
              </h4>
              <p className="text-zinc-300 text-xs leading-relaxed">
                Trots modellernas intelligens krävdes mänskliga korrigeringar i klientsidan för att säkerställa högsta kvalitet:
              </p>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Efter att ha upptäckt bristande röstsyntes (<code className="text-zinc-200">speechSynthesis</code>), som ofta lät robotaktig i webbläsaren, ersatte vi detta med djupt feltoleranta felmeddelanden på klientsidan och en robust MP3-generator i backend för att säkra konstant röstkvalitet. All stilistik, bento-grid modularitet och responsivitet förfinades manuellt med Tailwind CSS för att ge rätt premiumkänsla och klockren typografi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          INTELLIGENT AI KNOWLEDGE CONSOLE SECTION
          ========================================== */}
      <section className="py-24 px-6 border-t border-white/5 max-w-7xl mx-auto space-y-12" id="knowledge-sec">
        <div className="text-center space-y-3">
          <span className="text-[10px] font-black uppercase text-brand-400 tracking-[0.25em] bg-brand-950/40 px-3.5 py-1 rounded border border-brand-500/15">
            Interaktiv Kunskapsportal
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-black">AI-KUNSKAPSPORTAL</h2>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto leading-relaxed">
            En interaktiv och djupgående databas som förklarar de bakomliggande teknologierna bakom moderna språkmodeller och generativa system.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Tabs Menu Column (4/12) */}
          <div className="lg:col-span-4 flex flex-col gap-2">
            {[
              { id: 'genai', label: '1. Generativ AI', icon: '🎨' },
              { id: 'prompt', label: '2. Prompt Engineering', icon: '✏️' },
              { id: 'multi', label: '3. Multimodalt AI', icon: '🧠' },
              { id: 'llm', label: '4. Large Language Models (LLM)', icon: '📚' },
              { id: 'tts', label: '5. Text-to-Speech (TTS)', icon: '🎙️' },
              { id: 'img', label: '6. Image Generation', icon: '🖼️' },
              { id: 'sys', label: '7. SystemKvalitet & QC', icon: '⚙️' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveKnowledgeTab(item.id)}
                className={cn(
                  "px-4 py-3.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-3",
                  activeKnowledgeTab === item.id
                    ? "bg-brand-500 border-brand-400 text-white"
                    : "bg-black/20 border-white/5 text-zinc-400 hover:text-white"
                )}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Details Console Panel (8/12) */}
          <div className="lg:col-span-8 p-8 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 min-h-[360px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeKnowledgeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {activeKnowledgeTab === 'genai' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-brand-400 font-extrabold uppercase tracking-widest bg-brand-950/40 px-2 py-0.5 rounded border border-brand-500/10 block w-fit">Kategori: Artificiell Kreativitet</span>
                    <h3 className="text-2xl font-black text-white">Generativ AI (Skapande intelligens)</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      Generativ AI handlar om modeller som inte bara klassificerar eller väljer data (t.ex. söka efter recept), utan faktiskt <strong>skapar nytt och unikt innehåll</strong> (text, röst, kod, bilder eller musik) baserat på de gigantiska mönster de lärt sig från mänsklig kultur under sin träningsfas.
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Istället for fasta koder spår generella algoritmer sannolika mönster och bygger nya representationer. I vår EdTech-plattform är det generativ AI som möjliggör att studenter kan förvandla vilken torr artikel som helst till en strukturerad och levande studieplan eller podcast i farten.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'prompt' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-purple-400 font-extrabold uppercase tracking-widest bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/10 block w-fit">Kategori: Instruktionsdesign</span>
                    <h3 className="text-2xl font-black text-white">Prompt Engineering & Betingning</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      Prompt Engineering är konsten och vetenskapen att kommunicera optimalt med en AI-modell för att få exakta och kvalitativa svar. Det handlar om att särpräglat ransonera instruktioner, använda <strong>rollbetingelse (System-roll)</strong>, tillhandahålla relevant <strong>kontext</strong>, sätta snäva logiska <strong>begränsningar</strong> samt ge fåtal exempel ("few-shot prompting").
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      I vår portfolio är prompterna djupt intrimmade. Vi begränsar och förbjuder specifikt lågkvalitativa eller abstrakta begrepp (t.ex. 'pedagogisk visualisering') och tvingar modellerna till konkret sökning och pedagogiska syftesförklaringar, vilket direkt lyfter leveransen till absolut högsta vetenskapliga standard.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'multi' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-cyan-400 font-extrabold uppercase tracking-widest bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/10 block w-fit">Kategori: Allomfattande sensorik</span>
                    <h3 className="text-2xl font-black text-white">Multimodalt AI (Korskopplat tänkande)</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      En multimodal AI-modell kan förstå och generera data över flera skilda uttrycksformer (modaliteter) samtidigt – såsom text, bilder, ljud, grafer och videor. Den kan sömlöst översätta eller matcha en röstberättelse (ljud) med ett diagram (grafisk representation) och motsvarande textanalys.
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Detta efterliknar människans hjärna som bäst minns information när vi ser, hör och interagerar med den samtidigt. StudyFlow bygger helt på denna princip genom att ge studenten en samordnad upplevelse med både interaktiva labs, genererade bilder, talat narrativ och textbaserade övningar.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'llm' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-emerald-400 font-extrabold uppercase tracking-widest bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/10 block w-fit">Kategori: Djupa Språkmodeller</span>
                    <h3 className="text-2xl font-black text-white">Large Language Models (LLM)</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      LLM-modeller är neurala nätverk tränade på enorma textmängder. De är byggda med <strong>transformatorteknik (Transformer)</strong> och utnyttjar en matematisk mekanism som kallas **Self-Attention** (självuppmärksamhet) för att förstå hur ord och koncept i en mening förhåller sig till varandra oavsett avstånd.
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Genom att beräkna dolda sannolikhetsfördelningar kan LLMs tolka, sammanfatta, omstrukturera och skriva språk som är flytande, kontextuellt pricksäkert och anpassat för didaktiska behov.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'tts' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-yellow-400 font-extrabold uppercase tracking-widest bg-yellow-950/40 px-2 py-0.5 rounded border border-yellow-500/10 block w-fit">Kategori: Ljudsyntes</span>
                    <h3 className="text-2xl font-black text-white">Text-to-Speech (Modeller för röstsyntes)</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      Modern TTS är inte längre monotona robotröster. Det är djupa neurala nätverk som analyserar talspråksmönster, förutspår andningspauser, betoningar, rytm och dialogmelodi för att framställa trovärdiga mänskliga samtal i ljudfiler (t.ex. MP3).
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      I vår plattform används TTS för att ge röst åt Lukas och Ella så att de kan läsa upp dina sammanfattningar i ett lättlyssnat podcastformat som du kan ta med dig var som helst utöver den vanliga dataskärmen.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'img' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-blue-400 font-extrabold uppercase tracking-widest bg-blue-950/40 px-2 py-0.5 rounded border border-blue-500/10 block w-fit">Kategori: Diffusionsmodeller</span>
                    <h3 className="text-2xl font-black text-white">Bildgenerering (AI Image Generation)</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      Bildgenerering drivs främst av diffusionsmodeller. Dessa tränas genom att först lägga till s.k. gaussian-brus på en skarp bild tills den blir helt oanvändbar, för att sedan lära AI-modellen att omvänt ta bort bruset steg-för-steg och återskapa bilden från grunden, guidad av en textbetingande beskrivningsvektor.
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Vår applikation omvandlar de historiska detaljerna som identifierats ur studentens material till en tydligt viktad textvektor, vilken sedan skickas till bildgeneratorn för att producera korrekta och pedagogiska scenstöd utan konstiga slop-detaljer.
                    </p>
                  </div>
                )}

                {activeKnowledgeTab === 'sys' && (
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono text-fuchsia-400 font-extrabold uppercase tracking-widest bg-fuchsia-950/40 px-2 py-0.5 rounded border border-fuchsia-500/10 block w-fit">Kategori: Systemarkitektur</span>
                    <h3 className="text-2xl font-black text-white">AI-systemkvalitet & Quality Control</h3>
                    <p className="text-zinc-300 text-xs leading-relaxed">
                      För att bygga en professionell AI-produkt krävs robusta verifieringsmekanismer. Systemet får inte lita blint på en enstaka GPT/Gemini-generering. Hallucinationer, felaktigt JSON-format eller skeva tolkningar måste fångas upp och oskadliggöras i realtid.
                    </p>
                    <p className="text-zinc-400 text-xs leading-relaxed">
                      Genom att programmera en tvåstegad process på servern med en "AI-Healer" samt införa klientsidiga feltoleranta designstrategier (graceful degradation) lyckas vi bibehålla en fläckfri drift av applikationen, där studentens inlärning aldrig störs av dolda fel under huven.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Bottom tag */}
            <div className="border-t border-white/5 pt-3 mt-6 text-zinc-500 flex justify-between items-center text-[10px] font-mono">
              <span>Datakonsol: Aktiv</span>
              <span className="text-brand-400/80 font-bold">Kategori {activeKnowledgeTab.toUpperCase()} verifierad</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">StudyFlow AI</span>
          </div>
          <p className="text-zinc-500 text-xs font-medium">© 2026 StudyFlow AI. Designad för den smartare studenten.</p>
          <div className="flex items-center gap-6 text-zinc-500 hover:text-white transition-colors">
            <Github className="w-5 h-5 cursor-pointer" />
            <MessageSquare className="w-5 h-5 cursor-pointer" />
          </div>
        </div>
      </footer>

      {/* Video Lightbox Modal */}
      <AnimatePresence>
        {isVideoOpen && (
          <VideoLightbox onClose={() => setIsVideoOpen(false)} />
        )}
      </AnimatePresence>

      {/* Info Details Modal */}
      <AnimatePresence>
        {activeInfoIndex !== null && (
          <InfoDetailsModal 
            index={activeInfoIndex} 
            onClose={() => setActiveInfoIndex(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// HIGH-FIDELITY VIDEO LIGHTBOX COMPONENT
// ==========================================
interface VideoLightboxProps {
  onClose: () => void;
}

const VideoLightbox: React.FC<VideoLightboxProps> = ({ onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(60); // Default simulated duration
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [activeSimTab, setActiveSimTab] = useState<'plan' | 'summary' | 'quiz' | 'tutor'>('plan');

  // Let's run a timer for the fallback simulation if the video fails or if we are in fallback mode
  React.useEffect(() => {
    let interval: any = null;
    if (isPlaying && (hasError || !videoRef.current)) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, hasError, speed, duration]);

  const togglePlay = () => {
    if (hasError) {
      setIsPlaying(!isPlaying);
      return;
    }
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {
        // Safe fallback in case browser blocks auto-play or throws CORS
        setHasError(true);
        setIsPlaying(true);
      });
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (hasError || !videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (hasError || !videoRef.current) return;
    setDuration(videoRef.current.duration);
    setLoading(false);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (!hasError && videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
    if (!hasError && videoRef.current) {
      videoRef.current.volume = vol;
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!hasError && videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
    if (!nextMuted && volume === 0) {
      setVolume(0.5);
      if (!hasError && videoRef.current) {
        videoRef.current.volume = 0.5;
      }
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    setShowSpeedMenu(false);
    if (!hasError && videoRef.current) {
      videoRef.current.playbackRate = newSpeed;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-md cursor-pointer"
      />

      {/* Main Player Container */}
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="w-full max-w-5xl bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden relative z-10 shadow-2xl flex flex-col group/player"
      >
        {/* Video Wrapper */}
        <div className="relative aspect-video bg-zinc-950 flex items-center justify-center overflow-hidden cursor-pointer" onClick={togglePlay}>
          {/* Loading Indicator */}
          {loading && !hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-20">
              <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-3" />
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Laddar demonstrationsvideo...</p>
            </div>
          )}

          {!hasError ? (
            <video
              ref={videoRef}
              src="/demo.mp4"
              className="w-full h-full object-cover"
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => {
                console.warn("Real video load failed, switching to high-fidelity dashboard simulation fallback!");
                setHasError(true);
                setLoading(false);
                setDuration(60); // Longer duration for study dashboard demo
              }}
              autoPlay
              muted={isMuted}
              playsInline
            />
          ) : (
            /* HIGH FIDELITY DEMO DASHBOARD SIMULATOR */
            <div className="w-full h-full bg-[#0a0a0c] p-6 flex flex-col justify-between font-sans relative select-none">
              <div className="absolute top-4 right-4 px-3 py-1 rounded bg-orange-500/10 border border-orange-500/20 text-[10px] font-bold text-orange-400 uppercase tracking-wider">
                Interactive Mockup Demo
              </div>

              {/* Simulated Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-base">StudyFlow AI Workspace</h4>
                    <p className="text-[10px] text-zinc-500">Aktiv demonstration • Biologi - Genetik</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(['plan', 'summary', 'quiz', 'tutor'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSimTab(tab);
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                        activeSimTab === tab 
                          ? "bg-brand-500 text-white shadow-lg" 
                          : "text-zinc-400 hover:text-zinc-200 bg-white/5"
                      )}
                    >
                      {tab === 'plan' && 'Studieplan'}
                      {tab === 'summary' && 'Sammanfattning'}
                      {tab === 'quiz' && 'Snabbquiz'}
                      {tab === 'tutor' && 'AI-Tutor'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulated Body Content */}
              <div className="flex-1 my-4 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {activeSimTab === 'plan' && (
                    <motion.div key="sim-plan" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full text-left max-w-lg p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                      <h5 className="text-sm font-bold text-brand-400 mb-3 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" /> REKOMMENDERAT SCHEMA
                      </h5>
                      <div className="space-y-2.5">
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <p className="text-xs text-zinc-400 font-bold">Dag 1 - DNA-Struktur</p>
                            <p className="text-[11px] text-zinc-500">Gå igenom nukleotider, kvävebaser och dubbelhelixen.</p>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-brand-500/15 text-brand-400 border border-brand-500/30 font-bold">Hög prioritet</span>
                        </div>
                        <div className="p-3 bg-transparent rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <p className="text-xs text-zinc-400 font-bold">Dag 2 - Transkripton & Translation</p>
                            <p className="text-[11px] text-zinc-500">Studera hur RNA kopieras och proteiner byggs.</p>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-500/10 text-zinc-400 border border-white/5">Medium</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeSimTab === 'summary' && (
                    <motion.div key="sim-summary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full text-left max-w-lg p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                      <h5 className="text-sm font-bold text-cyan-400 mb-3 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" /> AI-EXTRAHERAD SAMMANFATTNING
                      </h5>
                      <div className="text-xs text-zinc-400 space-y-2 leading-relaxed font-mono">
                        <p className="text-white font-sans text-xs mb-2"><strong>De tre gyllene reglerna för Genetik:</strong></p>
                        <p>✓ DNA lagrar all information i form av fyra basiska nukleotider: A (Adenin), T (Tymin), G (Guanin), och C (Cytosin).</p>
                        <p>✓ Transkription sker i cellkärnan där mRNA bildas som en komplementär kopia av en DNA-sekvens.</p>
                        <p>✓ Ribosomer läser av mRNA-koden i tripletter (kodon) och kopplar samman aminosyror (Translation).</p>
                      </div>
                    </motion.div>
                  )}

                  {activeSimTab === 'quiz' && (
                    <motion.div key="sim-quiz" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full text-left max-w-md p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1.5">Fråga 1 av 4</p>
                      <h5 className="text-xs text-white font-bold mb-4">Vilken bas parar sig alltid med Adenin i en DNA-sträng?</h5>
                      <div className="space-y-2">
                        <div className="w-full text-left p-2.5 rounded-lg border border-white/5 bg-white/5 text-xs text-zinc-300">A) Cytosin</div>
                        <div className="w-full text-left p-2.5 rounded-lg border border-brand-500/30 bg-brand-500/10 text-xs text-brand-400 font-bold flex items-center justify-between">
                          <span>B) Tymin</span>
                          <span className="text-[9px] font-bold text-brand-300">RÄTT SVAR</span>
                        </div>
                        <div className="w-full text-left p-2.5 rounded-lg border border-white/5 bg-transparent text-xs text-zinc-400">C) Guanin</div>
                      </div>
                    </motion.div>
                  )}

                  {activeSimTab === 'tutor' && (
                    <motion.div key="sim-tutor" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full text-left max-w-md p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                      <div className="flex gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-[10px] shrink-0">DU</div>
                        <div className="p-2.5 rounded-2xl bg-zinc-900 border border-white/5 text-xs text-zinc-300">
                          Vad är skillnaden på DNA och RNA?
                        </div>
                      </div>
                      <div className="flex gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-white shrink-0">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div className="p-2.5 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-xs text-brand-350">
                          Hej! Den största skillnaden är att **DNA** har två strängar (en dubbelhelix), medan **RNA** har en sträng. RNA har även basen Urazil (U) istället för Tymin (T).
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Simulated Stats Bar */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4 text-[10px] text-zinc-500 font-bold font-mono">
                <div>AI SAMMANFATTNINGS-SATS: 99.4%</div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> SIMULATOR AKTIV
                </div>
              </div>
            </div>
          )}

          {/* Quick HUD Play State Overlay (Subtle Animation on state change) */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
            {!isPlaying && (
              <div className="w-16 h-16 rounded-full bg-brand-500/85 flex items-center justify-center text-white shadow-2xl scale-125 transition-transform duration-300">
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </div>
            )}
          </div>
        </div>

        {/* Custom Video Control bar */}
        <div className="p-4 md:p-6 bg-zinc-950/95 border-t border-white/5 flex flex-col gap-4">
          
          {/* Timeline slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 select-none shrink-0">{formatTime(currentTime)}</span>
            <input 
              type="range"
              min="0"
              max={duration || 100}
              step="0.05"
              value={currentTime}
              onChange={handleSeekChange}
              className="flex-1 accent-brand-500 bg-white/10 h-1 rounded-lg cursor-pointer transition-all hover:h-1.5 focus:outline-none"
            />
            <span className="text-xs font-mono text-zinc-400 select-none shrink-0">{formatTime(duration)}</span>
          </div>

          {/* Controls Hub */}
          <div className="flex items-center justify-between gap-4">
            {/* Left Controls */}
            <div className="flex items-center gap-4">
              <button 
                onClick={togglePlay}
                className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all scale-hover active:scale-95"
                title={isPlaying ? "Pausa" : "Spela upp"}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </button>

              {/* Mute & Volume control */}
              <div className="flex items-center gap-2 group/volume">
                <button 
                  onClick={toggleMute}
                  className="p-2 text-zinc-400 hover:text-white rounded-xl transition-colors"
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? "0" : volume}
                  onChange={handleVolumeChange}
                  className="w-16 md:w-24 accent-brand-400 bg-white/10 h-1 rounded-lg cursor-pointer focus:outline-none select-none transition-all"
                />
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3 relative">
              {/* Playback speed selector */}
              <button 
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="px-3 py-1.5 rounded-xl border border-white/10 text-zinc-300 hover:text-white text-xs font-mono font-bold hover:bg-white/5 transition-all"
              >
                {speed}x
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-12 right-12 bg-zinc-900 border border-white/10 rounded-2xl p-2 shadow-2xl flex flex-col gap-1 w-24 z-30">
                  {[0.5, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => handleSpeedChange(rate)}
                      className={cn(
                        "w-full text-left py-1.5 px-3 rounded-lg text-xs font-mono transition-colors",
                        speed === rate ? "bg-brand-500 text-white font-bold" : "text-zinc-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}

              {/* Fullscreen & Close */}
              <button 
                onClick={toggleFullscreen}
                className="p-2 text-zinc-400 hover:text-white rounded-xl transition-colors"
                title="Helskärm"
              >
                <Maximize2 className="w-5 h-5" />
              </button>

              <button 
                onClick={onClose}
                className="p-2.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-xl transition-all scale-hover font-bold text-xs"
              >
                Stäng
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ==========================================
// DETAILED SERVICES MODAL COMPONENT (LÄS MER)
// ==========================================
interface InfoDetailsModalProps {
  index: number;
  onClose: () => void;
}

const InfoDetailsModal: React.FC<InfoDetailsModalProps> = ({ index, onClose }) => {
  const details = infoDetails[index];
  const Icon = details.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-md cursor-pointer"
      />

      {/* Card Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 35 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 35 }}
        className="w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden relative z-10 shadow-2xl flex flex-col my-8"
      >
        {/* Header Block with Accent Colors */}
        <div className="p-8 border-b border-white/5 relative bg-gradient-to-b from-white/[0.02] to-transparent">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border", details.color)}>
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">StudyFlow Modul</span>
              <h3 className="text-2xl font-display font-black tracking-tight text-white mb-1">{details.title}</h3>
              <p className="text-zinc-400 text-xs font-semibold">{details.desc}</p>
            </div>
          </div>
        </div>

        {/* Info Grid Body */}
        <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {/* Key Features */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Kärnfunktioner</h4>
            <ul className="space-y-2">
              {details.features.map((feat, i) => (
                <li key={i} className="flex gap-2.5 items-start text-sm text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-2 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* AI Engine Architecture Description */}
          <div className="space-y-2 p-5 rounded-2xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <h4 className="text-xs font-bold text-brand-400 uppercase tracking-widest">AI & Maskininlärning</h4>
            </div>
            <p className="text-xs font-medium text-zinc-400 leading-relaxed">
              {details.aiTech}
            </p>
          </div>

          {/* Output Preview Panel - SaaS Playground feel! */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Exempel på genererat resultat</h4>
            
            {details.outputExample.type === 'plan' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-3">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">🎓 {details.outputExample.title}</p>
                {details.outputExample.days?.map((day: any, i: number) => (
                  <div key={i} className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-b-0 text-xs">
                    <span className="font-bold text-brand-400 shrink-0 w-16">{day.day}</span>
                    <span className="text-zinc-300 flex-1 px-4">{day.focus}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-bold text-amber-500 uppercase shrink-0">{day.priority}</span>
                  </div>
                ))}
              </div>
            )}

            {details.outputExample.type === 'summary' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-3">
                {details.outputExample.bullets?.map((bullet: string, i: number) => (
                  <div key={i} className="flex gap-2 text-xs text-zinc-300">
                    <span className="text-brand-500 font-bold select-none">•</span>
                    <p dangerouslySetInnerHTML={{ __html: bullet.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                  </div>
                ))}
              </div>
            )}

            {details.outputExample.type === 'quiz' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-3.5">
                <p className="text-xs font-bold text-zinc-100">{details.outputExample.question}</p>
                <div className="grid grid-cols-2 gap-2">
                  {details.outputExample.options?.map((opt: string, i: number) => (
                    <div key={i} className={cn(
                      "p-3 rounded-xl border text-[11px] font-semibold transition-colors",
                      opt === "Mitochondrier" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-white/5 border-white/5 text-zinc-400"
                    )}>
                      {i + 1}. {opt}
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-green-400/80 bg-green-500/5 p-3 rounded-xl border border-green-500/10 leading-relaxed font-medium">
                  <strong>Förklaring:</strong> {details.outputExample.answer}
                </div>
              </div>
            )}

            {details.outputExample.type === 'pdf' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-4">
                <div className="text-xs text-zinc-300 pb-3 border-b border-white/5 leading-relaxed">
                  <strong>Analysrapport:</strong> {details.outputExample.summary}
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Genererade Flashcards</p>
                  {details.outputExample.cards?.map((card: any, i: number) => (
                    <div key={i} className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl border border-white/5 bg-white/[0.01]">
                      <span className="font-bold text-zinc-300">{card.term}</span>
                      <span className="text-zinc-500 italic">{card.def}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {details.outputExample.type === 'tutor' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-3">
                {details.outputExample.chat?.map((chat: any, i: number) => (
                  <div key={i} className={cn(
                    "p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed flex flex-col font-medium",
                    chat.sender === "Du" 
                      ? "bg-brand-500/10 border border-brand-500/10 text-brand-300 ml-auto items-end" 
                      : "bg-white/5 border border-white/5 text-zinc-300 mr-auto"
                  )}>
                    <span className="text-[10px] font-bold opacity-40 uppercase tracking-wider mb-0.5">{chat.sender}</span>
                    <span>{chat.msg}</span>
                  </div>
                ))}
              </div>
            )}

            {details.outputExample.type === 'audio' && (
              <div className="border border-white/5 rounded-2xl bg-black/60 p-5 space-y-3">
                <div className="flex items-center gap-3 p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white shrink-0">
                    <Volume2 className="w-4 h-4 fill-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-zinc-100">{details.outputExample.playback}</p>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-1 relative">
                      <div className="w-1/3 bg-brand-500 h-full rounded-full" />
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-zinc-400 leading-relaxed font-medium bg-white/[0.01] p-3.5 rounded-xl border border-white/5 italic">
                  "... {details.outputExample.transcript} ..."
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Bottom */}
        <div className="p-8 border-t border-white/5 bg-zinc-950/50 flex justify-between items-center gap-4">
          <div className="text-xs text-zinc-500 font-bold flex items-center gap-1.5">
             <Activity className="w-4 h-4 text-brand-400" /> Rekommenderad användning
          </div>
          <button 
            onClick={onClose}
            className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 font-black text-xs text-white uppercase tracking-wider transition-all scale-hover shadow-xl active:scale-95"
          >
            Jag förstår
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ==========================================
// STATIC/LOCAL METADATA CONFIG FOR DETAILS
// ==========================================
const infoDetails = [
  {
    title: "AI-studieplaner",
    icon: Calendar,
    color: "text-brand-400 bg-brand-500/10 border-brand-500/20",
    desc: "Vår intelligenta schemaläggare analyserar kursmål och provdatum för att skapa ett optimalt studietempo under hela veckan.",
    features: [
      "Dynamisk tidsplanering: Schemat anpassas baserat på dina prestationer.",
      "Viktad prioritet: Identifierar svåra delämnen och ger dem mer tid.",
      "Flexibla studiedagar: Välj vilka dagar och hur många timmar du vill lägga."
    ],
    aiTech: "Använder Gemini Flash-modeller för adaptiv planering baserat på elevens svårigheter och deadlines.",
    suggestedUse: "Perfekt när du har mycket material men inte vet var du ska börja, eller repeterar inför kursprov.",
    outputExample: {
      type: "plan",
      title: "Matematik 3c - Integraler",
      days: [
        { day: "Dag 1", focus: "Primitiva funktioner", priority: "Hög Prio" },
        { day: "Dag 2", focus: "Integralkalkyler", priority: "Medium" },
        { day: "Dag 3", focus: "Areaberäkningar", priority: "Låg Prio" }
      ]
    }
  },
  {
    title: "Smarta sammanfattningar",
    icon: FileText,
    color: "text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20",
    desc: "Kompakt, högkvalitativ sammanfattning av dussintals sidor lärobokstext på ett ögonblick.",
    features: [
      "Kärnbegrepp: AI letar upp och förklarar viktiga fackuttryck automatiskt.",
      "Hierarkisk struktur: Punktlistor ordnas efter relevans.",
      "Redo för läsning: Formaterad i ren Markdown."
    ],
    aiTech: "Vår textdestillerare använder Gemini för att strukturera komplex information till lättsmälta block.",
    suggestedUse: "När du behöver repetera inför ett prov utan att behöva läsa om hela boken.",
    outputExample: {
      type: "summary",
      bullets: [
        "**Fotosyntes**: Processen där gröna växter omvandlar solljus, koldioxid och vatten till socker och syre.",
        "**Kloroplast**: Organellen i växtcellen där fotosyntesen äger rum.",
        "**Ljusreaktion**: Den första fasen som kräver direkt solljus för att spjälka vattenmolekyler."
      ]
    }
  },
  {
    title: "Snabbquiz",
    icon: BrainCircuit,
    color: "text-brand-400 bg-brand-500/10 border-brand-500/20",
    desc: "Undersök dina blinda fläckar direkt genom interaktiva och pedagogiska flervalsfrågor skapade från ditt material.",
    features: [
      "Instanta förklaringar: Få detaljerade förklaringar oavsett om du svarar rätt eller fel.",
      "Anpassade frågor: Matchar svårighetsgraden med ditt nuvarande kunskapsläge.",
      "Statistik & Historik: Se hur du utvecklas över tid."
    ],
    aiTech: "Gemini genererar adaptiva flervalsfrågor och analyserar dina felsvar.",
    suggestedUse: "Testa dig själv efter varje avslutat kapitel för att maximera Active Recall.",
    outputExample: {
      type: "quiz",
      question: "Vilken organell sköter cellandningen hos eukaryota celler?",
      options: ["Mitochondrier", "Ribosomer", "Kloroplaster", "Lysosomer"],
      answer: "Mitochondrier - Eftersom det är här som cellens energifabrik finns."
    }
  },
  {
    title: "PDF-analys",
    icon: FileText,
    color: "text-brand-400 bg-brand-500/10 border-brand-500/20",
    desc: "Dra igång ditt lärande med direkttext-extrahering och pedagogisk analys av skol-PDF:er och e-böcker.",
    features: [
      "Lokal textextrahering: Snabbt och säkert direkt i din webbläsare.",
      "Viktade sammanfattningar och nyckelord genereras automatiskt från PDF-sidan.",
      "Automatisk flashcard-generering från PDF:en."
    ],
    aiTech: "Extraherar text via PDF.js och bearbetar datan säkert med server-side Gemini API.",
    suggestedUse: "Ladda upp lärobokskapitel, vetenskapliga uppsatser eller bildspel från föreläsningar.",
    outputExample: {
      type: "pdf",
      summary: "Denna PDF analyserar grundläggande organisk kemi med fokus på kolatomen, isomerer och kolväten.",
      cards: [
        { term: "Isomeri", def: "Molekyler med samma molekylformel men olika strukturformler." },
        { term: "Kovalent bindning", def: "Kemisk bindning som uppstår när atomer delar elektronpar." }
      ]
    }
  },
  {
    title: "AI-studietutor",
    icon: MessageSquare,
    color: "text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20",
    desc: "En personlig tutor som aldrig tröttnar på dina frågor. Få hjälp med formler, kodblock eller svåra stycken.",
    features: [
      "Kontextuell förståelse: Läser det uppladdade materialet för att svara exakt.",
      "Pedagogiska liknelser: Förklarar svåra begrepp med vardagliga metaforer.",
      "Tålmodig dialog: Ställ följdfrågor tills du förstår."
    ],
    aiTech: "Chattgränssnitt kopplat till en pedagog-optimerad Gemini API systeminstruktion.",
    suggestedUse: "När en lärobok förklarar något på ett för krångligt sätt och du behöver en annan, enklare förklaring.",
    outputExample: {
      type: "tutor",
      chat: [
        { sender: "Du", msg: "Kan du förklara vad en algoritm är?" },
        { sender: "Tutor", msg: "Tänk på en algoritm som ett recept på pannkakor. Det är en steg-för-steg-instruktion som talar om exakt vad du ska göra för att gå från ingredienser till färdiga pannkakor." }
      ]
    }
  },
  {
    title: "Ljudsammanfattningar",
    icon: Volume2,
    color: "text-brand-400 bg-brand-500/10 border-brand-500/20",
    desc: "Lyssna på ditt studiematerial som en professionellt anpassad radiopresentation eller podcast.",
    features: [
      "Engagerande berättande: Inte bara uppläst text, utan en levande radiopresentation.",
      "Mångsidigt format: Plugga på gymmet, under promenaden eller på bussen.",
      "Högsta röstkvalitet: Naturligt röstflöde med personlig klang."
    ],
    aiTech: "Omvandlar studietexten till ett optimerat poddmanus med Gemini, som sedan strömmas genom en högkvalitativ syntetisk röstgenerator.",
    suggestedUse: "För auditiva inlärare, eller för att utnyttja restid under pendling till skolan.",
    outputExample: {
      type: "audio",
      playback: "Ljudsammanfattning (05:22) på svenska",
      transcript: "Hej och välkommen till StudyFlow-ljud. Idag ska vi gå igenom kapitel 4 om gravitation, där vi bryter ner Isaac Newtons lagar och hur de påverkar himlakroppar..."
    }
  }
];
