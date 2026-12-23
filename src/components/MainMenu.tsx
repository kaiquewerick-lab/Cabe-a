"use client";

import { useState } from "react";
import type { GameUser } from "@/app/page";

interface Props {
  user: GameUser;
  onAction: (action: string) => void;
}

const menuItems = [
  { key: "play", label: "JOGAR", icon: "▶" },
  { key: "friends", label: "AMIGOS", icon: "👥" },
  { key: "profile", label: "PERFIL", icon: "👤" },
  { key: "shop", label: "LOJA", icon: "🏪" },
  { key: "settings", label: "CONFIGURAÇÕES", icon: "⚙" },
  { key: "quit", label: "SAIR DO JOGO", icon: "✕" },
];

export default function MainMenu({ user, onAction }: Props) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-40">
      {/* Background city */}
      <div className="absolute inset-0 bg-cover bg-center animate-breathe" style={{ backgroundImage: "url(/images/city-bg.jpg)" }} />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-900 via-dark-900/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-dark-900/90 via-transparent to-dark-900/40" />

      {/* Animated particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-gold/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col p-6 md:p-12 lg:p-16">
        {/* Logo top-left */}
        <div className="animate-slideRight" style={{ animationDelay: "0.2s", animationFillMode: "both" }}>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-[0.1em] text-gold leading-none" style={{ textShadow: "0 0 60px rgba(201,168,76,0.3), 0 4px 20px rgba(0,0,0,0.5)" }}>
            LAWLESS
          </h1>
          <p className="text-sm md:text-base tracking-[0.4em] text-gold/50 mt-1 ml-1">
            SAÍDA DO CHILE
          </p>
          <div className="w-24 h-[2px] bg-gradient-to-r from-gold/60 to-transparent mt-3" />
        </div>

        {/* Account - top right */}
        <div className="absolute top-6 right-6 md:top-12 md:right-16 glass-panel px-4 py-2 flex items-center gap-3 animate-fadeIn" style={{ animationDelay: "0.5s", animationFillMode: "both" }}>
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold text-sm font-bold">
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm text-white/80">{user.displayName}</p>
            <p className="text-[10px] text-gold/40">Nível {user.level} • ${user.money.toLocaleString()}</p>
          </div>
        </div>

        {/* Menu items */}
        <nav className="flex-1 flex flex-col justify-center max-w-md mt-8">
          {menuItems.map((item, index) => (
            <button
              key={item.key}
              onClick={() => onAction(item.key)}
              onMouseEnter={() => setHoveredItem(item.key)}
              onMouseLeave={() => setHoveredItem(null)}
              className="btn-game text-left mb-2 animate-slideRight flex items-center gap-4"
              style={{
                animationDelay: `${0.4 + index * 0.1}s`,
                animationFillMode: "both",
                opacity: 0,
              }}
            >
              <span className="text-lg w-8">{item.icon}</span>
              <span>{item.label}</span>
              {hoveredItem === item.key && (
                <span className="ml-auto text-gold/40 text-sm">→</span>
              )}
            </button>
          ))}
        </nav>

        {/* Dragon Studios - bottom left */}
        <div className="flex items-center gap-3 animate-fadeIn" style={{ animationDelay: "1s", animationFillMode: "both" }}>
          <svg width="24" height="18" viewBox="0 0 200 150" className="opacity-30">
            <g fill="none" stroke="#c9a84c" strokeWidth="3">
              <path d="M30,80 Q50,30 80,50 Q100,20 130,40 Q150,25 160,45 Q180,30 185,50 Q195,45 190,65 Q200,70 190,80 Q195,95 180,90 Q170,100 155,90 Q140,100 125,85 Q110,95 95,80 Q80,90 65,75 Q50,85 40,75 Q25,85 30,80Z" fill="rgba(201,168,76,0.1)" />
            </g>
          </svg>
          <p className="text-[10px] tracking-[0.3em] text-white/20">DRAGON STUDIOS</p>
        </div>
      </div>
    </div>
  );
}
