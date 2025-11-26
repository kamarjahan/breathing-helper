"use client";

import { useState, useEffect, useRef } from "react";

/* --- CONFIGURATION --- */
const TABS = { BREATHE: 'BREATHE', TEST: 'TEST' };

// Breathing Mode Phases
const BREATHE_PHASES = {
  IDLE: { text: "Tap to Start", sub: "Box Breathing", scale: 1, color: "stroke-slate-600" },
  INHALE: { text: "Inhale", sub: "Breathe in deeply", scale: 1.5, color: "stroke-sky-400" },
  HOLD_IN: { text: "Hold", sub: "Keep lungs full", scale: 1.5, color: "stroke-indigo-400" },
  EXHALE: { text: "Exhale", sub: "Release slowly", scale: 1, color: "stroke-teal-400" },
  HOLD_OUT: { text: "Hold", sub: "Stay empty", scale: 1, color: "stroke-slate-400" },
};

// Lung Test Levels
const TEST_LEVELS = [
    { limit: 20, label: "Level 1: Restricted", sub: "Smoker / Low Capacity", color: "text-red-400", ring: "stroke-red-500" },
    { limit: 45, label: "Level 2: Normal", sub: "Healthy Adult", color: "text-yellow-400", ring: "stroke-yellow-500" },
    { limit: 75, label: "Level 3: Athlete", sub: "High Performance", color: "text-green-400", ring: "stroke-green-500" },
    { limit: 999, label: "Level 4: Elite", sub: "Pro Swimmer / Diver", color: "text-blue-400", ring: "stroke-blue-500" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState(TABS.BREATHE);
  const [isClient, setIsClient] = useState(false); // To prevent hydration mismatch

  // --- BREATHING STATE ---
  const [bPhase, setBPhase] = useState("IDLE");
  const [bKey, setBKey] = useState(0); 
  const bTimerRef = useRef(null);

  // --- LUNG TEST STATE ---
  const [testState, setTestState] = useState("IDLE"); // IDLE, RUNNING, RESULT
  const [seconds, setSeconds] = useState(0);
  const [resultLevel, setResultLevel] = useState(null);
  const [bestScore, setBestScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const testIntervalRef = useRef(null);

  // --- SHARED UTILS ---
  const radius = 120;
  const circumference = 2 * Math.PI * radius;

  // Load High Score on Mount
  useEffect(() => {
    setIsClient(true);
    const saved = localStorage.getItem('lung-best');
    if (saved) {
        setBestScore(parseFloat(saved));
    }
  }, []);

  // --- BREATHING LOGIC ---
  const runBreatheCycle = () => {
    setBPhase("INHALE"); setBKey(k => k + 1);
    bTimerRef.current = setTimeout(() => {
        setBPhase("HOLD_IN"); setBKey(k => k + 1);
        setTimeout(() => {
            setBPhase("EXHALE"); setBKey(k => k + 1);
            setTimeout(() => {
                setBPhase("HOLD_OUT"); setBKey(k => k + 1);
                setTimeout(() => {
                    if (bTimerRef.current) runBreatheCycle(); 
                }, 4000);
            }, 4000);
        }, 4000);
    }, 4000);
  };

  const toggleBreathe = () => {
    if (bPhase !== "IDLE") {
        clearAllTimers();
        setBPhase("IDLE");
    } else {
        runBreatheCycle();
    }
  };

  // --- LUNG TEST LOGIC ---
  const startTest = () => {
    setTestState("RUNNING");
    setSeconds(0);
    setResultLevel(null);
    setIsNewRecord(false);
    const startTime = Date.now();
    
    testIntervalRef.current = setInterval(() => {
        setSeconds((Date.now() - startTime) / 1000);
    }, 100); 
  };

  const stopTest = () => {
    clearInterval(testIntervalRef.current);
    
    // Determine Level
    const level = TEST_LEVELS.find(l => seconds < l.limit) || TEST_LEVELS[3];
    setResultLevel(level);

    // Check & Save Record
    if (seconds > bestScore) {
        setBestScore(seconds);
        setIsNewRecord(true);
        localStorage.setItem('lung-best', seconds);
    }

    setTestState("RESULT");
  };

  const clearAllTimers = () => {
    clearTimeout(bTimerRef.current);
    clearInterval(testIntervalRef.current);
    let id = window.setTimeout(function() {}, 0);
    while (id--) { window.clearTimeout(id); } 
    bTimerRef.current = null;
  };

  const switchTab = (tab) => {
    clearAllTimers();
    setBPhase("IDLE");
    setTestState("IDLE");
    setSeconds(0);
    setActiveTab(tab);
  };

  const getCurrentTestConfig = () => {
      if(testState === 'IDLE') return TEST_LEVELS[0];
      return TEST_LEVELS.find(l => seconds < l.limit) || TEST_LEVELS[3];
  };

  const currentLevelConfig = getCurrentTestConfig();

  return (
    <main className="flex flex-col h-screen w-full bg-slate-900 text-white relative overflow-hidden font-sans selection:bg-transparent">
      
      {/* 1. TOP NAVIGATION TABS */}
      <div className="absolute top-0 w-full flex p-6 justify-center z-20 space-x-6 backdrop-blur-sm bg-slate-900/50">
        <button 
            onClick={() => switchTab(TABS.BREATHE)}
            className={`text-sm tracking-widest uppercase pb-2 transition-all ${activeTab === TABS.BREATHE ? 'border-b-2 border-sky-400 text-white' : 'text-slate-600 border-transparent'}`}
        >
            Relax
        </button>
        <button 
            onClick={() => switchTab(TABS.TEST)}
            className={`text-sm tracking-widest uppercase pb-2 transition-all ${activeTab === TABS.TEST ? 'border-b-2 border-red-400 text-white' : 'text-slate-600 border-transparent'}`}
        >
            Test Capacity
        </button>
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        
        {/* =======================
            TAB 1: BREATHING UI 
           ======================= */}
        {activeTab === TABS.BREATHE && (
            <div onClick={toggleBreathe} className="relative w-full h-full flex items-center justify-center cursor-pointer">
                {/* Visualizer */}
                <div className="relative flex items-center justify-center scale-90 sm:scale-100">
                    <svg className="w-[320px] h-[320px] transform -rotate-90 pointer-events-none">
                        <circle cx="160" cy="160" r={radius} stroke="#1e293b" strokeWidth="4" fill="transparent" />
                        {bPhase !== "IDLE" && (
                            <circle
                                key={bKey}
                                cx="160" cy="160" r={radius}
                                stroke="currentColor" strokeWidth="8" fill="transparent" strokeLinecap="round"
                                strokeDasharray={circumference} strokeDashoffset={0}
                                className={`transition-colors duration-500 ${BREATHE_PHASES[bPhase].color}`}
                                style={{ animation: 'fillCircle 4s linear forwards' }}
                            />
                        )}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div 
                            className={`w-32 h-32 rounded-full backdrop-blur-md bg-white/5 border border-white/10 shadow-[0_0_60px_rgba(56,189,248,0.2)] transition-transform duration-[4000ms] ease-in-out`}
                            style={{ transform: `scale(${BREATHE_PHASES[bPhase].scale})` }}
                        />
                    </div>
                    <div className="absolute flex flex-col items-center text-center">
                        <h1 className="text-4xl font-light uppercase tracking-widest mb-2">{BREATHE_PHASES[bPhase].text}</h1>
                        <p className="text-slate-400 text-sm">{BREATHE_PHASES[bPhase].sub}</p>
                    </div>
                </div>
            </div>
        )}

        {/* =======================
            TAB 2: LUNG TEST UI 
           ======================= */}
        {activeTab === TABS.TEST && (
            <div className="flex flex-col items-center justify-center w-full relative z-10 px-4">
                
                {/* Result / Timer Text */}
                <div className="mb-8 text-center h-32 flex flex-col justify-end pb-4">
                    {testState === 'IDLE' && (
                        <>
                            <h2 className="text-2xl font-bold mb-2 text-white">Lung Capacity</h2>
                            <p className="text-slate-400 text-sm mb-4">Inhale deep. Press Start. Hold.</p>
                            {isClient && bestScore > 0 && (
                                <div className="inline-flex items-center space-x-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
                                    <span className="text-yellow-400">🏆</span>
                                    <span className="text-sm font-mono text-slate-300">Best: {bestScore.toFixed(1)}s</span>
                                </div>
                            )}
                        </>
                    )}
                    {testState === 'RUNNING' && (
                        <>
                           <h2 className={`text-6xl font-mono font-bold tabular-nums ${currentLevelConfig.color}`}>
                                {seconds.toFixed(1)}
                            </h2>
                            <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest animate-pulse">Holding...</p>
                        </>
                    )}
                    {testState === 'RESULT' && (
                        <div className="animate-fade-in-up">
                            {isNewRecord ? (
                                <div className="mb-2 inline-block px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-xs font-bold uppercase tracking-wider animate-bounce">
                                    New Record!
                                </div>
                            ) : (
                                <h2 className="text-slate-500 text-xs uppercase tracking-widest mb-1">Result</h2>
                            )}
                            <h1 className={`text-4xl font-bold mb-2 ${resultLevel.color}`}>{resultLevel.label}</h1>
                            <p className="text-slate-400 text-sm">{resultLevel.sub}</p>
                        </div>
                    )}
                </div>

                {/* Main Interactive Button */}
                <div className="relative group touch-manipulation">
                    {testState === 'RUNNING' && (
                        <div className={`absolute -inset-6 rounded-full border border-slate-700 animate-ping opacity-20 ${currentLevelConfig.color}`}></div>
                    )}
                    
                    <button
                        onClick={testState === 'RUNNING' ? stopTest : startTest}
                        className={`
                            relative w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 
                            flex flex-col items-center justify-center transition-all duration-300 active:scale-95
                            ${testState === 'RUNNING' 
                                ? `${currentLevelConfig.ring} bg-slate-800 scale-105 shadow-[0_0_50px_rgba(0,0,0,0.5)]` 
                                : 'border-slate-700 hover:border-slate-500 bg-slate-800/40 hover:bg-slate-800'
                            }
                        `}
                    >
                        {testState === 'IDLE' && <span className="text-2xl tracking-widest uppercase font-light">Start</span>}
                        
                        {testState === 'RUNNING' && (
                            <div className="flex flex-col items-center">
                                <div className="w-8 h-8 bg-red-500 rounded sm:w-10 sm:h-10 animate-pulse"></div>
                                <span className="text-xs uppercase mt-3 font-bold tracking-widest text-slate-400">Stop</span>
                            </div>
                        )}

                        {testState === 'RESULT' && <span className="text-xl tracking-widest uppercase">Retry</span>}
                    </button>
                </div>

                {/* Progress Bar Indicators */}
                {testState === 'RUNNING' && (
                    <div className="mt-12 flex space-x-1 w-64 justify-center">
                        {TEST_LEVELS.map((lvl, i) => {
                           const isActive = seconds >= (TEST_LEVELS[i-1]?.limit || 0);
                           return (
                            <div 
                                key={i} 
                                className={`h-1.5 rounded-full transition-all duration-500 ${isActive ? `flex-1 ${lvl.color.replace('text', 'bg')}` : 'w-2 bg-slate-800'}`} 
                            />
                           )
                        })}
                    </div>
                )}
            </div>
        )}

      </div>

      <style jsx global>{`
        @keyframes fillCircle {
            from { stroke-dashoffset: ${circumference}; }
            to { stroke-dashoffset: 0; }
        }
        .animate-fade-in-up {
            animation: fadeInUp 0.5s ease-out forwards;
        }
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}