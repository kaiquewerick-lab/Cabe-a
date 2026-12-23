"use client";

import { useState, useEffect } from "react";

interface Props {
  onComplete: () => void;
}

const tips = [
  "Explore as ruas do Chile com seus amigos",
  "Crie salas privadas e convide seus aliados",
  "Personalize seu personagem na loja",
  "Diferentes regiões possuem identidades únicas",
  "O mundo muda entre o dia e a noite",
  "Jhon Parks e Noah possuem uma história marcante",
  "Descubra os segredos escondidos pela cidade",
  "Complete missões para ganhar reputação",
];

export default function LoadingScreen({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [bgIndex, setBgIndex] = useState(0);
  const [fade, setFade] = useState(false);

  const backgrounds = [
    "/images/city-bg.jpg",
    "/images/loading-city.jpg",
    "/images/loading-desert.jpg",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + Math.random() * 3 + 0.5;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex(i => (i + 1) % tips.length);
    }, 4000);
    return () => clearInterval(tipInterval);
  }, []);

  useEffect(() => {
    const bgInterval = setInterval(() => {
      setBgIndex(i => (i + 1) % backgrounds.length);
    }, 6000);
    return () => clearInterval(bgInterval);
  }, [backgrounds.length]);

  useEffect(() => {
    if (progress >= 100) {
      setTimeout(() => setFade(true), 500);
      setTimeout(onComplete, 1500);
    }
  }, [progress, onComplete]);

  return (
    <div className={`fixed inset-0 bg-dark-900 z-50 transition-opacity duration-1000 ${fade ? "opacity-0" : "opacity-100"}`}>
      {/* Background images */}
      {backgrounds.map((bg, i) => (
        <div
          key={bg}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-2000"
          style={{
            backgroundImage: `url(${bg})`,
            opacity: bgIndex === i ? 0.3 : 0,
            transitionDuration: "2s",
          }}
        />
      ))}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/60 to-dark-900/80" />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-900/80 to-transparent" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-16">
        {/* Logo */}
        <div className="absolute top-8 left-8 md:top-12 md:left-16">
          <h1 className="text-2xl md:text-3xl font-bold tracking-[0.2em] text-gold/80">LAWLESS</h1>
          <p className="text-xs tracking-[0.3em] text-gold/40">SAÍDA DO CHILE</p>
        </div>

        {/* Loading tip */}
        <div className="mb-8">
          <p className="text-sm text-white/40 mb-1 tracking-wider uppercase">Dica</p>
          <p className="text-white/70 text-lg max-w-xl animate-fadeIn" key={tipIndex}>
            {tips[tipIndex]}
          </p>
        </div>

        {/* Progress bar */}
        <div className="max-w-2xl">
          <div className="flex justify-between mb-2">
            <span className="text-xs text-white/40 tracking-widest uppercase">Carregando</span>
            <span className="text-xs text-gold/60 font-mono">{Math.min(100, Math.floor(progress))}%</span>
          </div>
          <div className="h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold/80 to-gold transition-all duration-300"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>

        {/* Dragon Studios */}
        <div className="absolute bottom-8 right-8 md:bottom-12 md:right-16 text-right">
          <p className="text-xs tracking-[0.3em] text-white/20">DRAGON STUDIOS</p>
        </div>
      </div>
    </div>
  );
}
