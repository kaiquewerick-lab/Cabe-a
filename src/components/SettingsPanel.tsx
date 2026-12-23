"use client";

import { useState } from "react";
import type { GameUser } from "@/app/page";

interface Props {
  user: GameUser;
  onBack: () => void;
}

type SettingsTab = "graphics" | "audio" | "controls" | "language";

export default function SettingsPanel({ user, onBack }: Props) {
  const [tab, setTab] = useState<SettingsTab>("graphics");
  const [settings, setSettings] = useState({
    // Graphics
    resolution: "1920x1080",
    quality: "ultra",
    shadows: "high",
    reflections: true,
    postProcessing: true,
    vsync: true,
    fpsLimit: 60,
    renderDistance: 80,
    textureQuality: "high",
    antiAliasing: "TAA",
    // Audio
    masterVolume: 80,
    musicVolume: 60,
    sfxVolume: 100,
    voiceVolume: 80,
    ambientVolume: 70,
    // Controls
    sensitivity: 50,
    invertY: false,
    // Language
    language: "pt-BR",
  });

  const updateSetting = (key: string, value: unknown) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  async function handleSave() {
    try {
      await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, settings }),
      });
    } catch {}
  }

  const tabs: { key: SettingsTab; label: string; icon: string }[] = [
    { key: "graphics", label: "GRÁFICOS", icon: "🖥" },
    { key: "audio", label: "ÁUDIO", icon: "🔊" },
    { key: "controls", label: "CONTROLES", icon: "🎮" },
    { key: "language", label: "IDIOMA", icon: "🌐" },
  ];

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-dark-900" />

      <div className="relative z-10 h-full flex flex-col p-6 md:p-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="text-gold/60 hover:text-gold transition-colors text-2xl">←</button>
            <h1 className="text-3xl font-bold tracking-[0.15em] text-gold">CONFIGURAÇÕES</h1>
          </div>
          <button onClick={handleSave} className="btn-game px-6 text-sm">SALVAR</button>
        </div>

        <div className="flex flex-1 gap-6 overflow-hidden">
          {/* Sidebar */}
          <div className="w-48 flex-shrink-0">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full text-left px-4 py-3 mb-1 flex items-center gap-3 transition-all ${
                  tab === t.key ? "bg-gold/10 text-gold border-l-2 border-gold" : "text-white/40 hover:text-white/60 border-l-2 border-transparent"
                }`}
              >
                <span>{t.icon}</span>
                <span className="text-sm tracking-wider">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 glass-panel p-6 overflow-y-auto scrollbar-game">
            {tab === "graphics" && (
              <div className="space-y-6">
                <h3 className="text-lg text-gold/80 tracking-wider mb-4">CONFIGURAÇÕES GRÁFICAS</h3>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Resolução</label>
                  <select value={settings.resolution} onChange={e => updateSetting("resolution", e.target.value)}
                    className="game-input w-full max-w-sm">
                    <option value="1280x720">1280×720 (HD)</option>
                    <option value="1920x1080">1920×1080 (Full HD)</option>
                    <option value="2560x1440">2560×1440 (QHD)</option>
                    <option value="3840x2160">3840×2160 (4K)</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Qualidade Geral</label>
                  <div className="flex gap-2">
                    {["low", "medium", "high", "ultra"].map(q => (
                      <button key={q} onClick={() => updateSetting("quality", q)}
                        className={`px-4 py-2 text-xs tracking-wider border transition-all ${
                          settings.quality === q ? "border-gold text-gold bg-gold/10" : "border-white/10 text-white/40 hover:text-white/60"
                        }`}>
                        {q.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Sombras</label>
                  <div className="flex gap-2">
                    {["off", "low", "medium", "high"].map(q => (
                      <button key={q} onClick={() => updateSetting("shadows", q)}
                        className={`px-4 py-2 text-xs tracking-wider border transition-all ${
                          settings.shadows === q ? "border-gold text-gold bg-gold/10" : "border-white/10 text-white/40 hover:text-white/60"
                        }`}>
                        {q === "off" ? "DESLIGADO" : q.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Qualidade de Textura</label>
                  <div className="flex gap-2">
                    {["low", "medium", "high"].map(q => (
                      <button key={q} onClick={() => updateSetting("textureQuality", q)}
                        className={`px-4 py-2 text-xs tracking-wider border transition-all ${
                          settings.textureQuality === q ? "border-gold text-gold bg-gold/10" : "border-white/10 text-white/40 hover:text-white/60"
                        }`}>
                        {q.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Anti-Aliasing</label>
                  <select value={settings.antiAliasing} onChange={e => updateSetting("antiAliasing", e.target.value)}
                    className="game-input w-full max-w-sm">
                    <option value="off">Desligado</option>
                    <option value="FXAA">FXAA</option>
                    <option value="TAA">TAA</option>
                    <option value="MSAA">MSAA</option>
                  </select>
                </div>

                <div className="flex items-center justify-between max-w-sm">
                  <span className="text-sm text-white/60">Reflexos</span>
                  <button onClick={() => updateSetting("reflections", !settings.reflections)}
                    className={`w-12 h-6 rounded-full transition-all ${settings.reflections ? "bg-gold" : "bg-white/20"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.reflections ? "translate-x-6" : "translate-x-0.5"}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between max-w-sm">
                  <span className="text-sm text-white/60">Pós-processamento</span>
                  <button onClick={() => updateSetting("postProcessing", !settings.postProcessing)}
                    className={`w-12 h-6 rounded-full transition-all ${settings.postProcessing ? "bg-gold" : "bg-white/20"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.postProcessing ? "translate-x-6" : "translate-x-0.5"}`} />
                  </button>
                </div>

                <div className="flex items-center justify-between max-w-sm">
                  <span className="text-sm text-white/60">V-Sync</span>
                  <button onClick={() => updateSetting("vsync", !settings.vsync)}
                    className={`w-12 h-6 rounded-full transition-all ${settings.vsync ? "bg-gold" : "bg-white/20"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.vsync ? "translate-x-6" : "translate-x-0.5"}`} />
                  </button>
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Distância de Renderização: {settings.renderDistance}%</label>
                  <input type="range" min="20" max="100" value={settings.renderDistance}
                    onChange={e => updateSetting("renderDistance", Number(e.target.value))}
                    className="w-full max-w-sm accent-gold" />
                </div>

                <div>
                  <label className="text-sm text-white/60 mb-2 block">Limite de FPS</label>
                  <select value={settings.fpsLimit} onChange={e => updateSetting("fpsLimit", Number(e.target.value))}
                    className="game-input w-full max-w-sm">
                    <option value={30}>30 FPS</option>
                    <option value={60}>60 FPS</option>
                    <option value={120}>120 FPS</option>
                    <option value={0}>Sem Limite</option>
                  </select>
                </div>
              </div>
            )}

            {tab === "audio" && (
              <div className="space-y-6">
                <h3 className="text-lg text-gold/80 tracking-wider mb-4">CONFIGURAÇÕES DE ÁUDIO</h3>
                {[
                  { key: "masterVolume", label: "Volume Geral" },
                  { key: "musicVolume", label: "Música" },
                  { key: "sfxVolume", label: "Efeitos Sonoros" },
                  { key: "voiceVolume", label: "Vozes" },
                  { key: "ambientVolume", label: "Ambiente" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="text-sm text-white/60 mb-2 flex justify-between max-w-sm">
                      <span>{label}</span>
                      <span className="text-gold/60">{(settings as unknown as Record<string, number>)[key]}%</span>
                    </label>
                    <input type="range" min="0" max="100" value={(settings as unknown as Record<string, number>)[key]}
                      onChange={e => updateSetting(key, Number(e.target.value))}
                      className="w-full max-w-sm accent-gold" />
                  </div>
                ))}
              </div>
            )}

            {tab === "controls" && (
              <div className="space-y-6">
                <h3 className="text-lg text-gold/80 tracking-wider mb-4">CONTROLES</h3>
                <div>
                  <label className="text-sm text-white/60 mb-2 flex justify-between max-w-sm">
                    <span>Sensibilidade</span>
                    <span className="text-gold/60">{settings.sensitivity}%</span>
                  </label>
                  <input type="range" min="1" max="100" value={settings.sensitivity}
                    onChange={e => updateSetting("sensitivity", Number(e.target.value))}
                    className="w-full max-w-sm accent-gold" />
                </div>
                <div className="flex items-center justify-between max-w-sm">
                  <span className="text-sm text-white/60">Inverter Eixo Y</span>
                  <button onClick={() => updateSetting("invertY", !settings.invertY)}
                    className={`w-12 h-6 rounded-full transition-all ${settings.invertY ? "bg-gold" : "bg-white/20"}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.invertY ? "translate-x-6" : "translate-x-0.5"}`} />
                  </button>
                </div>

                <div className="mt-8">
                  <h4 className="text-sm text-gold/60 tracking-wider mb-4">MAPEAMENTO DE TECLAS</h4>
                  <div className="space-y-2 max-w-sm">
                    {[
                      { action: "Mover para frente", key: "W" },
                      { action: "Mover para trás", key: "S" },
                      { action: "Mover para esquerda", key: "A" },
                      { action: "Mover para direita", key: "D" },
                      { action: "Correr", key: "SHIFT" },
                      { action: "Pular", key: "ESPAÇO" },
                      { action: "Interagir", key: "E" },
                      { action: "Inventário", key: "TAB" },
                      { action: "Mapa", key: "M" },
                      { action: "Entrar/Sair veículo", key: "F" },
                    ].map(({ action, key }) => (
                      <div key={action} className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-sm text-white/60">{action}</span>
                        <span className="px-3 py-1 bg-dark-700 text-gold text-xs tracking-wider border border-gold/20">
                          {key}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "language" && (
              <div className="space-y-6">
                <h3 className="text-lg text-gold/80 tracking-wider mb-4">IDIOMA</h3>
                <div className="space-y-2 max-w-sm">
                  {[
                    { code: "pt-BR", label: "Português (Brasil)", flag: "🇧🇷" },
                    { code: "en-US", label: "English (US)", flag: "🇺🇸" },
                    { code: "es-ES", label: "Español", flag: "🇪🇸" },
                    { code: "es-CL", label: "Español (Chile)", flag: "🇨🇱" },
                  ].map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => updateSetting("language", lang.code)}
                      className={`w-full px-4 py-3 flex items-center gap-3 transition-all border ${
                        settings.language === lang.code ? "border-gold text-gold bg-gold/5" : "border-white/10 text-white/60 hover:border-white/20"
                      }`}
                    >
                      <span className="text-xl">{lang.flag}</span>
                      <span className="text-sm tracking-wider">{lang.label}</span>
                      {settings.language === lang.code && <span className="ml-auto text-gold">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
