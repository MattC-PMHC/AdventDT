import React from 'react';
import { X, Lock, CheckCircle2 } from 'lucide-react';
import { DayConfig } from '../types';
import { CHARACTERS } from '../constants';

interface ContentModalProps {
  day: DayConfig;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const ContentModal: React.FC<ContentModalProps> = ({ day, isOpen, onClose, children }) => {
  if (!isOpen) return null;

  // Assign a host character based on day index logic (just for variety)
  const hostKeys = Object.keys(CHARACTERS);
  const host = CHARACTERS[hostKeys[day.day % hostKeys.length]];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-8">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-4xl h-[80vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-[scaleIn_0.3s_ease-out]">
        
        {/* Header */}
        <div className="h-20 bg-slate-800/50 flex items-center justify-between px-8 border-b border-slate-700">
          <div className="flex items-center space-x-4">
            <div className={`w-10 h-10 rounded-full ${host.avatarColor} flex items-center justify-center font-bold text-slate-900`}>
              {host.name[0]}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Day {day.day}: {day.title}</h2>
              <p className="text-sm text-slate-400 font-mono">Host: {host.name} // {host.role}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-full transition-colors"
          >
            <X size={32} className="text-slate-400" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-8 overflow-y-auto bg-slate-900 relative">
             {/* Decorative grid bg */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
            </div>
            
            <div className="relative z-10 h-full flex flex-col">
                <div className="flex-1 flex flex-col justify-center">
                    {children}
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="h-16 bg-slate-950 flex items-center justify-between px-8 border-t border-slate-800">
          <div className="flex items-center text-emerald-400 text-sm font-mono">
            <CheckCircle2 size={16} className="mr-2" /> 
            TASK COMPLETE
          </div>
          <div className="text-xs text-slate-500 font-mono">
            PMHC_SECURE_CONNECTION_V2
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes scaleIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default ContentModal;