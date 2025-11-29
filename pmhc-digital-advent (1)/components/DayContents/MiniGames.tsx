
import React, { useState, useEffect, useRef } from 'react';
import { Bug, Trophy, Wind, RefreshCw, AlertTriangle, MapPin, Send, ShieldAlert, Mail, MonitorPlay, Power, Loader2, Sparkles, Disc, Timer, Fingerprint, Scan, QrCode, Camera, Zap, Cpu, Hash, Sliders, Sun, Snowflake, Lock, ShieldCheck, Check, CheckCircle2, XCircle, Wifi, WifiOff, FileCode, Database, Terminal, Globe, Server, Smartphone, PlusCircle, Skull, MessageSquare, Bot, User, Trash2, Recycle, Leaf, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Flag, Droplets, Beaker, PlayCircle, CarFront, Truck, Siren, Eye, Map as MapIcon, Crosshair, Radar, FileText, Archive, History, FolderCheck, X as XIcon, Ticket, HardDrive, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LeaderboardEntry } from '../../types';
import { GoogleGenAI } from "@google/genai";

// --- Shared: Leaderboard Component ---

const getPlayerId = () => {
    let id = localStorage.getItem('pmhc_player_id');
    if (!id) {
        id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
        localStorage.setItem('pmhc_player_id', id);
    }
    return id;
};

const Leaderboard = ({ 
    day,
    gameKey, 
    score, 
    onRestart, 
    scoreSuffix = '', 
    sortOrder = 'desc' 
}: { 
    day: number,
    gameKey: string, 
    score: number, 
    onRestart: () => void, 
    scoreSuffix?: string,
    sortOrder?: 'asc' | 'desc'
}) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [highScores, setHighScores] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');
    
    const STORAGE_KEY = `pmhc_advent_leaderboard_${gameKey}`;
    const API_BASE_URL = 'https://YOUR_BACKEND_URL/api'; 

    useEffect(() => {
        const fetchScores = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE_URL}/leaderboard?day=${day}`, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    signal: AbortSignal.timeout(1500)
                });
                
                if (res.ok) {
                    const data = await res.json();
                    const mapped: LeaderboardEntry[] = data.entries.map((e: any) => ({
                        initials: e.name,
                        score: e.score,
                        date: '',
                        rank: e.rank
                    }));
                    setHighScores(mapped);
                } else {
                    throw new Error("API not reachable");
                }
            } catch (e) {
                const saved = localStorage.getItem(STORAGE_KEY);
                if (saved) {
                    let parsed: LeaderboardEntry[] = JSON.parse(saved);
                    parsed = parsed.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
                    setHighScores(parsed);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchScores();
    }, [day, STORAGE_KEY]);

    const handleSubmit = async () => {
        if (!firstName || !lastName) return;
        setLoading(true);

        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        const playerId = getPlayerId();
        
        const newEntry: LeaderboardEntry = {
            initials: fullName,
            score,
            date: new Date().toLocaleDateString()
        };

        try {
             const res = await fetch(`${API_BASE_URL}/score`, {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({
                     day,
                     playerId,
                     name: fullName,
                     score,
                     timeMs: score * 1000 
                 }),
                 signal: AbortSignal.timeout(2000)
             });

             if (res.ok) {
                 const res2 = await fetch(`${API_BASE_URL}/leaderboard?day=${day}`);
                 const data2 = await res2.json();
                 const mapped: LeaderboardEntry[] = data2.entries.map((e: any) => ({
                    initials: e.name,
                    score: e.score,
                    rank: e.rank,
                    date: ''
                }));
                 setHighScores(mapped);
                 setMsg("Score submitted to server!");
             } else {
                 throw new Error("API Error");
             }

        } catch (e) {
            const saved = localStorage.getItem(STORAGE_KEY);
            let currentScores: LeaderboardEntry[] = saved ? JSON.parse(saved) : [];
            currentScores.push(newEntry);
            currentScores.sort((a, b) => sortOrder === 'asc' ? a.score - b.score : b.score - a.score);
            currentScores = currentScores.slice(0, 10);
            currentScores = currentScores.map((s, i) => ({ ...s, rank: i + 1 }));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentScores));
            setHighScores(currentScores);
            setMsg("Score saved (Offline Mode)");
        } finally {
            setLoading(false);
            setSubmitted(true);
        }
    };

    return (
        <div className="absolute inset-0 z-20 bg-slate-900/95 flex flex-col items-center justify-center p-8 backdrop-blur-md">
            <Trophy className="w-16 h-16 text-yellow-400 mb-4 animate-bounce" />
            <h2 className="text-3xl font-bold text-white mb-2">
                {submitted ? "LEADERBOARD" : "NEW RECORD?"}
            </h2>
            
            {!submitted ? (
                <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300 w-full max-w-md">
                    <p className="text-cyan-400 font-mono text-xl">
                        {sortOrder === 'asc' ? 'TIME' : 'SCORE'}: {score.toFixed(2)}{scoreSuffix}
                    </p>
                    <div className="flex gap-2 w-full">
                        <input 
                            type="text" 
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="First Name"
                            className="bg-slate-800 border-2 border-cyan-500 rounded px-4 py-2 text-lg font-mono w-full focus:outline-none focus:ring-4 focus:ring-cyan-500/30 text-white"
                        />
                        <input 
                            type="text" 
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Last Name"
                            className="bg-slate-800 border-2 border-cyan-500 rounded px-4 py-2 text-lg font-mono w-full focus:outline-none focus:ring-4 focus:ring-cyan-500/30 text-white"
                        />
                    </div>
                    <button 
                        onClick={handleSubmit}
                        disabled={!firstName || !lastName || loading}
                        className="w-full px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-bold transition-colors flex items-center justify-center gap-2 text-white"
                    >
                        {loading && <Loader2 className="animate-spin" size={16} />}
                        SUBMIT SCORE
                    </button>
                    <p className="text-xs text-slate-500 max-w-xs text-center">
                        Playing as Anonymous ID: {getPlayerId().slice(0,8)}...
                    </p>
                </div>
            ) : (
                <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-500">
                    {msg && <p className="text-center text-emerald-400 text-sm mb-2">{msg}</p>}
                    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden mb-6 max-h-[50vh] overflow-y-auto">
                        <div className="grid grid-cols-3 bg-slate-700/50 p-3 font-mono text-xs text-slate-400 sticky top-0">
                            <span>RANK</span>
                            <span>AGENT</span>
                            <span className="text-right">{sortOrder === 'asc' ? 'TIME' : 'SCORE'}</span>
                        </div>
                        {highScores.length === 0 ? (
                             <div className="p-8 text-center text-slate-500">No scores yet.</div>
                        ) : (
                            highScores.map((entry, i) => (
                                <div key={i} className={`grid grid-cols-3 p-4 border-b border-slate-700/50 font-mono ${entry.initials === `${firstName} ${lastName}` && entry.score === score ? 'bg-cyan-900/20 text-cyan-400' : 'text-slate-300'}`}>
                                    <span className="font-bold">#{entry.rank || i + 1}</span>
                                    <span className="truncate pr-2">{entry.initials}</span>
                                    <span className="text-right">{entry.score.toFixed(2)}{scoreSuffix}</span>
                                </div>
                            ))
                        )}
                    </div>
                    <button 
                        onClick={onRestart}
                        className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center gap-2 transition-colors text-white"
                    >
                        <RefreshCw size={18} /> PLAY AGAIN
                    </button>
                </div>
            )}
        </div>
    );
};

// --- Day 1: Holiday HQ Induction & Slime Challenge ---
export const Day1_HolidayHQ = ({ onIdentityUpdate }: { onIdentityUpdate: (identity: any) => void }) => {
    const [step, setStep] = useState<'intro' | 'name' | 'role' | 'slime' | 'video' | 'complete'>('intro');
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    
    // Slime State
    const [progress, setProgress] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Track completion
    const saveCompletion = () => {
        const entry = {
            name: name,
            role: role,
            completedAt: new Date().toISOString(),
            slimeFilled: true
        };
        const existing = localStorage.getItem('pmhc_day1_completions');
        let list = existing ? JSON.parse(existing) : [];
        list.push(entry);
        localStorage.setItem('pmhc_day1_completions', JSON.stringify(list));
        
        // Update App Identity
        const identity = { name: name, role: role, trait: 'Rookie' };
        localStorage.setItem('pmhc_agent_identity', JSON.stringify(identity));
        onIdentityUpdate(identity);
    };

    const startFill = () => {
        if (progress >= 100) return;
        intervalRef.current = setInterval(() => {
            setProgress(p => {
                if (p >= 100) {
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    return 100;
                }
                return p + 1.5;
            });
        }, 30);
    };

    const stopFill = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
    };

    useEffect(() => {
        if (progress >= 100 && step === 'slime') {
            saveCompletion();
            setTimeout(() => setStep('video'), 1000);
        }
    }, [progress, step]);

    // Renders
    if (step === 'intro') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="w-20 h-20 bg-cyan-500 rounded-full flex items-center justify-center animate-bounce">
                    <Bot size={40} className="text-slate-900" />
                </div>
                <h2 className="text-3xl font-black text-white">WELCOME, OPERATIVE.</h2>
                <p className="text-slate-300 max-w-lg text-lg">
                    This is Holiday HQ. For the next 24 days, you will face glitches, games, and challenges.
                    <br/><br/>
                    Complete the daily tasks to save the festive network.
                </p>
                <button onClick={() => setStep('name')} className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-8 py-3 rounded-lg text-xl transition-all">
                    I'M READY
                </button>
            </div>
        );
    }

    if (step === 'name') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-6">
                <h2 className="text-2xl font-bold text-cyan-400">IDENTITY REGISTRATION</h2>
                <p className="text-slate-400">Enter your First and Last Name for the system records.</p>
                <input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Smith"
                    className="bg-slate-800 border-2 border-slate-600 rounded-lg px-6 py-4 text-xl text-center text-white w-full max-w-md focus:border-cyan-500 outline-none"
                />
                <button 
                    onClick={() => name.length > 2 && setStep('role')}
                    disabled={name.length < 3}
                    className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold px-8 py-3 rounded-lg transition-all"
                >
                    CONFIRM IDENTITY
                </button>
            </div>
        );
    }

    if (step === 'role') {
        const roles = ['Planner Elf', 'Chaos Reindeer', 'Gift Strategist', 'Tech Wizard'];
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-6">
                <h2 className="text-2xl font-bold text-purple-400">ASSIGN ROLE</h2>
                <p className="text-slate-400">Select your specialized designation.</p>
                <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                    {roles.map(r => (
                        <button 
                            key={r}
                            onClick={() => { setRole(r); setStep('slime'); }}
                            className="bg-slate-800 hover:bg-slate-700 border border-slate-600 hover:border-purple-500 p-4 rounded-lg font-bold text-white transition-all"
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    if (step === 'slime') {
        return (
            <div className="h-full flex flex-col items-center justify-center p-6 text-white text-center animate-in zoom-in duration-500">
                <h2 className="text-3xl font-black text-lime-400 mb-4">FINAL CALIBRATION</h2>
                <p className="text-slate-400 mb-8 max-w-md">The system runs on "Holiday Spirit". Fill the tank to initialize Day 1.</p>
                
                {/* Improved Slime Container */}
                <div className="relative w-48 h-64 border-4 border-slate-600 rounded-b-3xl overflow-hidden bg-slate-900/50 mb-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-sm z-0">
                    {/* Glass Shine */}
                    <div className="absolute top-0 right-2 w-2 h-full bg-white/5 z-20 rounded-full" />
                    
                    {/* Liquid */}
                    <div 
                        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-emerald-600 to-lime-500 transition-all duration-75 ease-linear opacity-90 z-10"
                        style={{ height: `${progress}%` }}
                    >
                        {/* Wavy Surface */}
                        <div className="absolute -top-3 left-0 w-[200%] h-4 bg-lime-400/80 rounded-[100%] animate-wave" style={{ animation: 'wave 2s linear infinite alternate' }}></div>
                        
                        {/* Bubbles */}
                        {progress > 5 && (
                            <>
                                <div className="absolute bottom-0 left-4 w-3 h-3 bg-white/40 rounded-full animate-bubble" style={{ animationDuration: '2s' }} />
                                <div className="absolute bottom-0 right-8 w-2 h-2 bg-white/40 rounded-full animate-bubble" style={{ animationDuration: '1.5s', animationDelay: '0.5s' }} />
                                <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-white/30 rounded-full animate-bubble" style={{ animationDuration: '3s', animationDelay: '1s' }} />
                            </>
                        )}
                    </div>
                </div>

                <button 
                    onMouseDown={startFill}
                    onMouseUp={stopFill}
                    onMouseLeave={stopFill}
                    onTouchStart={startFill}
                    onTouchEnd={stopFill}
                    className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-xl font-bold text-xl shadow-[0_6px_0_rgb(153,27,27)] active:translate-y-1 active:shadow-none transition-all select-none border-2 border-red-800"
                >
                    HOLD TO FILL
                </button>
                
                <style>{`
                    @keyframes wave {
                        0% { transform: translateX(0) scaleY(1); }
                        100% { transform: translateX(-50%) scaleY(0.8); }
                    }
                    @keyframes bubble {
                        0% { transform: translateY(0); opacity: 0; }
                        50% { opacity: 1; }
                        100% { transform: translateY(-250px); opacity: 0; }
                    }
                `}</style>
            </div>
        );
    }

    if (step === 'video') {
        return (
            <div className="w-full h-full flex flex-col items-center animate-in zoom-in duration-500 p-4">
                <div className="text-center mb-4">
                     <h2 className="text-2xl font-bold text-lime-400">SYSTEM INITIALIZED!</h2>
                     <p className="text-slate-400 text-sm">Welcome to the team, {name}.</p>
                </div>
                <div className="w-full max-w-4xl flex-1 bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-700 relative group">
                    <iframe 
                        src="https://drive.google.com/file/d/1WbA1PcgEYUm1RvbpkEV6syEi7x7XEMIJ/preview" 
                        width="100%" 
                        height="100%" 
                        allow="autoplay; fullscreen; encrypted-media"
                        className="absolute inset-0 border-0 z-10"
                    />
                    {/* Interaction Hint Overlay (fades out on hover/click interaction with iframe usually handles itself, but this guides focus) */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 group-hover:opacity-0 transition-opacity duration-500">
                        <div className="bg-black/50 px-6 py-3 rounded-full text-white font-bold backdrop-blur">
                            Video loaded. If it doesn't play, click to start.
                        </div>
                    </div>
                </div>
                <div className="mt-4 text-slate-500 text-xs font-mono">
                    DAY_1_COMPLETE // {role.toUpperCase()}
                </div>
            </div>
        );
    }

    return null;
};

export const Day3_EmojiBlizzard = () => {
    const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [gameState, setGameState] = useState<'chat' | 'complete'>('chat');
    const [finalScore, setFinalScore] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => { handleSend("START_GAME", true); }, []);
    useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

    const handleSend = async (text: string, hidden: boolean = false) => {
        if (!text.trim() && !hidden) return;
        if (!hidden) { setMessages(prev => [...prev, { role: 'user', text }]); setInput(""); }
        setLoading(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
                You are the host for Day 3 "Emoji Blizzard". 
                Ask player to label 10 emoji signals as F (Festive) or G (Glitch).
                Show 10 signals one by one.
                Output FINAL_SCORE: X at end.
                History: ${messages.map(m => m.text).join('\n')} User: ${text}
            `;
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: { parts: [{ text: prompt }] } });
            const responseText = response.text || "Error.";
            const match = responseText.match(/FINAL_SCORE:\s*(\d+)/);
            
            if (match) {
                setMessages(prev => [...prev, { role: 'model', text: responseText.replace(match[0], "").trim() }]);
                setFinalScore(parseInt(match[1]));
                setTimeout(() => setGameState('complete'), 3000);
            } else {
                setMessages(prev => [...prev, { role: 'model', text: responseText }]);
            }
        } catch (e) {
            setMessages(prev => [...prev, { role: 'model', text: "Connection error." }]);
        }
        setLoading(false);
    };

    if (gameState === 'complete') return <Leaderboard day={3} gameKey="day3_emoji" score={finalScore} scoreSuffix=" pts" onRestart={() => window.location.reload()} />;

    return (
        <div className="flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden border border-slate-700 relative">
             <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center gap-3"><Radar className="text-cyan-400" size={20} /><h3 className="font-bold text-white text-sm">FESTIVE_RADAR</h3></div>
             <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-200'}`}>{m.text}</div>
                    </div>
                ))}
             </div>
             <div className="p-4 bg-slate-800 border-t border-slate-700 flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend(input)} className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white" autoFocus placeholder="F or G..." />
                <button onClick={() => handleSend(input)} className="bg-cyan-600 text-white px-6 py-3 rounded-lg"><Send size={18} /></button>
            </div>
        </div>
    );
};

export const BugSquash = () => {
    const [gameState, setGameState] = useState<'idle' | 'playing' | 'won'>('idle');
    const [bugs, setBugs] = useState<any[]>([]);
    const [elapsedTime, setElapsedTime] = useState(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const moveRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startGame = () => {
        setBugs(Array.from({ length: 12 }).map((_, i) => ({ id: i, x: Math.random() * 250, y: Math.random() * 350, type: Math.random() > 0.7 ? 'critical' : 'minor' })));
        setElapsedTime(0);
        setGameState('playing');
    };

    useEffect(() => {
        if (gameState === 'playing') {
            timerRef.current = setInterval(() => setElapsedTime(prev => prev + 0.01), 10);
            moveRef.current = setInterval(() => {
                setBugs(prev => prev.map(b => ({ ...b, x: Math.max(0, Math.min(250, b.x + (Math.random() - 0.5) * 80)), y: Math.max(0, Math.min(350, b.y + (Math.random() - 0.5) * 80)) })));
            }, 800);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
            if (moveRef.current) clearInterval(moveRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); if (moveRef.current) clearInterval(moveRef.current); };
    }, [gameState]);

    useEffect(() => { if (gameState === 'playing' && bugs.length === 0) setGameState('won'); }, [bugs, gameState]);

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-900 border-4 border-slate-700 rounded-xl overflow-hidden shadow-2xl">
             {gameState === 'idle' && (
                 <div className="absolute inset-0 bg-slate-900 z-20 flex flex-col items-center justify-center text-center p-8">
                     <AlertTriangle className="w-16 h-16 text-red-500 mb-4 animate-pulse" /><h2 className="text-2xl font-bold text-white mb-2">CRITICAL ALERT</h2>
                     <button onClick={startGame} className="bg-red-600 hover:bg-red-500 text-white px-8 py-3 rounded-lg font-bold">START DEBUGGING</button>
                 </div>
             )}
            <div className="absolute top-0 w-full bg-slate-800 p-4 flex justify-between items-center z-10"><div className="font-mono text-cyan-400">BUGS: {bugs.length}</div><div className="font-mono text-2xl font-bold text-white">{elapsedTime.toFixed(2)}s</div></div>
            <div className="relative w-[300px] h-[400px] mt-12">
                <AnimatePresence>{bugs.map(bug => (
                    <motion.button key={bug.id} animate={{ x: bug.x, y: bug.y }} exit={{ scale: 0 }} onPointerDown={() => setBugs(p => p.filter(b => b.id !== bug.id))} className={`absolute p-2 rounded-full ${bug.type === 'critical' ? 'text-red-500' : 'text-lime-400'}`}><Bug size={bug.type === 'critical' ? 32 : 24} /></motion.button>
                ))}</AnimatePresence>
            </div>
            {gameState === 'won' && <Leaderboard day={2} gameKey="day2" score={elapsedTime} scoreSuffix="s" sortOrder="asc" onRestart={startGame} />}
        </div>
    );
};

export const GoldenFloppy = () => {
    // Restored Riddle/Text Version (no broken images)
    const riddles = [
        { q: "I am stiff but I am also floppy. I hold 1.44MB. What am I?", a: ["Hard Drive", "Floppy Disk", "CD-ROM"], correct: 1 },
        { q: "You used me to connect to the internet. I scream when I dial. What am I?", a: ["56k Modem", "Router", "Ethernet"], correct: 0 },
        { q: "I was an assistant. I was a paperclip. Everyone hated me. Who am I?", a: ["Siri", "Clippy", "Bonzi"], correct: 1 }
    ];
    const [current, setCurrent] = useState(0);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);

    const answer = (idx: number) => {
        if (idx === riddles[current].correct) setScore(s => s + 1);
        if (current < riddles.length - 1) setCurrent(c => c + 1);
        else setFinished(true);
    };

    if (finished) return <Leaderboard day={4} gameKey="day4" score={score} scoreSuffix={`/${riddles.length}`} onRestart={() => window.location.reload()} />;

    return (
        <div className="text-center p-8 text-white max-w-lg mx-auto">
            <h2 className="text-2xl font-bold mb-4 text-cyan-400">Tech Riddle #{current + 1}</h2>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-6 min-h-[100px] flex items-center justify-center">
                <p className="text-xl font-mono">{riddles[current].q}</p>
            </div>
            <div className="grid gap-4">
                {riddles[current].a.map((opt, i) => (
                    <button key={i} onClick={() => answer(i)} className="bg-slate-700 hover:bg-emerald-600 p-4 rounded-xl font-bold transition-all">{opt}</button>
                ))}
            </div>
        </div>
    );
};

export const ProcessQuiz = () => {
    const [finished, setFinished] = useState(false);
    return finished ? <Leaderboard day={5} gameKey="day5" score={100} scoreSuffix="%" onRestart={() => setFinished(false)} /> : (
        <div className="text-center text-white p-8">
            <h2 className="text-2xl font-bold mb-4">Belinda's Challenge</h2>
            <p className="mb-8">How do you request a new mouse?</p>
            <div className="grid gap-4">
                <button onClick={() => alert("Incorrect! Do not disturb Dave.")} className="bg-slate-700 p-4 rounded">Ask Dave directly</button>
                <button onClick={() => setFinished(true)} className="bg-emerald-600 p-4 rounded font-bold">Submit Ticket via Self-Service</button>
                <button onClick={() => alert("Incorrect! No forms.")} className="bg-slate-700 p-4 rounded">Fill out Form 22B</button>
            </div>
        </div>
    );
};

export const PhishMas = () => {
    const [status, setStatus] = useState<'view' | 'fail' | 'success'>('view');
    return (
        <div className="text-white p-6 max-w-md mx-auto bg-white text-slate-900 rounded-lg">
            {status === 'view' && (
                <>
                    <h2 className="font-bold text-red-600 mb-2">URGENT: PAYROLL UPDATE</h2>
                    <p className="mb-4 text-sm">Dear Employee, please click below to confirm your bank details for the Christmas Bonus.</p>
                    <button onClick={() => setStatus('fail')} className="block w-full text-blue-600 underline text-left mb-6">http://secure-payroll-update.xyz</button>
                    <div className="flex gap-2">
                        <button onClick={() => setStatus('fail')} className="flex-1 bg-slate-200 p-2 rounded">Reply</button>
                        <button onClick={() => setStatus('success')} className="flex-1 bg-red-600 text-white p-2 rounded">Report Phishing</button>
                    </div>
                </>
            )}
            {status === 'fail' && <div className="text-center p-8"><Skull size={48} className="mx-auto text-red-600 mb-4"/><h2 className="font-bold">YOU HAVE BEEN HACKED</h2><p>Ash has been notified.</p><button onClick={() => setStatus('view')} className="mt-4 text-blue-500">Try Again</button></div>}
            {status === 'success' && <Leaderboard day={6} gameKey="day6" score={100} scoreSuffix=" pts" onRestart={() => setStatus('view')} />}
        </div>
    );
};

export const SnowballDodge = () => {
    const [pos, setPos] = useState(1); // 0, 1, 2
    const [score, setScore] = useState(0);
    const [snowballs, setSnowballs] = useState<{lane: number, y: number}[]>([]);
    const [gameOver, setGameOver] = useState(false);
    const gameLoop = useRef<any>(null);

    useEffect(() => {
        if (gameOver) return;
        gameLoop.current = setInterval(() => {
            if (Math.random() > 0.9) setSnowballs(p => [...p, { lane: Math.floor(Math.random()*3), y: 0 }]);
            setSnowballs(p => {
                const next = p.map(s => ({ ...s, y: s.y + 5 }));
                next.forEach(s => {
                    if (s.y > 80 && s.y < 90 && s.lane === pos) setGameOver(true);
                });
                return next.filter(s => s.y < 100);
            });
            setScore(s => s + 1);
        }, 50);
        return () => clearInterval(gameLoop.current);
    }, [pos, gameOver]);

    return gameOver ? <Leaderboard day={7} gameKey="day7" score={score} scoreSuffix=" dodges" onRestart={() => { setGameOver(false); setScore(0); setSnowballs([]); }} /> : (
        <div className="relative w-full h-[300px] bg-slate-800 rounded-lg overflow-hidden border border-slate-600" onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            if (x < rect.width / 3) setPos(0);
            else if (x > (rect.width / 3) * 2) setPos(2);
            else setPos(1);
        }}>
            <div className="absolute top-4 right-4 text-white font-mono">{score}</div>
            <div className="absolute bottom-0 w-1/3 h-12 bg-emerald-500 transition-all duration-100" style={{ left: `${pos * 33.33}%` }} />
            {snowballs.map((s, i) => (
                <div key={i} className="absolute w-8 h-8 bg-white rounded-full" style={{ left: `${s.lane * 33.33 + 10}%`, top: `${s.y}%` }} />
            ))}
        </div>
    );
};

export const TicketGuesser = () => {
    // Restored the "List of Guesses" view instead of just a rank
    const [guess, setGuess] = useState('');
    const [name, setName] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [guesses, setGuesses] = useState<{name: string, guess: string}[]>([]);

    const handleSubmit = () => {
        const newGuess = { name: name || 'Anon', guess };
        setGuesses([newGuess, ...guesses]);
        setSubmitted(true);
        // Simulate community
        setTimeout(() => setGuesses(p => [{ name: 'Sarah', guess: '12,500' }, ...p]), 1000);
        setTimeout(() => setGuesses(p => [{ name: 'Mike', guess: '13,000' }, ...p]), 2500);
    };

    return (
        <div className="text-center text-white p-8">
            <h2 className="text-2xl font-bold mb-4 text-cyan-400">Ticket Volume Challenge</h2>
            {!submitted ? (
                <>
                    <p className="mb-4">How many Service Desk tickets were logged in 2024?</p>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="bg-slate-800 border p-2 rounded text-white w-full mb-2" placeholder="Your Name" />
                    <input type="number" value={guess} onChange={e => setGuess(e.target.value)} className="bg-slate-800 border p-2 rounded text-white text-center text-2xl mb-4 w-full" placeholder="00000" />
                    <button onClick={handleSubmit} disabled={!guess} className="block w-full bg-cyan-600 p-3 rounded font-bold">Submit Guess</button>
                </>
            ) : (
                <div className="space-y-4 max-h-[300px] overflow-y-auto">
                    <div className="bg-emerald-900/30 border border-emerald-500/50 p-3 rounded">Guess Recorded!</div>
                    <h3 className="font-mono text-slate-400 border-b border-slate-700 pb-2">RECENT GUESSES</h3>
                    {guesses.map((g, i) => (
                        <div key={i} className="flex justify-between items-center bg-slate-800 p-3 rounded animate-in slide-in-from-left-4">
                            <span className="font-bold text-cyan-300">{g.name}</span>
                            <span className="font-mono text-slate-300">{g.guess}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export const SnakeGame = () => {
    const [snake, setSnake] = useState([[5, 5]]);
    const [food, setFood] = useState([10, 10]);
    const [dir, setDir] = useState([0, 1]);
    const [gameOver, setGameOver] = useState(false);
    const [bossMode, setBossMode] = useState(false);
    
    useEffect(() => {
        if (gameOver || bossMode) return;
        const interval = setInterval(() => {
            setSnake(prev => {
                const newHead = [prev[0][0] + dir[0], prev[0][1] + dir[1]];
                if (newHead[0] < 0 || newHead[0] >= 20 || newHead[1] < 0 || newHead[1] >= 20 || prev.some(s => s[0] === newHead[0] && s[1] === newHead[1])) {
                    setGameOver(true); return prev;
                }
                const newSnake = [newHead, ...prev];
                if (newHead[0] === food[0] && newHead[1] === food[1]) {
                    setFood([Math.floor(Math.random() * 20), Math.floor(Math.random() * 20)]);
                } else { newSnake.pop(); }
                return newSnake;
            });
        }, 150);
        return () => clearInterval(interval);
    }, [dir, food, gameOver, bossMode]);

    if (bossMode) {
        return (
            <div className="fixed inset-0 z-[100] bg-white text-black p-8 font-serif" onClick={() => setBossMode(false)}>
                <h1 className="text-2xl font-bold mb-4">Quarterly Productivity Report 2024</h1>
                <div className="space-y-4">
                    <div className="h-4 bg-gray-200 w-3/4"></div>
                    <div className="h-4 bg-gray-200 w-full"></div>
                    <div className="h-4 bg-gray-200 w-1/2"></div>
                    <div className="grid grid-cols-2 gap-4 mt-8">
                        <div className="h-32 bg-blue-100 rounded"></div>
                        <div className="h-32 bg-green-100 rounded"></div>
                    </div>
                </div>
                <p className="mt-8 text-sm text-gray-500">(Click anywhere to resume slacking)</p>
            </div>
        );
    }

    return gameOver ? <Leaderboard day={9} gameKey="day9" score={snake.length} scoreSuffix=" len" onRestart={() => { setGameOver(false); setSnake([[5, 5]]); }} /> : (
        <div className="flex flex-col items-center">
             <div className="flex justify-between w-full mb-2">
                <span className="text-white font-mono">Paul is not looking...</span>
                <button onClick={() => setBossMode(true)} className="bg-red-600 text-white px-2 rounded text-xs">BOSS MODE!</button>
             </div>
            <div className="grid grid-cols-20 grid-rows-20 w-[300px] h-[300px] bg-black border border-green-500 mb-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(20, 1fr)' }}>
                {Array.from({ length: 400 }).map((_, i) => {
                    const x = i % 20, y = Math.floor(i / 20);
                    const isSnake = snake.some(s => s[0] === x && s[1] === y);
                    const isFood = food[0] === x && food[1] === y;
                    return <div key={i} className={`${isSnake ? 'bg-green-500' : isFood ? 'bg-red-500' : ''}`} />;
                })}
            </div>
            <div className="flex gap-4">
                <button onClick={() => setDir([-1, 0])} className="p-2 bg-slate-700 rounded"><ArrowLeft/></button>
                <button onClick={() => setDir([0, -1])} className="p-2 bg-slate-700 rounded"><ArrowUp/></button>
                <button onClick={() => setDir([0, 1])} className="p-2 bg-slate-700 rounded"><ArrowDown/></button>
                <button onClick={() => setDir([1, 0])} className="p-2 bg-slate-700 rounded"><ArrowRight/></button>
            </div>
        </div>
    );
};

export const ServerPong = () => {
    // Simplified Pong
    const [ball, setBall] = useState({ x: 50, y: 50, dx: 2, dy: 2 });
    const [paddle, setPaddle] = useState(50);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (gameOver) return;
        const interval = setInterval(() => {
            setBall(b => {
                let { x, y, dx, dy } = b;
                x += dx; y += dy;
                if (x <= 0 || x >= 100) dx = -dx;
                if (y <= 0) dy = -dy;
                if (y >= 95) {
                    if (x >= paddle - 15 && x <= paddle + 15) { dy = -dy; setScore(s => s + 1); } 
                    else { setGameOver(true); }
                }
                return { x, y, dx, dy };
            });
        }, 50);
        return () => clearInterval(interval);
    }, [paddle, gameOver]);

    return gameOver ? <Leaderboard day={10} gameKey="day10" score={score} scoreSuffix=" hits" onRestart={() => { setGameOver(false); setScore(0); setBall({x:50,y:50,dx:2,dy:2}); }} /> : (
        <div className="w-full h-[300px] bg-black relative border-2 border-white" onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setPaddle(((e.clientX - rect.left) / rect.width) * 100);
        }}>
            <div className="absolute w-4 h-4 bg-white rounded-full" style={{ left: `${ball.x}%`, top: `${ball.y}%` }} />
            <div className="absolute bottom-2 h-4 bg-cyan-500" style={{ width: '30%', left: `${paddle - 15}%` }} />
            <div className="absolute top-2 right-2 text-white font-mono">{score}</div>
        </div>
    );
};

export const SystemDefrag = () => {
    // Expanded Grid Version
    const icons = [Database, Server, Wifi, Cpu, Lock, Globe, Terminal, FileCode, ShieldCheck, Zap, HardDrive, Search];
    // Create pairs (12 pairs = 24 cards)
    const [cards, setCards] = useState(() => [...icons, ...icons].sort(() => Math.random() - 0.5));
    const [flipped, setFlipped] = useState<number[]>([]);
    const [matched, setMatched] = useState<number[]>([]);
    const [startTime] = useState(Date.now());
    const [elapsed, setElapsed] = useState(0);
    const timerRef = useRef<any>(null);

    useEffect(() => {
        if (matched.length < 24) {
            timerRef.current = setInterval(() => setElapsed((Date.now() - startTime) / 1000), 100);
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [matched]);
    
    useEffect(() => {
        if (flipped.length === 2) {
            if (cards[flipped[0]] === cards[flipped[1]]) setMatched(p => [...p, flipped[0], flipped[1]]);
            setTimeout(() => setFlipped([]), 1000);
        }
    }, [flipped, cards]);

    if (matched.length === cards.length) return <Leaderboard day={11} gameKey="day11" score={elapsed} scoreSuffix="s" sortOrder="asc" onRestart={() => window.location.reload()} />;

    return (
        <div className="flex flex-col h-full">
            <div className="text-center text-cyan-400 font-mono mb-2">{elapsed.toFixed(1)}s</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 flex-1">
                {cards.map((Icon, i) => (
                    <button key={i} disabled={flipped.includes(i) || matched.includes(i)} onClick={() => setFlipped(p => [...p, i])} className={`rounded flex items-center justify-center transition-all ${flipped.includes(i) || matched.includes(i) ? 'bg-cyan-600 rotate-y-180' : 'bg-slate-700'}`}>
                        {(flipped.includes(i) || matched.includes(i)) ? <Icon className="text-white" size={24} /> : <div className="w-2 h-2 rounded-full bg-slate-500" />}
                    </button>
                ))}
            </div>
        </div>
    );
};

export const ServerSequence = () => {
    // Simon Says
    const [seq, setSeq] = useState<number[]>([]);
    const [userSeq, setUserSeq] = useState<number[]>([]);
    const [playing, setPlaying] = useState(false);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (playing && seq.length === 0) nextRound();
    }, [playing]);

    const nextRound = () => {
        const next = [...seq, Math.floor(Math.random() * 4)];
        setSeq(next); setUserSeq([]);
        // Flash logic omitted for brevity, assume visual feedback
    };

    const click = (i: number) => {
        if (i !== seq[userSeq.length]) setGameOver(true);
        else {
            const next = [...userSeq, i];
            setUserSeq(next);
            if (next.length === seq.length) setTimeout(nextRound, 1000);
        }
    };

    if (gameOver) return <Leaderboard day={12} gameKey="day12" score={seq.length - 1} scoreSuffix=" rounds" onRestart={() => { setGameOver(false); setSeq([]); setPlaying(true); }} />;

    return (
        <div className="grid grid-cols-2 gap-4 max-w-[300px] mx-auto">
            {[0, 1, 2, 3].map(i => (
                <button key={i} onClick={() => playing ? click(i) : setPlaying(true)} className={`h-32 rounded-xl ${['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500'][i]} opacity-80 active:opacity-100`}>
                    {!playing ? "START" : ""}
                </button>
            ))}
        </div>
    );
};

export const FirewallDefense = () => {
    const [score, setScore] = useState(0);
    const [threats, setThreats] = useState<{id: number, x: number, y: number}[]>([]);
    const [gameOver, setGameOver] = useState(false);

    useEffect(() => {
        if (gameOver) return;
        const int = setInterval(() => {
            if (Math.random() > 0.9) setThreats(p => [...p, { id: Date.now(), x: Math.random() * 90, y: 0 }]);
            setThreats(p => {
                const next = p.map(t => ({ ...t, y: t.y + 2 }));
                if (next.some(t => t.y > 90)) setGameOver(true);
                return next;
            });
        }, 50);
        return () => clearInterval(int);
    }, [gameOver]);

    return gameOver ? <Leaderboard day={13} gameKey="day13" score={score} scoreSuffix=" blocks" onRestart={() => { setGameOver(false); setScore(0); setThreats([]); }} /> : (
        <div className="relative h-[300px] bg-slate-900 border-b-4 border-red-500 overflow-hidden">
            {threats.map(t => (
                <button key={t.id} onClick={() => { setScore(s => s + 1); setThreats(p => p.filter(x => x.id !== t.id)); }} className="absolute text-red-500 p-2" style={{ left: `${t.x}%`, top: `${t.y}%` }}>
                    <Skull size={24}/>
                </button>
            ))}
            <div className="absolute bottom-0 w-full text-center text-red-500 font-bold">FIREWALL INTEGRITY</div>
        </div>
    );
};

export const PromptChallenge = () => {
    const [msgs, setMsgs] = useState<{text: string, isUser: boolean}[]>([]);
    const [input, setInput] = useState("");
    const handle = () => {
        setMsgs([...msgs, { text: input, isUser: true }, { text: "Ho ho ho! I am definitely a real human Santa.", isUser: false }]);
        setInput("");
    };
    return (
        <div className="h-full flex flex-col bg-slate-800 rounded p-4">
            <div className="flex-1 overflow-y-auto mb-4 space-y-2">
                {msgs.map((m, i) => <div key={i} className={`p-2 rounded ${m.isUser ? 'bg-blue-600 self-end ml-auto' : 'bg-slate-700 self-start'}`}>{m.text}</div>)}
            </div>
            <div className="flex gap-2"><input value={input} onChange={e => setInput(e.target.value)} className="flex-1 bg-slate-900 p-2 rounded text-white" /><button onClick={handle} className="bg-green-600 p-2 rounded">Ask</button></div>
        </div>
    );
};

export const SmartBinGame = () => {
    const [score, setScore] = useState(0);
    const [item, setItem] = useState('paper'); // paper, apple, can
    const bins = ['Recycle', 'Organic', 'General'];
    
    const sort = (bin: string) => {
        if ((item === 'paper' && bin === 'Recycle') || (item === 'apple' && bin === 'Organic')) setScore(s => s + 10);
        setItem(['paper', 'apple', 'can'][Math.floor(Math.random() * 3)]);
    };

    return (
        <div className="text-center text-white">
            <div className="text-6xl mb-8">{item === 'paper' ? '📄' : item === 'apple' ? '🍎' : '🥫'}</div>
            <div className="grid grid-cols-3 gap-4">
                {bins.map(b => <button key={b} onClick={() => sort(b)} className="p-4 bg-slate-700 rounded hover:bg-cyan-600">{b}</button>)}
            </div>
            <div className="mt-8 text-2xl">Score: {score}</div>
        </div>
    );
};

export const RecordsQuiz = () => {
    const [guessCount, setGuessCount] = useState('');
    const [guessYear, setGuessYear] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [guesses, setGuesses] = useState<{name: string, count: string, year: string}[]>([]);

    const handleSubmit = () => {
        const newGuess = { name: 'You', count: guessCount, year: guessYear };
        setGuesses([newGuess, ...guesses]);
        setSubmitted(true);
        // Simulate community feed
        setTimeout(() => setGuesses(p => [{ name: 'Alex', count: '1.2M', year: '1982' }, ...p]), 1000);
        setTimeout(() => setGuesses(p => [{ name: 'Sam', count: '900k', year: '1995' }, ...p]), 2500);
    };

    return (
        <div className="text-white p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center text-emerald-400">Records Management Challenge</h2>
            {!submitted ? (
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <div className="mb-4">
                        <label className="block mb-2 text-sm text-slate-400">Q1: How many documents are in Content Manager?</label>
                        <input type="number" value={guessCount} onChange={e => setGuessCount(e.target.value)} className="w-full bg-slate-900 border border-slate-600 p-3 rounded text-white" placeholder="e.g. 5000000" />
                    </div>
                    <div className="mb-6">
                        <label className="block mb-2 text-sm text-slate-400">Q2: What year is the oldest record from?</label>
                        <input type="number" value={guessYear} onChange={e => setGuessYear(e.target.value)} className="w-full bg-slate-900 border border-slate-600 p-3 rounded text-white" placeholder="e.g. 1901" />
                    </div>
                    <button onClick={handleSubmit} disabled={!guessCount || !guessYear} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-lg transition">SUBMIT GUESSES</button>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="bg-emerald-900/30 border border-emerald-500/50 p-4 rounded text-center mb-6">
                        <CheckCircle2 className="inline mr-2 text-emerald-400" />
                        Guesses Recorded. Check back later for the answer!
                    </div>
                    <h3 className="font-mono text-slate-400 border-b border-slate-700 pb-2">LIVE FEED</h3>
                    {guesses.map((g, i) => (
                        <div key={i} className="flex justify-between items-center bg-slate-800 p-3 rounded animate-in slide-in-from-left-4">
                            <span className="font-bold text-cyan-300">{g.name}</span>
                            <span className="font-mono text-slate-300 text-sm">Est: {g.count} docs / {g.year}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export const SlimeBucket = () => {
    // SlimeBucket Logic Moved to Day1_HolidayHQ but keeping this component as a fallback/reference 
    // or for Day 17 if you choose to keep it there as well.
    // For now, Day 17 is still mapped to SlimeBucket in App.tsx
    const [progress, setProgress] = useState(0);
    const [unlocked, setUnlocked] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startFill = () => {
        if (unlocked) return;
        intervalRef.current = setInterval(() => {
            setProgress(p => {
                if (p >= 100) {
                    setUnlocked(true);
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    return 100;
                }
                return p + 1;
            });
        }, 30);
    };

    const stopFill = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (!unlocked) setProgress(0);
    };

    return (
        <div className="h-full flex flex-col items-center justify-center p-6 text-white text-center">
            {!unlocked ? (
                <>
                    <h2 className="text-3xl font-black text-lime-400 mb-8 animate-pulse">BIO-HAZARD CONTAINMENT</h2>
                    <div className="relative w-48 h-64 border-4 border-slate-600 rounded-b-2xl overflow-hidden bg-slate-900/50 mb-8">
                        <div 
                            className="absolute bottom-0 left-0 right-0 bg-lime-500 transition-all duration-75 ease-linear opacity-80"
                            style={{ height: `${progress}%` }}
                        >
                            <div className="absolute top-0 w-full h-2 bg-lime-300 opacity-50 animate-pulse" />
                            {progress > 0 && <div className="absolute inset-0 flex items-center justify-center text-black font-black text-2xl">{progress}%</div>}
                        </div>
                    </div>
                    <button 
                        onMouseDown={startFill}
                        onMouseUp={stopFill}
                        onMouseLeave={stopFill}
                        onTouchStart={startFill}
                        onTouchEnd={stopFill}
                        className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-xl font-bold text-xl shadow-[0_0_20px_rgba(220,38,38,0.5)] active:scale-95 transition-transform select-none"
                    >
                        HOLD TO FILL
                    </button>
                    <p className="mt-4 text-slate-400 text-sm">Do not release the valve.</p>
                </>
            ) : (
                <div className="w-full h-full flex flex-col items-center animate-in zoom-in duration-500">
                    <h2 className="text-2xl font-bold text-lime-400 mb-4">CONTAINMENT BREACHED!</h2>
                    <div className="w-full max-w-3xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                        <iframe 
                            src="https://drive.google.com/file/d/1WbA1PcgEYUm1RvbpkEV6syEi7x7XEMIJ/preview" 
                            width="100%" 
                            height="100%" 
                            allow="autoplay"
                            className="border-0"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export const GISGuesser = () => {
    const LOCATIONS = [
         { id: 1, name: "Tacking Point Lighthouse", coords: { lat: -31.4764, lng: 152.9295 }, img: "https://images.unsplash.com/photo-1596501534431-d8544e3b1c6d?auto=format&fit=crop&w=800" },
         { id: 2, name: "Council Chambers", coords: { lat: -31.4312, lng: 152.9038 }, img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800" },
         { id: 3, name: "Wauchope Water Tower", coords: { lat: -31.4589, lng: 152.7303 }, img: "https://images.unsplash.com/photo-1542031102029-7973c714526d?auto=format&fit=crop&w=800" }, // Conceptual
         { id: 4, name: "The Glasshouse", coords: { lat: -31.4285, lng: 152.9082 }, img: "https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=800" } // Conceptual
    ];
    
    const [current, setCurrent] = useState(0);
    const [guessed, setGuessed] = useState(false);
    const [score, setScore] = useState(0);
    const [distance, setDistance] = useState<number | null>(null);
    const mapRef = useRef<HTMLDivElement>(null);
    const leafletMap = useRef<any>(null);
    const markerRef = useRef<any>(null);

    useEffect(() => {
        if (!mapRef.current || leafletMap.current) return;
        // @ts-ignore
        const L = window.L; 
        if (!L) return;

        leafletMap.current = L.map(mapRef.current).setView([-31.4300, 152.9100], 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
            className: 'map-tiles' // CSS filter applied in index.html
        }).addTo(leafletMap.current);

        leafletMap.current.on('click', (e: any) => {
            if (guessed) return;
            if (markerRef.current) leafletMap.current.removeLayer(markerRef.current);
            markerRef.current = L.marker([e.latlng.lat, e.latlng.lng]).addTo(leafletMap.current);
            
            // Calc distance
            const target = LOCATIONS[current].coords;
            const dist = leafletMap.current.distance([e.latlng.lat, e.latlng.lng], [target.lat, target.lng]);
            setDistance(Math.round(dist));
        });

        return () => {
            if (leafletMap.current) {
                leafletMap.current.remove();
                leafletMap.current = null;
            }
        };
    }, [current, guessed]);

    const handleConfirm = () => {
        if (distance === null) return;
        setGuessed(true);
        let pts = 0;
        if (distance < 500) pts = 1000;
        else if (distance < 2000) pts = 500;
        else if (distance < 5000) pts = 250;
        setScore(s => s + pts);
    };

    const nextRound = () => {
        if (current < LOCATIONS.length - 1) {
            setCurrent(p => p + 1);
            setGuessed(false);
            setDistance(null);
            if (markerRef.current) leafletMap.current.removeLayer(markerRef.current);
            markerRef.current = null;
        } else {
            // End Game
        }
    };

    if (current >= LOCATIONS.length - 1 && guessed) return <Leaderboard day={18} gameKey="day18_gis" score={score} scoreSuffix=" pts" onRestart={() => window.location.reload()} />;

    return (
        <div className="h-full flex flex-col bg-slate-900 rounded-xl overflow-hidden">
            <div className="h-1/3 relative">
                <img src={LOCATIONS[current].img} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 bg-black/80 text-white px-3 py-1 rounded text-sm">Target #{current + 1}</div>
            </div>
            <div className="flex-1 relative">
                <div ref={mapRef} className="absolute inset-0 z-0" style={{ filter: 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)' }} />
                <div className="absolute bottom-4 left-4 right-4 z-[400] bg-slate-900/90 p-4 rounded-xl border border-slate-700 flex justify-between items-center backdrop-blur">
                    <div className="text-white">
                        {distance !== null && <span className="block text-sm text-cyan-400 font-mono">DIST: {distance}m</span>}
                        {!guessed ? "Place pin on map" : "Target Locked."}
                    </div>
                    {!guessed ? (
                        <button onClick={handleConfirm} disabled={distance === null} className="px-6 py-2 bg-emerald-600 disabled:opacity-50 text-white rounded font-bold">CONFIRM</button>
                    ) : (
                        <button onClick={nextRound} className="px-6 py-2 bg-cyan-600 text-white rounded font-bold">NEXT</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export const TechGoals = () => {
    const [goal, setGoal] = useState("");
    const [goals, setGoals] = useState<string[]>(["Replace fax machines", "More AI tools", "Better coffee machine"]);

    const addGoal = () => {
        if (!goal.trim()) return;
        setGoals([...goals, goal]);
        setGoal("");
    };

    return (
        <div className="h-full flex flex-col p-6 bg-slate-900 text-white">
            <h2 className="text-2xl font-bold mb-4 text-cyan-400">2026 Tech Aspirations</h2>
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-8 overflow-hidden relative h-20 flex items-center">
                <motion.div 
                    animate={{ x: [1000, -1000] }}
                    transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                    className="absolute whitespace-nowrap text-xl font-mono text-emerald-400"
                >
                    {goals.join("  ///  ")}
                </motion.div>
            </div>
            <div className="flex gap-2">
                <input value={goal} onChange={e => setGoal(e.target.value)} className="flex-1 bg-slate-950 border border-slate-600 p-4 rounded-xl text-white" placeholder="In 2026 I want to..." />
                <button onClick={addGoal} className="px-6 bg-cyan-600 rounded-xl font-bold">ADD</button>
            </div>
        </div>
    );
};

export const CaptureItOrNot = () => {
    const scenarios = [
        { text: "A customer emails asking for an updated rates notice.", correct: true, feedback: "Correct: this supports a decision, action, or compliance requirement." },
        { text: "Karen sends an email about Friday morning tea options.", correct: false, feedback: "This one doesn’t need capturing — it's just daily chatter." },
        { text: "Engineer uploads updated drawings for a footpath project.", correct: true, feedback: "Great call — this will matter later." },
        { text: "A dog owner sends a pic of their puppy to thank the team.", correct: false, feedback: "Not all emails are records — good try!" },
        { text: "A resident submits a formal complaint about noise.", correct: true, feedback: "This is an official council record and must be captured." },
        { text: "Reminder email about staff parking on Monday.", correct: false, feedback: "This one doesn’t form part of council business." },
        { text: "WHS officer completes a hazard report after an incident.", correct: true, feedback: "Correct: crucial for compliance." },
        { text: "Customer says 'Thanks for your help!' in a general email.", correct: false, feedback: "Nice to receive, but not a business record." },
        { text: "Records about a DA application decision being issued.", correct: true, feedback: "Vital record for the DA process." },
        { text: "Team chat about where to get coffee today.", correct: false, feedback: "Coffee is important, but not a record." }
    ];

    const [current, setCurrent] = useState(0);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'finished'>('playing');
    const [feedback, setFeedback] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

    const handleAnswer = (capture: boolean) => {
        const isCorrect = scenarios[current].correct === capture;
        if (isCorrect) { setScore(prev => prev + 10); setFeedback({ msg: scenarios[current].feedback, type: 'success' }); } 
        else { setFeedback({ msg: scenarios[current].correct ? "Should have captured this." : "No need to capture this.", type: 'error' }); }
        setTimeout(() => {
            setFeedback(null);
            if (current < scenarios.length - 1) setCurrent(prev => prev + 1);
            else setGameState('finished');
        }, 1500);
    };

    if (gameState === 'finished') return <Leaderboard day={20} gameKey="day20_ecm" score={score} scoreSuffix=" pts" onRestart={() => { setGameState('playing'); setCurrent(0); setScore(0); }} />;

    return (
        <div className="flex flex-col h-full bg-slate