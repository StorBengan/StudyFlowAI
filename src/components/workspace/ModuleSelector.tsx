import React from 'react';
import { cn } from '../../lib/utils';
import { 
  Calendar, 
  FileText, 
  BrainCircuit, 
  MessageSquare,
  Layout,
  Volume2,
  Sparkles
} from 'lucide-react';

interface ModuleSelectorProps {
  activeModule: string;
  onModuleChange: (module: any) => void;
}

export const ModuleSelector: React.FC<ModuleSelectorProps> = ({ activeModule, onModuleChange }) => {
  const modules = [
    { id: 'overview', label: 'Översikt', icon: Sparkles },
    { id: 'plan', label: 'Studieplan', icon: Calendar },
    { id: 'summary', label: 'Sammanfattningar', icon: FileText },
    { id: 'podcast', label: 'Ljudöversikt', icon: Volume2 },
    { id: 'quiz', label: 'Snabbquiz', icon: BrainCircuit },
    { id: 'flashcards', label: 'Flashcards', icon: Layout },
    { id: 'tutor', label: 'AI Tutor', icon: MessageSquare },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-2xl">
      {modules.map((m) => (
        <button
          key={m.id}
          onClick={() => onModuleChange(m.id)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
            activeModule === m.id 
              ? "bg-white text-black shadow-lg" 
              : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
          )}
        >
          <m.icon className="w-3.5 h-3.5" />
          {m.label}
        </button>
      ))}
    </div>
  );
};
