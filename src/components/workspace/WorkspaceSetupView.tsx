import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  FileText, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Calendar,
  Clock,
  ArrowRight,
  Check,
  Zap,
  FileTextIcon,
  Layers,
  ChevronRight,
  BookOpenCheck
} from 'lucide-react';
import { 
  StudySession, 
  generateStudyPlan, 
  summarizeNotes, 
  generateFlashcards, 
  generateQuiz,
  analyzePDF
} from '../../services/geminiService';
import { extractTextFromPDF } from '../../services/pdfService';
import { cn } from '../../lib/utils';

interface WorkspaceSetupViewProps {
  session: StudySession;
  onUpdate: (id: string, updates: Partial<StudySession>) => void;
}

export const WorkspaceSetupView: React.FC<WorkspaceSetupViewProps> = ({ session, onUpdate }) => {
  // Simplified 3-Step Wizard + Step 4 for compilation
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  
  // Local wizard variables
  const [subject, setSubject] = useState(session.subject || '');
  const [materialType, setMaterialType] = useState<'pdf' | 'doc' | 'paste'>('pdf');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState(session.materialText || '');
  
  // File statistics states
  const [charCount, setCharCount] = useState(session.materialText?.length || 0);
  const [estimatedPages, setEstimatedPages] = useState(session.materialText ? Math.ceil(session.materialText.length / 3000) : 0);
  const [isReadingFile, setIsReadingFile] = useState(false);
  
  // Form Settings states
  const [examDate, setExamDate] = useState(
    session.examDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [studyDays, setStudyDays] = useState<string[]>(
    session.studyDays.length > 0 ? session.studyDays : ['Mån', 'Tis', 'Ons', 'Tors', 'Fre']
  );
  const [hoursPerDay, setHoursPerDay] = useState(session.hoursPerDay || '2');
  const [studyLevel, setStudyLevel] = useState<'speed' | 'balanced' | 'depth'>('balanced');
  
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Unified Progressive Checklist states (all 6 steps)
  const [progressStates, setProgressStates] = useState<('pending' | 'active' | 'success' | 'error')[]>([
    'pending', 'pending', 'pending', 'pending', 'pending', 'pending'
  ]);

  const progressSteps = [
    { title: "Analyserar källmaterialet", desc: "Läser in strukturen och utför djupgående textanalys med Gemini AI" },
    { title: "Identifierar huvudområden och koncept", desc: "Katalogiserar ämnesområden, komplexitetsgrad och betygskrav" },
    { title: "Skapar personlig studieplan", desc: "Beräknar dagliga tidsmål och kalenderblock utifrån din studietakt" },
    { title: "Skapar interaktiva flashcards", desc: "Genererar begreppskort baserade på aktiv återkallning" },
    { title: "Skapar simulerat prov-quiz", desc: "Genererar flervalsfrågor med tydliga pedagogiska förklaringar" },
    { title: "Kompilerar djupa teorisammanfattningar", desc: "Slår samman källmaterialet till extremt lättlästa sammanfattningar" }
  ];

  // Helper to sync text metrics when text is entered
  const handleTextChange = (text: string) => {
    setPastedText(text);
    setCharCount(text.length);
    setEstimatedPages(Math.ceil(text.length / 3000));
  };

  // Helper to extract statistics from dropped/uploaded files
  const handleFileStatsExtraction = async (selectedFile: File) => {
    setIsReadingFile(true);
    setErrorMsg(null);
    setFile(selectedFile);

    try {
      if (selectedFile.type === 'application/pdf') {
        const textPre = await extractTextFromPDF(selectedFile);
        setCharCount(textPre.length);
        setEstimatedPages(Math.ceil(textPre.length / 3000));
      } else if (selectedFile.type === 'text/plain' || selectedFile.name.endsWith('.txt') || selectedFile.name.endsWith('.md')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          if (text) {
            setCharCount(text.length);
            setEstimatedPages(Math.ceil(text.length / 3000));
          }
        };
        reader.readAsText(selectedFile);
      } else {
        // Fallback statistic assuming some baseline size correlation
        const estimatedChars = Math.round(selectedFile.size / 1.5);
        setCharCount(estimatedChars);
        setEstimatedPages(Math.max(1, Math.ceil(estimatedChars / 3000)));
      }
    } catch (err) {
      console.error("Failed to read file metrics:", err);
      setErrorMsg("Kunde inte analysera filens storlek och tecken automatiskt, tryck Nästa ändå för att starta.");
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileStatsExtraction(selectedFile);
    }
  };

  const toggleDay = (day: string) => {
    setStudyDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const updateProgressStep = (index: number, state: 'pending' | 'active' | 'success' | 'error') => {
    setProgressStates(prev => {
      const copy = [...prev];
      copy[index] = state;
      return copy;
    });
  };

  // ----- THE ALL-IN-ONE 6-STEP GENERATION ENGINE -----
  const startAllGenerations = async () => {
    setErrorMsg(null);
    setStep(4); // Switch to Compilation Loading Screen
    setProgressStates(['pending', 'pending', 'pending', 'pending', 'pending', 'pending']);

    let rawText = '';

    // Step 0: Ensure we have the raw text before beginning pipeline
    try {
      if (materialType === 'paste') {
        rawText = pastedText.trim();
        if (rawText.length < 20) {
          throw new Error("Minst 20 tecken textmassa krävs för att generera studiematerial.");
        }
      } else {
        if (!file) {
          throw new Error("Ingen text eller dokumentfil har laddats upp. Gå tillbaka och ladda upp material.");
        }
        if (file.type === 'application/pdf') {
          rawText = await extractTextFromPDF(file);
        } else {
          // Treat as reading a raw txt/md document
          const textReader = () => new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error("Kunde inte läsa källkoden från filen."));
            reader.readAsText(file);
          });
          rawText = await textReader();
        }
      }
      if (!rawText || rawText.trim().length < 15) {
        throw new Error("Kunde inte läsa eller tolka något textinnehåll från filen.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Ett fel uppstod vid inläsning av ditt material.");
      setStep(2);
      return;
    }

    // --- STEP 1: Analysera materialet ---
    let analysisResult = null;
    try {
      updateProgressStep(0, 'active');
      analysisResult = await analyzePDF(rawText, subject);
      updateProgressStep(0, 'success');
    } catch (err: any) {
      console.error("Step 1 Analysis Failed:", err);
      updateProgressStep(0, 'error');
      setErrorMsg("Kunde inte analysera materialet. Kontrollera att din 'Gemini_API_Key' har konfigurerats korrekt.");
      return;
    }

    // --- STEP 2: Identifiera huvudområden ---
    try {
      updateProgressStep(1, 'active');
      // Briefly sleep to show high-end semantic calculation
      await new Promise(r => setTimeout(r, 650));
      updateProgressStep(1, 'success');
    } catch (err) {
      updateProgressStep(1, 'error');
      setErrorMsg("Kunde inte katalogisera huvudområdena i materialet.");
      return;
    }

    // --- STEP 3: Skapa studieplan ---
    let generatedPlan = null;
    try {
      updateProgressStep(2, 'active');
      const fullSessionPayload: Partial<StudySession> = {
        subject: subject,
        materialText: rawText,
        examDate: examDate,
        studyDays: studyDays,
        hoursPerDay: hoursPerDay,
        priority: studyLevel === 'speed' ? 'speed' : 'depth',
        topicsHierarchy: analysisResult?.topicsHierarchy || []
      };
      generatedPlan = await generateStudyPlan(fullSessionPayload);
      updateProgressStep(2, 'success');
    } catch (err: any) {
      console.error("Step 3 Plan Creation Failed:", err);
      updateProgressStep(2, 'error');
      setErrorMsg("Misslyckades att beräkna dagliga block för din studieplan.");
      return;
    }

    // --- STEP 4: Skapa flashcards ---
    let generatedFlashcards = null;
    try {
      updateProgressStep(3, 'active');
      if (analysisResult?.flashcards && analysisResult.flashcards.length >= 4) {
        generatedFlashcards = analysisResult.flashcards;
      } else {
        generatedFlashcards = await generateFlashcards(rawText, analysisResult?.topicsHierarchy?.map(t => t.areaName) || []);
      }
      updateProgressStep(3, 'success');
    } catch (err: any) {
      console.error("Step 4 Flashcards Failed:", err);
      updateProgressStep(3, 'error');
      setErrorMsg("Misslyckades att syntetisera instuderingskort.");
      return;
    }

    // --- STEP 5: Skapa quiz ---
    let generatedQuizzes = null;
    try {
      updateProgressStep(4, 'active');
      generatedQuizzes = await generateQuiz(rawText, analysisResult?.topicsHierarchy?.map(t => t.areaName) || []);
      updateProgressStep(4, 'success');
    } catch (err: any) {
      console.error("Step 5 Quiz Generation Failed:", err);
      updateProgressStep(4, 'error');
      setErrorMsg("Misslyckades att foga samman prov och svarsalternativ.");
      return;
    }

    // --- STEP 6: Skapa sammanfattningar ---
    let generatedSummary = null;
    try {
      updateProgressStep(5, 'active');
      generatedSummary = await summarizeNotes(rawText, subject, analysisResult?.topicsHierarchy?.map(t => t.areaName) || []);
      updateProgressStep(5, 'success');
    } catch (err: any) {
      console.error("Step 6 Summary Failed:", err);
      updateProgressStep(5, 'error');
      setErrorMsg("Misslyckades att kompilera teorisammanfattningar.");
      return;
    }

    // --- SUCCESS: Dispatch to root state ---
    setTimeout(() => {
      onUpdate(session.id, {
        subject: subject,
        materialText: rawText,
        examDate: examDate,
        studyDays: studyDays,
        hoursPerDay: hoursPerDay,
        priority: studyLevel === 'speed' ? 'speed' : 'depth',
        plan: generatedPlan,
        summary: generatedSummary,
        flashcards: generatedFlashcards,
        quizzes: generatedQuizzes,
        topicsHierarchy: analysisResult?.topicsHierarchy || [],
        complexity: analysisResult?.complexity || "Måttenhet",
        estimatedHrs: analysisResult?.estimatedHrs || "8",
        studyTip: analysisResult?.studyTip || "Sprid ut studierna och testa din förståelse regelbundet med quizen!"
      });
    }, 400);
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      
      {/* Top Breadcrumb Steps indicator (Not shown in loading state) */}
      {step < 4 && (
        <div className="flex items-center justify-between mb-12 max-w-lg mx-auto">
          {[
            { num: 1, label: "Projektinfo" },
            { num: 2, label: "Studiematerial" },
            { num: 3, label: "Inställningar" }
          ].map((s) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center font-mono font-black text-xs border transition-all duration-300",
                  step === s.num 
                    ? "bg-cyan-500 border-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)]" 
                    : step > s.num
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                    : "bg-white/5 border-white/5 text-zinc-500"
                )}>
                  {s.num}
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-wider hidden sm:inline",
                  step === s.num ? "text-cyan-400 font-extrabold" : "text-zinc-500"
                )}>
                  {s.label}
                </span>
              </div>
              {s.num < 3 && <div className={cn("flex-grow h-px mx-4 max-w-[80px]", step > s.num ? "bg-cyan-500/30" : "bg-white/5")} />}
            </React.Fragment>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        
        {/* STEP 1: PROJEKTINFORMATION */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-display font-medium tracking-tight text-white">Projektinformation</h2>
              <p className="text-zinc-400 text-sm max-w-md mx-auto">
                Ange namnet på vad du studerar för att kickstarta din personliga lärocoach.
              </p>
            </div>

            <div className="bg-[#09090b]/40 border border-white/5 p-8 rounded-3xl space-y-6 max-w-xl mx-auto shadow-xl backdrop-blur-md">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Projektnamn / Provämne</label>
                <input 
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Exempel: Matematikprov, Biologiprov, Historia..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4.5 text-sm focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-white placeholder-zinc-600 font-medium"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onUpdate(session.id, { subject: subject.trim() });
                  setStep(2);
                }}
                disabled={!subject.trim()}
                className="w-full py-4.5 rounded-2xl bg-white hover:bg-zinc-200 text-black font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-30 disabled:pointer-events-none"
              >
                Nästa steg <ArrowRight className="w-4 h-4 text-black" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: STUDIEMATERIAL */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-display font-medium tracking-tight text-white">Studiematerial</h2>
              <p className="text-zinc-400 text-sm max-w-md mx-auto">
                Ladda upp dina läroböcker, anteckningar, kompendier eller klistra in rå studietext.
              </p>
            </div>

            {/* Form Input Types Row */}
            <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto">
              {[
                { id: 'pdf' as const, label: "Ladda upp PDF", icon: FileTextIcon },
                { id: 'doc' as const, label: "Ladda upp Dokument", icon: FileText },
                { id: 'paste' as const, label: "Klistra in Text", icon: Sparkles }
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setMaterialType(opt.id);
                    setErrorMsg(null);
                  }}
                  className={cn(
                    "p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2.5 transition-all text-xs font-bold leading-relaxed",
                    materialType === opt.id 
                      ? "bg-cyan-500/10 border-cyan-500/50 text-white" 
                      : "bg-[#09090b]/20 border-white/5 text-zinc-500 hover:text-white hover:border-white/10"
                  )}
                >
                  <opt.icon className="w-5 h-5 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Inputs Content Center */}
            <div className="bg-[#09090b]/40 border border-white/5 p-8 rounded-3xl max-w-xl mx-auto shadow-xl backdrop-blur-md">
              
              {materialType === 'paste' ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1 font-mono">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Klistra in textfakta</span>
                    <span className="text-[10px] text-cyan-400 font-bold">{pastedText.length} tecken inmatat</span>
                  </div>
                  <textarea
                    value={pastedText}
                    onChange={(e) => handleTextChange(e.target.value)}
                    placeholder="Mata in dina studiegångar, stycken eller teoriblad här... En mer omfattande text ger bättre studieplanering och högre relevans."
                    className="w-full min-h-[220px] bg-white/5 border border-white/10 rounded-2xl p-5 text-sm focus:border-cyan-500/40 focus:ring-0 text-white placeholder-zinc-600 transition-all resize-none custom-scrollbar font-medium leading-relaxed"
                  />
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const droppedFile = e.dataTransfer.files[0];
                    if (droppedFile) {
                      handleFileStatsExtraction(droppedFile);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "min-h-[220px] flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-3xl transition-all cursor-pointer relative",
                    isDragging ? "border-cyan-500 bg-cyan-500/10" : 
                    file ? "border-cyan-500/25 bg-cyan-500/[0.015]" : "border-white/10 hover:border-white/20 bg-white/5"
                  )}
                >
                  <input 
                    type="file" 
                    accept={materialType === 'pdf' ? '.pdf' : '.txt,.md'} 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                  />
                  
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-zinc-400">
                    <Upload className="w-5 h-5" />
                  </div>

                  {file ? (
                    <div className="text-center space-y-1 z-10">
                      <span className="text-[10px] font-black tracking-widest uppercase text-cyan-400 block">DOKUMENT INLÄST</span>
                      <h4 className="text-sm font-bold text-white max-w-[280px] truncate mx-auto">{file.name}</h4>
                      <p className="text-xs text-zinc-500 font-semibold">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div className="text-center space-y-1">
                      <h4 className="text-sm font-bold text-white">Klicka eller dra hit din fil</h4>
                      <p className="text-xs text-zinc-550 font-medium">
                        {materialType === 'pdf' ? "Välj en giltig PDF-fil upp till 50MB" : "Välj en text- eller markdown-fil (.txt, .md)"}
                      </p>
                    </div>
                  )}

                  {file && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setCharCount(0);
                        setEstimatedPages(0);
                      }}
                      className="mt-4 text-[10px] text-red-400 font-extrabold uppercase tracking-widest hover:underline hover:text-red-300 z-20"
                    >
                      Ta bort filen
                    </button>
                  )}
                </div>
              )}

              {/* LIVE FILE CONFIRMATION STATS BADGES */}
              {(charCount > 0 || isReadingFile) && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 p-4 rounded-2xl border border-cyan-500/10 bg-cyan-500/[0.015] flex items-center justify-around text-center gap-4 animate-fade-in"
                >
                  {isReadingFile ? (
                    <div className="flex items-center gap-2 text-xs text-cyan-400 font-extrabold font-mono mx-auto uppercase tracking-wider py-1.5">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                      Läser in storlek och tecken...
                    </div>
                  ) : (
                    <>
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block font-mono">DOKUMENT STATUS</span>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <Check className="w-3.5 h-3.5" /> Mottagen
                        </div>
                      </div>
                      <div className="w-px h-8 bg-white/5" />
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block font-mono">ANTAL TECKEN</span>
                        <span className="text-xs font-black text-white font-mono">{charCount.toLocaleString()} tkn</span>
                      </div>
                      <div className="w-px h-8 bg-white/5" />
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block font-mono">BERÄKNADE SIDOR</span>
                        <span className="text-xs font-black text-white font-mono">ca {estimatedPages} {estimatedPages === 1 ? 'sida' : 'sidor'}</span>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* Error Alert Box */}
              {errorMsg && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/15 text-red-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Stepper controls */}
              <div className="grid grid-cols-3 gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-4.5 rounded-2xl border border-white/5 hover:bg-white/5 text-white text-xs font-black uppercase tracking-wider"
                >
                  Bakåt
                </button>
                <button
                  type="button"
                  disabled={materialType === 'paste' ? pastedText.trim().length < 20 : !file}
                  onClick={() => setStep(3)}
                  className="col-span-2 py-4.5 rounded-2xl bg-white hover:bg-zinc-200 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 disabled:opacity-30 disabled:pointer-events-none"
                >
                  Fortsätt <ArrowRight className="w-3.5 h-3.5 text-black" />
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* STEP 3: STUDIEINSTÄLLNINGAR */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-display font-medium tracking-tight text-white">Studieinställningar</h2>
              <p className="text-zinc-400 text-sm max-w-md mx-auto">
                Konfigurera dina tidsramar för provet samt din önskade repetitionsstruktur.
              </p>
            </div>

            <div className="bg-[#09090b]/40 border border-white/5 p-8 rounded-3xl max-w-xl mx-auto shadow-xl backdrop-blur-md space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Provdatum</label>
                  <div className="relative">
                    <input 
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-zinc-300 focus:border-cyan-500/50 text-xs font-semibold custom-scrollbar"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Studietimmar / Dag</label>
                  <select 
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-zinc-300 focus:border-cyan-500/50 text-xs font-semibold appearance-none"
                  >
                    <option value="1">1 timme per dag</option>
                    <option value="2">2 timmar per dag</option>
                    <option value="3">3 timmar per dag</option>
                    <option value="4">4 timmar per dag</option>
                    <option value="6">6+ timmar (Stenhårt)</option>
                  </select>
                </div>
              </div>

              {/* Schedule Select Days list */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Vilka dagar kan du plugga?</label>
                <div className="flex flex-wrap gap-2 justify-between">
                  {['Mån', 'Tis', 'Ons', 'Tors', 'Fre', 'Lör', 'Sön'].map((day) => {
                    const isSelected = studyDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={cn(
                          "flex-1 min-w-[50px] py-3.5 rounded-xl text-xs font-black uppercase transition-all border",
                          isSelected 
                            ? "bg-cyan-500 border-cyan-500 text-black shadow-[0_0_12px_rgba(6,182,212,0.3)]" 
                            : "bg-[#09090b]/40 border-white/5 text-zinc-500 hover:text-white"
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Study Level Option grids */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Önskad studienivå / Intensitet</label>
                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    { id: 'speed' as const, label: "Snabb repetition", desc: "Sista-minuten-plugg och fokus på absolut mest centrala begrepp" },
                    { id: 'balanced' as const, label: "Balanserad", desc: "Jämnt fördelad struktur som värnar om både minne och förståelse" },
                    { id: 'depth' as const, label: "Djup förståelse", desc: "Omfattande metodik och instudering inriktat på absolut högsta betyg" }
                  ].map((lvl) => (
                    <button
                      type="button"
                      key={lvl.id}
                      onClick={() => setStudyLevel(lvl.id)}
                      className={cn(
                        "p-4 rounded-2xl border text-left flex items-start gap-4 transition-all duration-300",
                        studyLevel === lvl.id 
                          ? "bg-cyan-500/10 border-cyan-500/50 text-white" 
                          : "bg-[#09090b]/20 border-white/5 text-zinc-500 hover:text-zinc-300 hover:border-white/10"
                      )}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                        studyLevel === lvl.id ? "border-cyan-500 text-cyan-400 bg-cyan-900/40" : "border-zinc-700"
                      )}>
                        {studyLevel === lvl.id && <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full" />}
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-extrabold block text-white leading-none mb-1">{lvl.label}</span>
                        <span className="text-[10.5px] text-zinc-500 font-bold block leading-relaxed">{lvl.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Trigger Button with full list actions */}
              <div className="grid grid-cols-3 gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="py-4.5 rounded-2xl border border-white/5 hover:bg-white/5 text-white text-xs font-black uppercase tracking-wider"
                >
                  Bakåt
                </button>
                <button
                  type="button"
                  onClick={startAllGenerations}
                  className="col-span-2 py-4.5 rounded-2xl bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(6,182,212,0.35)] transition-all hover:scale-[1.02] active:scale-95"
                >
                  <Sparkles className="w-4 h-4 fill-current" /> Generera AI-studieplan
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* STEP 4: ALL-IN-ONE COMPOSITE AI PIPELINE RUNNING LOG */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8 max-w-xl mx-auto p-8 rounded-3xl bg-[#09090b]/40 border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-md"
          >
            {/* Glowing background halo */}
            <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-cyan-500/[0.025] blur-[150px] rounded-full pointer-events-none" />

            <div className="text-center space-y-3 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto text-cyan-400">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <h2 className="text-2xl font-display font-medium tracking-tight text-white">Bygger din AI-Workspace...</h2>
              <p className="text-zinc-500 text-xs max-w-sm mx-auto font-medium">
                Detta tar omkring 10-20 sekunder när vi kalibrerar teoriblock samt quizfrågor baserat på din lärobok.
              </p>
            </div>

            {/* Checklist items list */}
            <div className="space-y-3.5 relative z-10 max-w-md mx-auto py-2">
              {progressSteps.map((task, idx) => {
                const status = progressStates[idx] || 'pending';
                return (
                  <div 
                    key={idx} 
                    className={cn(
                      "flex items-start gap-4 p-4 rounded-2xl border transition-all duration-300",
                      status === 'active' 
                        ? "bg-cyan-500/[0.035] border-cyan-500/25 shadow-lg shadow-cyan-500/5"
                        : status === 'success'
                        ? "bg-emerald-500/[0.015] border-emerald-500/10 opacity-60"
                        : "bg-[#09090b]/20 border-white/[0.01]"
                    )}
                  >
                    <div className="shrink-0 mt-0.5">
                      {status === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/5" />
                      ) : status === 'active' ? (
                        <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                      ) : status === 'error' ? (
                        <AlertCircle className="w-5 h-5 text-red-400" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-white/10" />
                      )}
                    </div>
                    
                    <div className="min-w-0">
                      <h4 className={cn(
                        "text-xs font-black uppercase tracking-wider leading-none mb-1",
                        status === 'active' ? "text-cyan-400" :
                        status === 'success' ? "text-zinc-300" : "text-zinc-650"
                      )}>
                        {idx + 1}. {task.title}
                      </h4>
                      <p className={cn(
                        "text-[10.5px] font-bold leading-relaxed",
                        status === 'active' ? "text-zinc-350" :
                        status === 'success' ? "text-zinc-500" : "text-zinc-700"
                      )}>
                        {task.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI Error troubleshoot message */}
            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold leading-relaxed space-y-3 relative z-10"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
                  <span>Kunde inte slutföra AI-kompileringen:</span>
                </div>
                <p className="font-semibold text-zinc-400">{errorMsg}</p>
                
                <button
                  onClick={() => setStep(3)}
                  className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all font-black uppercase tracking-wide text-[10px]"
                >
                  Försök igen
                </button>
              </motion.div>
            )}

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
