import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MessageSquare, Sparkles, User, Database, RefreshCw, Trash2 } from 'lucide-react';
import { askTutor, StudySession } from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { cn } from '../../lib/utils';

interface TutorToolProps {
  session: StudySession;
}

export const TutorTool: React.FC<TutorToolProps> = ({ session }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Use messages for history
      const response = await askTutor(userMessage, session.materialText, messages);
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', content: "Förlåt, jag stötte på ett problem. Kan du försöka ställa frågan igen?" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-320px)] bg-black/20 rounded-3xl overflow-hidden border border-white/5">
      {/* Context Indicator */}
      <div className="px-6 py-3 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Aktiv länk: {session.subject}</span>
        </div>
        <button 
          onClick={() => setMessages([])}
          className="text-zinc-600 hover:text-red-400 transition-colors"
          title="Rensa chatt"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-12">
            <div className="w-16 h-16 rounded-3xl bg-brand-500/10 flex items-center justify-center mb-6">
              <MessageSquare className="w-8 h-8 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 tracking-tight">Hej! Jag är din personliga tutor.</h3>
            <p className="text-sm text-zinc-500 max-w-xs leading-relaxed">Ställ frågor om ditt material för "{session.subject}". Jag kan förklara svåra begrepp, testa dig eller sammanfatta specifika delar.</p>
            
            <div className="grid grid-cols-1 gap-2 mt-8 w-full max-w-sm">
              {[
                "Förklara kärnan i detta material",
                "Vilka är de 3 viktigaste begreppen?",
                "Testa mig på det sista kapitlet"
              ].map((q, i) => (
                <button 
                  key={i}
                  onClick={() => setInput(q)}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-zinc-400 hover:bg-white/10 hover:text-white transition-all text-left"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-xl shrink-0 flex items-center justify-center",
                m.role === 'ai' ? "bg-brand-500 text-white" : "bg-white/10 text-zinc-400"
              )}>
                {m.role === 'ai' ? <Sparkles className="w-4 h-4 fill-white" /> : <User className="w-4 h-4" />}
              </div>
              <div className={cn(
                "p-4 rounded-3xl text-sm leading-relaxed",
                m.role === 'ai' ? "bg-white/5 border border-white/5 text-zinc-300" : "bg-brand-500 text-white font-medium"
              )}>
                {m.role === 'ai' ? (
                  <div className="markdown-body text-xs">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  m.content
                )}
              </div>
            </motion.div>
          ))
        )}
        {loading && (
          <div className="flex gap-4 max-w-[85%]">
            <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center animate-pulse">
              <Sparkles className="w-4 h-4 fill-white" />
            </div>
            <div className="p-4 rounded-3xl bg-white/5 border border-white/5 flex gap-1">
              {[0, 1, 2].map(i => (
                <motion.div 
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  className="w-1.5 h-1.5 rounded-full bg-brand-500"
                />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white/[0.02] border-t border-white/5">
        <div className="relative group">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Ställ en fråga till din AI Tutor..."
            className="w-full bg-[#080808] border border-white/10 rounded-2xl pl-6 pr-14 py-4 text-sm focus:border-brand-500/50 transition-all outline-none"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="absolute right-2 top-2 bottom-2 aspect-square rounded-xl bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600 transition-all disabled:opacity-50 disabled:scale-95"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
