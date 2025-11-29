
import React, { useState, useEffect } from 'react';
import { Settings, Maximize2, Snowflake, MonitorPlay, ShieldCheck, Timer, User } from 'lucide-react';
import AttractMode from './components/AttractMode';
import SystemBoot from './components/SystemBoot';
import DayCard from './components/DayCard';
import ContentModal from './components/ContentModal';
import { DAYS_DATA } from './constants';
import { AppState, GlobalState } from './types';
import { 
    Day1_HolidayHQ, Day3_EmojiBlizzard, BugSquash, GoldenFloppy, ProcessQuiz, PhishMas, 
    SnowballDodge, TicketGuesser, SnakeGame, ServerPong, SystemDefrag, 
    ServerSequence, FirewallDefense, PromptChallenge, SmartBinGame, RecordsQuiz, 
    SlimeBucket, GISGuesser, TechGoals, CaptureItOrNot, LinkChecker, 
    GenCarols, PhantomPrize, ProductionButton 
} from './components/DayContents/MiniGames';

// Helper to render content based on day ID
const renderDayContent = (
    dayId: number, 
    win95Mode: boolean, 
    setWin95Mode: (v: boolean) => void, 
    snowMode: string, 
    setSnowMode: (v: any) => void,
    onIdentityUpdate: (identity: any) => void,
    globalHue: number,
    setGlobalHue: (v: number) => void,
    globalContrast: number,
    setGlobalContrast: (v: number) => void
) => {
  switch (dayId) {
    case 1: return <Day1_HolidayHQ onIdentityUpdate={onIdentityUpdate} />;
    case 2: return <BugSquash />;
    case 3: return <Day3_EmojiBlizzard />;
    case 4: return <GoldenFloppy />;
    case 5: return <ProcessQuiz />;
    case 6: return <PhishMas />;
    case 7: return <SnowballDodge />;
    case 8: return <TicketGuesser />;
    case 9: return <SnakeGame />; 
    case 10: return <ServerPong />;
    case 11: return <SystemDefrag />;
    case 12: return <ServerSequence />;
    case 13: return <FirewallDefense />;
    case 14: return <PromptChallenge />;
    case 15: return <SmartBinGame />;
    case 16: return <RecordsQuiz />;
    case 17: return <SlimeBucket />;
    case 18: return <GISGuesser />;
    case 19: return <TechGoals />;
    case 20: return <CaptureItOrNot />;
    case 21: return <LinkChecker />;
    case 22: return <GenCarols />;
    case 23: return <PhantomPrize />;
    case 24: return <ProductionButton />;
    case 25: return (
        <div className="text-center h-full flex flex-col items-center justify-center">
            <h1 className="text-9xl font-black text-slate-800 select-none">404</h1>
            <p className="text-4xl text-cyan-400 mt-4 font-bold">WORK NOT FOUND</p>
            <p className="mt-4 text-slate-400 text-xl">The server is taking a nap. You should too. See you next year!</p>
        </div>
    );
    default: return (
        <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">{DAYS_DATA[dayId-1].title}</h3>
            <p className="text-slate-300 max-w-lg mx-auto">{DAYS_DATA[dayId-1].description}</p>
        </div>
    );
  }
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.ACTIVE);
  const [isSystemBooted, setIsSystemBooted] = useState(false);
  const [openedDoors, setOpenedDoors] = useState<number[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  
  // Weather & Visual State
  const [snowMode, setSnowMode] = useState<'normal' | 'blizzard' | 'heatwave' | 'none'>('normal');
  const [win95Mode, setWin95Mode] = useState(false);
  const [globalHue, setGlobalHue] = useState(0); // 0-360
  const [globalContrast, setGlobalContrast] = useState(100); // %
  
  // Admin & Time Lock State
  const [isAdmin, setIsAdmin] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Agent Identity State (From Day 1)
  const [agentIdentity, setAgentIdentity] = useState<any>(null);
  
  // Idle Timer Logic
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      setAppState(AppState.ACTIVE);
      clearTimeout(timeout);
      timeout = setTimeout(() => setAppState(AppState.IDLE), 60000); // 60s idle
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    window.addEventListener('keydown', resetTimer);
    
    resetTimer();
    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      clearTimeout(timeout);
    };
  }, []);

  // Clock Timer
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Load state
  useEffect(() => {
    const savedDoors = localStorage.getItem('pmhc_advent_doors');
    if (savedDoors) setOpenedDoors(JSON.parse(savedDoors));
    const booted = localStorage.getItem('pmhc_system_booted');
    if (booted) setIsSystemBooted(true);
    const savedIdentity = localStorage.getItem('pmhc_agent_identity');
    if (savedIdentity) setAgentIdentity(JSON.parse(savedIdentity));
  }, []);

  const handleBootComplete = () => {
      setIsSystemBooted(true);
      localStorage.setItem('pmhc_system_booted', 'true');
  };

  const handleLogoClick = () => {
    setLogoClicks(prev => {
        const newCount = prev + 1;
        if (newCount === 3) {
            setIsAdmin(val => !val);
            return 0;
        }
        return newCount;
    });
  };

  // Time Lock Helper
  const getDayStatus = (dayNumber: number): 'locked' | 'active' | 'opened' => {
      if (isAdmin) {
          if (openedDoors.includes(dayNumber)) return 'opened';
          return 'active';
      }

      const now = new Date();
      const unlockDate = new Date(2025, 11, dayNumber, 10, 0, 0); // Dec dayNumber, 2025 10:00:00
      
      if (now < unlockDate) return 'locked';
      if (openedDoors.includes(dayNumber)) return 'opened';
      return 'active';
  };

  const getNextUnlockTime = () => {
      const now = new Date();
      const year = 2025;
      const month = 11; // Dec
      const day = now.getDate();
      let targetDate;

      if (now.getFullYear() < year || (now.getFullYear() === year && now.getMonth() < month)) {
          targetDate = new Date(year, month, 1, 10, 0, 0);
      } else if (now.getHours() >= 10) {
          targetDate = new Date(year, month, day + 1, 10, 0, 0);
      } else {
          targetDate = new Date(year, month, day, 10, 0, 0);
      }
      
      const diff = targetDate.getTime() - now.getTime();
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      return `${hrs}h ${mins}m`;
  };

  const handleDayClick = (dayId: number) => {
    const status = getDayStatus(dayId);
    if (status === 'locked') return;

    setSelectedDay(dayId);
    if (!openedDoors.includes(dayId)) {
      const newDoors = [...openedDoors, dayId];
      setOpenedDoors(newDoors);
      localStorage.setItem('pmhc_advent_doors', JSON.stringify(newDoors));
    }
  };

  const weatherClass = snowMode === 'blizzard' ? 'mode-blizzard' : snowMode === 'heatwave' ? 'mode-heatwave' : '';

  return (
    <div 
        className={`min-h-screen transition-all duration-1000 ${weatherClass} ${win95Mode ? 'bg-[#008080] font-win95' : 'bg-slate-950 font-sans'}`}
        style={{ filter: win95Mode ? 'none' : `hue-rotate(${globalHue}deg) contrast(${globalContrast}%)` }}
    >
      
      {/* Background Effects */}
      {!win95Mode && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 z-50 bg-scanlines opacity-10 pointer-events-none mix-blend-overlay" />
          
          {snowMode === 'heatwave' && (
              <div className="absolute inset-0 bg-heat-haze opacity-50 z-0" />
          )}

          <div className="absolute inset-0 opacity-[0.05]" 
               style={{ backgroundImage: 'linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)', backgroundSize: '50px 50px' }}>
          </div>
          <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px]" />
        </div>
      )}

      {/* Snow Effect */}
      {snowMode !== 'none' && snowMode !== 'heatwave' && (
        <div className="fixed inset-0 pointer-events-none z-0">
            {Array.from({length: snowMode === 'blizzard' ? 250 : 50}).map((_, i) => (
               <div key={i} className="absolute bg-white rounded-full opacity-40" 
                    style={{
                        width: Math.random() * 3 + (snowMode === 'blizzard' ? 2 : 1) + 'px',
                        height: Math.random() * 3 + (snowMode === 'blizzard' ? 2 : 1) + 'px',
                        left: Math.random() * 100 + '%',
                        top: -20 + 'px',
                        animation: snowMode === 'blizzard' 
                            ? `snowWind ${Math.random() * 0.5 + 0.5}s linear infinite` 
                            : `fall ${Math.random() * 5 + 5}s linear infinite`,
                        animationDelay: Math.random() * 5 + 's'
                    }} 
               />
            ))}
        </div>
      )}
      <style>{`@keyframes fall { to { transform: translateY(110vh); } }`}</style>

      {/* Attract Mode Overlay */}
      {appState === AppState.IDLE && <AttractMode onWake={() => setAppState(AppState.ACTIVE)} />}

      {/* PRE-LAUNCH BOOT SCREEN */}
      {appState === AppState.ACTIVE && !isSystemBooted && (
          <SystemBoot onComplete={handleBootComplete} />
      )}

      {/* Main UI */}
      <div className={`relative z-10 max-w-[1920px] mx-auto p-4 md:p-8 h-screen flex flex-col transition-opacity duration-1000 ${isSystemBooted ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        
        {/* Header */}
        <header className={`flex justify-between items-center mb-6 ${win95Mode ? 'bg-[#c0c0c0] p-2 border-2 border-white border-b-black border-r-black text-black' : 'glass-panel p-4 md:p-6 rounded-2xl relative overflow-hidden'}`}>
          {!win95Mode && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />}

          <div className="flex items-center gap-4 cursor-pointer select-none" onClick={handleLogoClick}>
             <div className="w-12 h-12 bg-cyan-500 rounded flex items-center justify-center text-slate-900 font-bold text-2xl shadow-[0_0_20px_rgba(34,211,238,0.5)]">
                 {isAdmin ? <ShieldCheck /> : "DT"}
             </div>
             <div>
                <h1 className={`text-xl md:text-3xl font-bold tracking-tight ${win95Mode ? '' : 'text-white'}`}>
                    PMHC_TECH_ADVENT_2025 <span className="text-emerald-500 text-xs align-top">{isAdmin ? '[ADMIN_OVERRIDE]' : '// ONLINE'}</span>
                </h1>
                <p className={`text-sm ${win95Mode ? 'text-gray-600' : 'text-cyan-400 font-mono'}`}>
                    Establishing connection to North Pole Mainframe...
                </p>
             </div>
          </div>
          
          <div className="flex items-center gap-6">
            {/* AGENT BADGE IN HEADER */}
            {agentIdentity && !win95Mode && (
                <div className="hidden lg:flex items-center gap-3 bg-slate-900/80 px-4 py-2 rounded-lg border border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.2)] animate-in slide-in-from-top-4">
                    <div className="w-8 h-8 rounded bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-sm">
                        {agentIdentity.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider">ACTIVE AGENT</p>
                        <p className="text-sm font-bold text-white leading-none">{agentIdentity.name}</p>
                    </div>
                </div>
            )}

            {!isAdmin && (
                <div className="hidden md:flex items-center gap-3 bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-700">
                    <Timer className="text-orange-400 animate-pulse" size={16} />
                    <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-mono uppercase">Next Unlock</p>
                        <p className="text-sm font-bold font-mono text-white">{getNextUnlockTime()}</p>
                    </div>
                </div>
            )}
            
            <div className="text-right text-xs font-mono text-slate-500 hidden lg:block border-l border-slate-700 pl-6">
                <p>LAT: -31.43</p>
                <p>LONG: 152.91</p>
                <p className="text-cyan-600">{currentTime.toLocaleTimeString()}</p>
            </div>
          </div>
        </header>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto pb-8 pr-2">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 pb-20">
                {DAYS_DATA.map((day) => {
                    const status = getDayStatus(day.day);
                    return (
                        <DayCard 
                            key={day.day} 
                            day={day} 
                            status={status}
                            onClick={() => handleDayClick(day.day)}
                        />
                    );
                })}
            </div>
        </div>
      </div>

      {/* Modal Overlay */}
      {selectedDay && (
          <ContentModal 
            day={DAYS_DATA[selectedDay - 1]} 
            isOpen={!!selectedDay} 
            onClose={() => setSelectedDay(null)}
          >
             {renderDayContent(
                 selectedDay, 
                 win95Mode, 
                 setWin95Mode, 
                 snowMode, 
                 setSnowMode, 
                 setAgentIdentity,
                 globalHue,
                 setGlobalHue,
                 globalContrast,
                 setGlobalContrast
            )}
          </ContentModal>
      )}

    </div>
  );
};

export default App;