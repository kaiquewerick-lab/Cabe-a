"use client";

import { useState } from "react";
import type { GameUser } from "@/app/page";

interface Props {
  user: GameUser;
  onBack: () => void;
  onUpdate: () => void;
}

export default function ProfilePanel({ user, onBack, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [saving, setSaving] = useState(false);

  const expForNext = user.level * 1000;
  const expPercent = Math.min(100, (user.experience / expForNext) * 100);

  const stats = [
    { label: "Nível", value: user.level, icon: "⭐" },
    { label: "Dinheiro", value: `$${user.money.toLocaleString()}`, icon: "💰" },
    { label: "Reputação", value: user.reputation, icon: "🏆" },
    { label: "Tempo de Jogo", value: `${Math.floor(user.totalPlayTime / 60)}h`, icon: "⏱" },
    { label: "Experiência", value: `${user.experience}/${expForNext}`, icon: "📊" },
    { label: "Itens", value: (user.ownedItems as string[]).length, icon: "🎒" },
  ];

  const achievements = [
    { name: "Primeiro Acesso", desc: "Entrou no LAWLESS pela primeira vez", unlocked: true, icon: "🎮" },
    { name: "Explorador", desc: "Explorou todas as regiões do mapa", unlocked: false, icon: "🗺" },
    { name: "Colecionador", desc: "Adquiriu 10 itens na loja", unlocked: false, icon: "👕" },
    { name: "Socialista", desc: "Adicionou 5 amigos", unlocked: false, icon: "🤝" },
    { name: "Veterano", desc: "Completou 50 missões", unlocked: false, icon: "🎖" },
    { name: "Magnata", desc: "Acumulou $100.000", unlocked: false, icon: "💎" },
  ];

  async function handleSave() {
    setSaving(true);
    try {
      await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, displayName }),
      });
      onUpdate();
      setEditing(false);
    } catch {}
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-cover bg-center opacity-15" style={{ backgroundImage: "url(/images/loading-city.jpg)" }} />
      <div className="absolute inset-0 bg-dark-900/95" />

      <div className="relative z-10 h-full flex flex-col p-6 md:p-12 overflow-y-auto scrollbar-game">
        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <button onClick={onBack} className="text-gold/60 hover:text-gold transition-colors text-2xl">←</button>
          <h1 className="text-3xl font-bold tracking-[0.15em] text-gold">PERFIL</h1>
        </div>

        {/* Profile card */}
        <div className="glass-panel p-8 mb-6 flex flex-col md:flex-row items-start gap-8">
          {/* Avatar */}
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-gold/30 to-gold/10 flex items-center justify-center text-5xl font-bold text-gold border-2 border-gold/30">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-green-500 border-2 border-dark-900 flex items-center justify-center text-xs">
              ✓
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            {editing ? (
              <div className="flex gap-3 mb-3">
                <input value={displayName} onChange={e => setDisplayName(e.target.value)} className="game-input flex-1" />
                <button onClick={handleSave} disabled={saving} className="btn-game px-4 text-sm">
                  {saving ? "..." : "SALVAR"}
                </button>
                <button onClick={() => { setEditing(false); setDisplayName(user.displayName); }} className="text-white/40 hover:text-white px-2">✕</button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-white">{user.displayName}</h2>
                <button onClick={() => setEditing(true)} className="text-gold/40 hover:text-gold text-sm">✏️</button>
              </div>
            )}
            <p className="text-sm text-white/40 mb-3">@{user.username}</p>
            <p className="text-xs text-white/30">{user.email}</p>

            {/* XP Bar */}
            <div className="mt-4 max-w-sm">
              <div className="flex justify-between mb-1">
                <span className="text-xs text-gold/60">Nível {user.level}</span>
                <span className="text-xs text-white/30">{user.experience}/{expForNext} XP</span>
              </div>
              <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-gold/80 to-gold rounded-full transition-all" style={{ width: `${expPercent}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {stats.map(s => (
            <div key={s.label} className="glass-panel p-4 text-center">
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="text-lg font-bold text-white">{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Achievements */}
        <h3 className="text-xl font-bold tracking-wider text-gold/80 mb-4">CONQUISTAS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {achievements.map(a => (
            <div key={a.name} className={`glass-panel p-4 flex items-center gap-4 ${a.unlocked ? "border-gold/30" : "opacity-50"}`}>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${a.unlocked ? "bg-gold/10" : "bg-white/5"}`}>
                {a.icon}
              </div>
              <div>
                <p className={`font-semibold ${a.unlocked ? "text-gold" : "text-white/40"}`}>{a.name}</p>
                <p className="text-xs text-white/30">{a.desc}</p>
              </div>
              {a.unlocked && <span className="ml-auto text-green-400 text-sm">✓</span>}
            </div>
          ))}
        </div>

        {/* Characters */}
        <h3 className="text-xl font-bold tracking-wider text-gold/80 mb-4 mt-8">PERSONAGENS PRINCIPAIS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-panel overflow-hidden">
            <div className="h-48 bg-cover bg-center bg-top" style={{ backgroundImage: "url(/images/jhon-parks.jpg)" }} />
            <div className="p-4">
              <h4 className="text-lg font-bold text-gold">JHON PARKS</h4>
              <p className="text-sm text-white/50 mt-1">Careca, corpo forte, barba curta. Líder natural com um passado marcado por decisões difíceis.</p>
            </div>
          </div>
          <div className="glass-panel overflow-hidden">
            <div className="h-48 bg-cover bg-center bg-top" style={{ backgroundImage: "url(/images/noah.jpg)" }} />
            <div className="p-4">
              <h4 className="text-lg font-bold text-gold">NOAH</h4>
              <p className="text-sm text-white/50 mt-1">Cabelo liso e comprido. Leal, habilidoso e com instinto protetor. Melhor amigo de Jhon.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
