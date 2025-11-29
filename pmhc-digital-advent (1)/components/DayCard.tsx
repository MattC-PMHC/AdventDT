import React, { useRef } from 'react';
import { Lock, Gift, Database, Binary } from 'lucide-react';
import { DayConfig } from '../types';
import { motion } from 'framer-motion';

interface DayCardProps {
  day: DayConfig;
  status: 'locked' | 'active' | 'opened';
  onClick: () => void;
}

const DayCard: React.FC<DayCardProps> = ({ day, status, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || status === 'locked') return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation (max 15 degrees)
    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  };

  // -- STATE 1: LOCKED (The Vault) --
  if (status === 'locked') {
    return (
      <div className="relative h-full min-h-[160px] rounded-xl overflow-hidden border border-slate-800 bg-carbon group opacity-80 hover:opacity-100 transition-all duration-300">
        <div className="absolute inset-0 bg-black/70 group-hover:bg-black/50 transition-colors" />
        
        {/* Warning Stripe */}
        <div className="absolute top-0 inset-x-0 h-2 bg-[repeating-linear-gradient(45deg,#b45309,#b45309_10px,#000_10px,#000_20px)] opacity-60" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full p-4">
          <div className="w-14 h-14 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center mb-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] group-hover:border-red-500/50 transition-colors">
            <Lock className="text-slate-600 w-6 h-6 group-hover:text-red-500 transition-colors duration-300" />
          </div>
          <span className="font-mono text-5xl font-black text-slate-800 select-none group-hover:text-slate-600 transition-colors duration-300 drop-shadow-md">
            {day.day.toString().padStart(2, '0')}
          </span>
          <div className="mt-3 px-3 py-1 bg-black/80 rounded border border-slate-800 backdrop-blur-sm">
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-600 font-mono group-hover:text-red-500/70 transition-colors">
              SECURITY LOCK
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -- STATE 2: ACTIVE (The Hologram) --
  if (status === 'active') {
    return (
      <div 
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative h-full min-h-[160px] rounded-xl cursor-pointer group transition-all duration-100 ease-out"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Border Glow Container */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-purple-500 p-[2px] shadow-[0_0_20px_rgba(34,211,238,0.3)] animate-pulse">
            <div className="absolute inset-0 bg-slate-900 rounded-[10px]" />
        </div>

        {/* Content Container */}
        <div className="absolute inset-[2px] rounded-[10px] overflow-hidden bg-slate-900">
            {/* Holographic Grid */}
            <div className="absolute inset-0 bg-holo-grid animate-grid-flow opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/60 via-transparent to-transparent" />
            
            {/* Scanline */}
            <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent animate-scanline pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center justify-center h-full p-4" style={{ transform: 'translateZ(20px)' }}>
                {/* Floating Number */}
                <div className="absolute -top-2 -right-2 font-black text-8xl text-white/[0.03] select-none group-hover:text-cyan-500/10 transition-colors">
                    {day.day}
                </div>

                <motion.div 
                    animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center mb-3 backdrop-blur-md shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                >
                    <Gift className="text-cyan-400 w-8 h-8 drop-shadow-[0_0_8px_rgba(34,211,238,1)]" />
                </motion.div>

                <div className="text-center relative">
                    <div className="text-[10px] text-cyan-500 font-mono tracking-widest mb-1 opacity-80">UNLOCKED</div>
                    <h3 className="font-bold text-white tracking-wide text-xl group-hover:text-cyan-300 transition-colors drop-shadow-lg">
                    DECEMBER {day.day}
                    </h3>
                    <p className="text-xs text-cyan-200/70 font-mono mt-1 group-hover:text-white transition-colors">
                    {day.title} &gt;&gt;
                    </p>
                </div>
            </div>
        </div>
      </div>
    );
  }

  // -- STATE 3: OPENED (The Archive) --
  return (
    <div 
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-full min-h-[160px] rounded-xl overflow-hidden border border-slate-700 bg-slate-900/40 cursor-pointer transition-all duration-300 group"
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent" />
      
      {/* Status Indicator */}
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
        <span className="text-[9px] text-emerald-500/70 font-mono tracking-widest">ARCHIVE</span>
      </div>
      
      <div className="relative z-10 flex flex-col items-center justify-center h-full p-4 opacity-60 group-hover:opacity-100 transition-opacity" style={{ transform: 'translateZ(10px)' }}>
        <div className="mb-3 p-3 rounded-full bg-slate-800/50 group-hover:bg-slate-800 transition-colors">
            <Database className="w-6 h-6 text-slate-500 group-hover:text-emerald-400 transition-colors" />
        </div>
        
        <div className="text-center">
          <span className="block font-mono text-3xl font-bold text-slate-500 group-hover:text-white transition-colors">
            DAY {day.day}
          </span>
        </div>
      </div>
      
      {/* Background Decor */}
      <div className="absolute -bottom-4 -right-4 text-slate-800/50 group-hover:text-emerald-900/20 transition-colors transform rotate-12">
        <Binary size={80} />
      </div>
    </div>
  );
};

export default DayCard;