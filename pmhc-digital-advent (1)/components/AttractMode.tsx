import React, { useEffect, useRef } from 'react';

interface AttractModeProps {
  onWake: () => void;
}

const AttractMode: React.FC<AttractModeProps> = ({ onWake }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = 'PMHC0101DIGITALTECH2025SYSTEMONLINE';
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops: number[] = [];

    for (let x = 0; x < columns; x++) {
      drops[x] = 1;
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0ea5e9'; // Sky 500
      ctx.font = `${fontSize}px 'JetBrains Mono'`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-950 cursor-pointer flex items-center justify-center flex-col"
      onClick={onWake}
      onPointerMove={onWake}
    >
      <canvas ref={canvasRef} className="absolute inset-0 opacity-50" />
      <div className="relative z-10 text-center p-10 glass-panel rounded-2xl border border-cyan-500/50 shadow-[0_0_50px_rgba(34,211,238,0.2)] animate-pulse">
        <h1 className="text-6xl font-black tracking-tighter text-white mb-4 font-sans">
          PMHC <span className="text-cyan-400">DIGITAL</span>
        </h1>
        <p className="text-xl font-mono text-cyan-200">SYSTEMS OPERATIONAL</p>
        <p className="mt-8 text-sm text-slate-400 animate-bounce">TOUCH TO ACCESS TERMINAL</p>
      </div>
    </div>
  );
};

export default AttractMode;