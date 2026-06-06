import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Landing } from './components/Landing';
import { Dashboard } from './components/Dashboard';
import { StudySession } from './services/geminiService';

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem('studyflow_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const saved = localStorage.getItem('studyflow_active_id');
    return saved || null;
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    localStorage.setItem('studyflow_sessions', JSON.stringify(sessions));
    if (activeSessionId) {
      localStorage.setItem('studyflow_active_id', activeSessionId);
    } else {
      localStorage.removeItem('studyflow_active_id');
    }
  }, [sessions, activeSessionId]);

  const startWorkspace = () => {
    setView('dashboard');
    if (sessions.length === 0) {
      const defaultSession: StudySession = {
        id: 'initial-session',
        subject: 'Mitt AI-Studiepass',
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
      setSessions([defaultSession]);
      setActiveSessionId('initial-session');
    } else if (!activeSessionId) {
      setActiveSessionId(sessions[0].id);
    }
  };

  const addSession = (session: StudySession) => {
    setSessions(prev => [...prev, session]);
    setActiveSessionId(session.id);
  };

  const updateSession = (id: string, updates: Partial<StudySession>) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSession = (id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 font-sans selection:bg-brand-500/30">
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Landing onTryDemo={startWorkspace} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, type: 'spring', damping: 25 }}
            className="min-h-screen flex flex-col"
          >
            <Dashboard 
              onBack={() => setView('landing')} 
              sessions={sessions}
              activeSessionId={activeSessionId}
              setActiveSessionId={setActiveSessionId}
              onAddSession={addSession}
              onUpdateSession={updateSession}
              onDeleteSession={deleteSession}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
