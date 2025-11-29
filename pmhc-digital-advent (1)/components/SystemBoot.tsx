
import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Power } from 'lucide-react';
import { motion } from 'framer-motion';

interface SystemBootProps {
  onComplete: () => void;
}

const SystemBoot: React.FC<SystemBootProps> = ({ onComplete }) => {
    const [stage, setStage] = useState<'bios' | 'hold' | 'access' | 'welcome'>('bios');
    const [bootLog, setBootLog] = useState<string[]>([]);
    const [holdProgress, setHoldProgress] = useState(0);
    const holdInterval = useRef<ReturnType<typeof setInterval> | null>(null);

    // BIOS Sequence
    useEffect(() => {
        if (stage !== 'bios') return;
        const lines = [
            "NORTH_POLE_OS v2025.1 (c) ElfNet",
            "CONNECTION: SECURE [PMHC_NODE]",
            "LOADING HOLIDAY ASSETS...",
            "WARNING: CHEER LEVELS LOW",
            "INITIATING OPERATIVE ONBOARDING...",
            "ESTABLISHING LINK TO HOLIDAY HQ..."
        ];
        
        let delay = 0;
        lines.forEach((line, i) => {
            delay += 400;
            setTimeout(() => {
                setBootLog(prev => [...prev, line]);
                if (i === lines.length - 1) setTimeout(() => setStage('hold'), 800);
            }, delay);
        });
    }, [stage]);

    // Hold Button Logic
    const startHold = () => {
        if (stage !== 'hold') return;
        if (holdInterval.current) clearInterval(holdInterval.current);
        holdInterval.current = setInterval(() => {
            setHoldProgress(prev => {
                if (prev >= 100) {
                    if (holdInterval.current) clearInterval(holdInterval.current);
                    setStage('access');
                    return 100;
                }
                return prev + 2; // Speed of fill
            });
        }, 20);
    };

    const stopHold = () => {
        if (stage !== 'hold') return;
        if (holdInterval.current) clearInterval(holdInterval.current);
        setHoldProgress(0);
    };

    // Access Granted Sequence
    useEffect(() => {
        if (stage === 'access') {
            setTimeout(() => setStage('welcome'), 2000);
        }
    }, [stage]);

    return (
        <div className="fixed inset-0 z-[60] bg-black font-mono overflow-hidden flex flex-col items-center justify-center text-white">
            {/* BIOS STAGE */}
            {stage === 'bios' && (
                <div className="p-8 text-green-500 text-lg w-full max-w-2xl font-mono">
                    {bootLog.map((line, i) => (
                        <div key={i}>{line}</div>
                    ))}
                    <div className="animate-pulse">_</div>
                </div>
            )}

            {/* HOLD STAGE */}
            {stage === 'hold' && (
                <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500 bg-slate-900 w-full">
                    <div className="text-cyan-400 text-2xl text-center font-bold px-4">
                        <AlertTriangle className="inline w-12 h-12 mb-4 text-yellow-400" />
                        <br/>
                        HOLIDAY HQ ACCESS REQUIRED
                    </div>
                    
                    <button 
                        onMouseDown={startHold}
                        onMouseUp={stopHold}
                        onMouseLeave={stopHold}
                        onTouchStart={startHold}
                        onTouchEnd={stopHold}
                        className="relative w-64 h-64 rounded-full border-4 border-cyan-500/30 flex items-center justify-center group overflow-hidden transition-all active:scale-95"
                    >
                         {/* Fill Effect */}
                        <div 
                            className="absolute bottom-0 left-0 right-0 bg-cyan-500 transition-all duration-75 ease-linear opacity-20"
                            style={{ height: `${holdProgress}%` }}
                        />
                        <div className="z-10 text-center pointer-events-none">
                            <Power size={48} className={`mb-2 mx-auto ${holdProgress > 0 ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
                            <span className="text-sm tracking-widest uppercase font-bold text-white block mt-2">Hold to Connect</span>
                        </div>
                    </button>
                    <p className="text-slate-500 text-sm">Press and Hold to initialize secure uplink</p>
                </div>
            )}

            {/* ACCESS STAGE */}
            {stage === 'access' && (
                <div className="flex-1 flex items-center justify-center bg-cyan-500 text-black w-full">
                     <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 1 }}
                        className="text-4xl md:text-6xl font-black uppercase tracking-widest text-center"
                     >
                        Access<br/>Granted
                     </motion.div>
                </div>
            )}

            {/* WELCOME STAGE */}
            {stage === 'welcome' && (
                <div className="flex-1 w-full bg-slate-900 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-900 to-slate-900" />
                    
                    <motion.div 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="z-10 mb-8"
                    >
                        <div className="w-24 h-24 bg-cyan-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.5)]">
                            <span className="text-4xl font-black text-slate-900">HQ</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
                            HOLIDAY <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">HQ</span>
                        </h1>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="z-10 max-w-2xl bg-slate-800/50 backdrop-blur border border-slate-700 p-6 rounded-xl mb-8"
                    >
                        <p className="text-lg md:text-xl text-cyan-100 leading-relaxed font-mono">
                            "Welcome, Recruit. The North Pole digital grid is live. Your mission: Fix festive glitches, optimize workflows, and save Christmas."
                        </p>
                    </motion.div>

                    <motion.button
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 1.5, type: 'spring' }}
                        onClick={onComplete}
                        className="z-20 px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg text-xl shadow-[0_0_20px_rgba(34,211,238,0.5)] animate-pulse"
                    >
                        START FIRST SHIFT
                    </motion.button>
                </div>
            )}
        </div>
    );
};

export default SystemBoot;
