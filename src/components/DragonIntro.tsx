"use client";

import { useState, useEffect } from "react";

interface Props {
  onComplete: () => void;
}

export default function DragonIntro({ onComplete }: Props) {
  const [phase, setPhase] = useState<"black" | "dragon" | "logo" | "fade">("black");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("dragon"), 1500);
    const t2 = setTimeout(() => setPhase("logo"), 5000);
    const t3 = setTimeout(() => setPhase("fade"), 7500);
    const t4 = setTimeout(onComplete, 8500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
      {/* Dragon animation */}
      {phase === "dragon" && (
        <div className="animate-dragonFly absolute">
          <svg width="200" height="150" viewBox="0 0 200 150" className="drop-shadow-[0_0_30px_rgba(201,168,76,0.8)]">
            <g fill="none" stroke="#c9a84c" strokeWidth="2">
              {/* Dragon body */}
              <path d="M30,80 Q50,30 80,50 Q100,20 130,40 Q150,25 160,45 Q180,30 185,50 Q195,45 190,65 Q200,70 190,80 Q195,95 180,90 Q170,100 155,90 Q140,100 125,85 Q110,95 95,80 Q80,90 65,75 Q50,85 40,75 Q25,85 30,80Z" fill="rgba(201,168,76,0.3)" />
              {/* Wings */}
              <path d="M80,50 Q60,10 40,20 Q55,25 65,45" strokeWidth="2.5" />
              <path d="M130,40 Q140,5 170,10 Q155,20 145,40" strokeWidth="2.5" />
              <path d="M80,50 Q50,15 30,25 Q48,28 60,42" strokeWidth="1.5" />
              <path d="M130,40 Q150,0 180,8 Q160,18 148,38" strokeWidth="1.5" />
              {/* Eye */}
              <circle cx="175" cy="58" r="3" fill="#c9a84c" />
              {/* Tail */}
              <path d="M30,80 Q10,75 5,85 Q8,90 15,82" strokeWidth="2" />
              {/* Fire breath */}
              <path d="M190,65 Q205,55 215,60 Q210,65 215,70 Q205,72 190,68" fill="rgba(255,150,50,0.5)" stroke="rgba(255,150,50,0.8)" />
            </g>
          </svg>
        </div>
      )}

      {/* Dragon Studios Logo */}
      {(phase === "logo" || phase === "fade") && (
        <div className={`flex flex-col items-center gap-6 ${phase === "fade" ? "animate-fadeOut" : "animate-fadeIn"}`}>
          <div className="relative">
            {/* Dragon icon */}
            <svg width="80" height="60" viewBox="0 0 200 150" className="mx-auto mb-2 drop-shadow-[0_0_20px_rgba(201,168,76,0.6)]">
              <g fill="none" stroke="#c9a84c" strokeWidth="2.5">
                <path d="M30,80 Q50,30 80,50 Q100,20 130,40 Q150,25 160,45 Q180,30 185,50 Q195,45 190,65 Q200,70 190,80 Q195,95 180,90 Q170,100 155,90 Q140,100 125,85 Q110,95 95,80 Q80,90 65,75 Q50,85 40,75 Q25,85 30,80Z" fill="rgba(201,168,76,0.2)" />
                <path d="M80,50 Q60,10 40,20 Q55,25 65,45" />
                <path d="M130,40 Q140,5 170,10 Q155,20 145,40" />
                <circle cx="175" cy="58" r="3" fill="#c9a84c" />
              </g>
            </svg>
            <h1 className="text-4xl md:text-5xl font-bold tracking-[0.3em] text-gold text-center" style={{ textShadow: "0 0 40px rgba(201,168,76,0.4)" }}>
              DRAGON
            </h1>
            <p className="text-lg tracking-[0.5em] text-gold/60 text-center mt-1">
              STUDIOS
            </p>
          </div>
          <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
        </div>
      )}
    </div>
  );
}
