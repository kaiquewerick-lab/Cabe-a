"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { GameUser } from "@/app/page";

interface Props {
  user: GameUser;
  roomId: string | null;
  onExit: () => void;
}

interface Position {
  x: number;
  y: number;
}

type TimeOfDay = "dawn" | "morning" | "afternoon" | "sunset" | "night";

const TIME_CYCLE: { name: TimeOfDay; label: string; sky: string; light: string; duration: number }[] = [
  { name: "dawn", label: "Madrugada", sky: "from-indigo-900 via-purple-900 to-orange-900", light: "rgba(255,180,100,0.3)", duration: 60 },
  { name: "morning", label: "Manhã", sky: "from-blue-400 via-blue-300 to-yellow-200", light: "rgba(255,255,200,0.6)", duration: 120 },
  { name: "afternoon", label: "Tarde", sky: "from-blue-500 via-blue-400 to-blue-300", light: "rgba(255,255,240,0.5)", duration: 120 },
  { name: "sunset", label: "Pôr do Sol", sky: "from-orange-500 via-red-500 to-purple-800", light: "rgba(255,150,50,0.4)", duration: 60 },
  { name: "night", label: "Noite", sky: "from-gray-900 via-blue-950 to-black", light: "rgba(50,50,100,0.2)", duration: 120 },
];

const WEATHER_TYPES = ["clear", "cloudy", "rain", "fog"] as const;

const MAP_LOCATIONS = [
  { name: "Centro Comercial", x: 50, y: 40, icon: "🏢", type: "commercial" },
  { name: "Porto Marítimo", x: 80, y: 70, icon: "⚓", type: "industrial" },
  { name: "Bairro Residencial", x: 25, y: 35, icon: "🏘", type: "residential" },
  { name: "Montanhas", x: 15, y: 15, icon: "🏔", type: "nature" },
  { name: "Deserto de Atacama", x: 85, y: 20, icon: "🏜", type: "desert" },
  { name: "Posto de Combustível", x: 60, y: 55, icon: "⛽", type: "service" },
  { name: "Delegacia", x: 45, y: 50, icon: "🏛", type: "service" },
  { name: "Hospital", x: 35, y: 60, icon: "🏥", type: "service" },
  { name: "Oficina", x: 70, y: 45, icon: "🔧", type: "service" },
  { name: "Área Industrial", x: 75, y: 60, icon: "🏭", type: "industrial" },
  { name: "Mansão do Prefeito", x: 20, y: 70, icon: "🏰", type: "special" },
  { name: "Aeroporto", x: 90, y: 50, icon: "✈️", type: "transport" },
  { name: "Garagem", x: 55, y: 45, icon: "🅿️", type: "service" },
  { name: "Restaurante", x: 48, y: 38, icon: "🍽", type: "commercial" },
  { name: "Base Secreta", x: 10, y: 85, icon: "🔒", type: "special" },
];

const VEHICLES = [
  { name: "Sedan Clássico", speed: 60, icon: "🚗" },
  { name: "Esportivo GT", speed: 120, icon: "🏎" },
  { name: "Caminhonete", speed: 50, icon: "🛻" },
  { name: "Motocicleta", speed: 90, icon: "🏍" },
  { name: "SUV Blindado", speed: 70, icon: "🚙" },
];

const MISSIONS = [
  { name: "Recuperar carga no porto", reward: 2000, difficulty: "Fácil", icon: "📦" },
  { name: "Infiltração na área industrial", reward: 5000, difficulty: "Médio", icon: "🔍" },
  { name: "Transporte VIP", reward: 3500, difficulty: "Médio", icon: "🚐" },
  { name: "Operação no aeroporto", reward: 8000, difficulty: "Difícil", icon: "✈️" },
  { name: "Fuga estratégica", reward: 10000, difficulty: "Difícil", icon: "💨" },
];

export default function GameWorld({ user, roomId, onExit }: Props) {
  const [playerPos, setPlayerPos] = useState<Position>({ x: 50, y: 50 });
  const [timeIndex, setTimeIndex] = useState(1);
  const [weatherIndex, setWeatherIndex] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showMissions, setShowMissions] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [inVehicle, setInVehicle] = useState<number | null>(null);
  const [nearLocation, setNearLocation] = useState<string | null>(null);
  const [notification, setNotification] = useState("");
  const [chatMessages, setChatMessages] = useState<{ user: string; msg: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const keysRef = useRef<Set<string>>(new Set());
  const animFrameRef = useRef<number>(0);

  const timeOfDay = TIME_CYCLE[timeIndex];
  const weather = WEATHER_TYPES[weatherIndex];

  // Time cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeIndex(i => (i + 1) % TIME_CYCLE.length);
    }, 60000); // 1 minute per time period
    return () => clearInterval(interval);
  }, []);

  // Weather changes
  useEffect(() => {
    const interval = setInterval(() => {
      setWeatherIndex(Math.floor(Math.random() * WEATHER_TYPES.length));
    }, 120000);
    return () => clearInterval(interval);
  }, []);

  // Check nearby locations
  useEffect(() => {
    const nearby = MAP_LOCATIONS.find(loc => {
      const dist = Math.sqrt(Math.pow(loc.x - playerPos.x, 2) + Math.pow(loc.y - playerPos.y, 2));
      return dist < 5;
    });
    setNearLocation(nearby ? nearby.name : null);
  }, [playerPos]);

  // Keyboard controls
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      keysRef.current.add(e.key.toLowerCase());

      if (e.key === "Escape") setShowPause(p => !p);
      if (e.key.toLowerCase() === "m") setShowMap(p => !p);
      if (e.key === "Tab") { e.preventDefault(); setShowInventory(p => !p); }
      if (e.key.toLowerCase() === "t") setShowChat(p => !p);
      if (e.key.toLowerCase() === "j") setShowMissions(p => !p);
      if (e.key.toLowerCase() === "f") {
        if (inVehicle !== null) {
          setInVehicle(null);
          showNotification("Saiu do veículo");
        } else {
          const vehicleIdx = Math.floor(Math.random() * VEHICLES.length);
          setInVehicle(vehicleIdx);
          showNotification(`Entrou no ${VEHICLES[vehicleIdx].name}`);
        }
      }
    }
    function handleKeyUp(e: KeyboardEvent) {
      keysRef.current.delete(e.key.toLowerCase());
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => { window.removeEventListener("keydown", handleKeyDown); window.removeEventListener("keyup", handleKeyUp); };
  }, [inVehicle]);

  // Movement loop
  useEffect(() => {
    function gameLoop() {
      const keys = keysRef.current;
      const speed = inVehicle !== null ? VEHICLES[inVehicle].speed / 600 : 0.15;
      const shift = keys.has("shift") ? 1.8 : 1;

      setPlayerPos(prev => {
        let { x, y } = prev;
        if (keys.has("w") || keys.has("arrowup")) y = Math.max(2, y - speed * shift);
        if (keys.has("s") || keys.has("arrowdown")) y = Math.min(98, y + speed * shift);
        if (keys.has("a") || keys.has("arrowleft")) x = Math.max(2, x - speed * shift);
        if (keys.has("d") || keys.has("arrowright")) x = Math.min(98, x + speed * shift);
        return { x, y };
      });

      animFrameRef.current = requestAnimationFrame(gameLoop);
    }
    animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [inVehicle]);

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  }, []);

  function sendChat() {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev.slice(-20), { user: user.displayName, msg: chatInput }]);
    setChatInput("");
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Sky */}
      <div className={`absolute inset-0 bg-gradient-to-b ${timeOfDay.sky} transition-all duration-[5000ms]`} />

      {/* Stars at night */}
      {timeOfDay.name === "night" && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div key={i} className="absolute w-[2px] h-[2px] bg-white rounded-full animate-pulse"
              style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 50}%`, animationDelay: `${Math.random() * 3}s`, opacity: Math.random() * 0.8 + 0.2 }} />
          ))}
          <div className="absolute top-[10%] right-[20%] w-16 h-16 rounded-full bg-yellow-100/20 shadow-[0_0_40px_rgba(255,255,200,0.3)]" />
        </div>
      )}

      {/* Weather effects */}
      {weather === "rain" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 100 }).map((_, i) => (
            <div key={i} className="absolute w-[1px] bg-blue-200/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                height: `${20 + Math.random() * 30}px`,
                animation: `rainfall ${0.3 + Math.random() * 0.4}s linear infinite`,
                animationDelay: `${Math.random() * 0.5}s`,
              }} />
          ))}
        </div>
      )}

      {weather === "fog" && (
        <div className="absolute inset-0 bg-gray-400/20 pointer-events-none" />
      )}

      {/* Ground / City */}
      <div className="absolute bottom-0 left-0 right-0 h-[60%]">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-gray-700/50" />

        {/* Buildings silhouette */}
        <div className="absolute bottom-0 left-0 right-0 h-full flex items-end pointer-events-none">
          {Array.from({ length: 30 }).map((_, i) => {
            const h = 15 + Math.random() * 45;
            const w = 2 + Math.random() * 4;
            return (
              <div key={i} className="relative flex-shrink-0" style={{ width: `${w}%`, height: `${h}%`, marginLeft: `${Math.random() * 0.5}%` }}>
                <div className={`absolute inset-0 ${timeOfDay.name === "night" ? "bg-gray-800" : "bg-gray-600/80"} border-t border-x border-gray-500/20`}>
                  {/* Windows */}
                  {timeOfDay.name === "night" && Array.from({ length: Math.floor(h / 5) }).map((_, j) => (
                    <div key={j} className="flex gap-[2px] p-[2px]" style={{ marginTop: `${j * 12}%` }}>
                      {Array.from({ length: Math.floor(w) }).map((_, k) => (
                        <div key={k} className="flex-1 h-[3px]" style={{ background: Math.random() > 0.4 ? "rgba(255,220,100,0.6)" : "transparent" }} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Road */}
        <div className="absolute bottom-[20%] left-0 right-0 h-[2px] bg-gray-500/30" />
        <div className="absolute bottom-[40%] left-0 right-0 h-[2px] bg-gray-500/20" />

        {/* Map locations */}
        {MAP_LOCATIONS.map(loc => (
          <div key={loc.name} className="absolute transform -translate-x-1/2 -translate-y-1/2 text-center cursor-pointer group"
            style={{ left: `${loc.x}%`, top: `${loc.y}%` }}>
            <div className="text-xl group-hover:scale-125 transition-transform">{loc.icon}</div>
            <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap">
              <div className="bg-black/80 px-2 py-1 text-xs text-white/80 rounded">{loc.name}</div>
            </div>
          </div>
        ))}

        {/* NPC pedestrians */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={`npc-${i}`} className="absolute text-sm"
            style={{
              left: `${10 + i * 10 + Math.sin(Date.now() / 2000 + i) * 3}%`,
              bottom: `${15 + Math.random() * 30}%`,
              animation: `float ${4 + i}s ease infinite`,
            }}>
            {["🚶", "🚶‍♂️", "🚶‍♀️", "🧑", "👩", "👨", "🧑‍💼", "👷"][i % 8]}
          </div>
        ))}

        {/* NPC vehicles */}
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`car-${i}`} className="absolute text-lg"
            style={{
              left: `${(Date.now() / 50 + i * 200) % 1000 / 10}%`,
              bottom: `${18 + i * 8}%`,
            }}>
            {["🚗", "🚕", "🚙", "🚐"][i]}
          </div>
        ))}
      </div>

      {/* Player */}
      <div className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-100"
        style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}>
        <div className="relative">
          <div className="text-3xl">{inVehicle !== null ? VEHICLES[inVehicle].icon : "🧑"}</div>
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="bg-black/60 px-2 py-0.5 text-[10px] text-gold rounded">{user.displayName}</span>
          </div>
          {/* Player indicator */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-1 bg-gold/40 rounded-full blur-sm" />
        </div>
      </div>

      {/* HUD */}
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-3 md:p-4 flex items-start justify-between z-30">
        {/* Left HUD */}
        <div className="space-y-2">
          <div className="glass-panel px-3 py-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold text-sm font-bold">
              {user.displayName.charAt(0)}
            </div>
            <div>
              <p className="text-xs text-white/80 font-semibold">{user.displayName}</p>
              <p className="text-[10px] text-gold/50">Nível {user.level}</p>
            </div>
          </div>
          <div className="glass-panel px-3 py-1 text-xs text-gold/60">
            💰 ${user.money.toLocaleString()}
          </div>
        </div>

        {/* Center - time & weather */}
        <div className="glass-panel px-4 py-2 text-center">
          <p className="text-xs text-gold/80">{timeOfDay.label}</p>
          <p className="text-[10px] text-white/40">
            {weather === "clear" ? "☀️ Limpo" : weather === "cloudy" ? "☁️ Nublado" : weather === "rain" ? "🌧 Chuva" : "🌫 Neblina"}
          </p>
        </div>

        {/* Right HUD */}
        <div className="flex gap-2">
          {roomId && <div className="glass-panel px-3 py-2 text-xs text-green-400">🌐 Online</div>}
          <button onClick={() => setShowPause(true)} className="glass-panel px-3 py-2 text-white/60 hover:text-white text-sm">☰</button>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 z-30">
        <div className="flex items-end justify-between">
          {/* Left - quick actions */}
          <div className="flex gap-2">
            <button onClick={() => setShowMap(p => !p)} className="glass-panel w-10 h-10 flex items-center justify-center text-lg hover:bg-gold/10" title="Mapa (M)">🗺</button>
            <button onClick={() => setShowInventory(p => !p)} className="glass-panel w-10 h-10 flex items-center justify-center text-lg hover:bg-gold/10" title="Inventário (TAB)">🎒</button>
            <button onClick={() => setShowMissions(p => !p)} className="glass-panel w-10 h-10 flex items-center justify-center text-lg hover:bg-gold/10" title="Missões (J)">📋</button>
            <button onClick={() => setShowChat(p => !p)} className="glass-panel w-10 h-10 flex items-center justify-center text-lg hover:bg-gold/10" title="Chat (T)">💬</button>
          </div>

          {/* Center - location / vehicle info */}
          <div className="text-center">
            {nearLocation && (
              <div className="glass-panel px-4 py-2 mb-2 animate-fadeIn">
                <p className="text-sm text-gold">📍 {nearLocation}</p>
                <p className="text-[10px] text-white/40">Pressione E para interagir</p>
              </div>
            )}
            {inVehicle !== null && (
              <div className="glass-panel px-4 py-2">
                <p className="text-xs text-white/60">{VEHICLES[inVehicle].icon} {VEHICLES[inVehicle].name}</p>
                <p className="text-[10px] text-white/30">F para sair • Velocidade: {VEHICLES[inVehicle].speed} km/h</p>
              </div>
            )}
          </div>

          {/* Right - mobile controls */}
          <div className="flex flex-col items-center gap-1 md:hidden">
            <button className="glass-panel w-12 h-12 flex items-center justify-center text-xl active:bg-gold/20"
              onTouchStart={() => keysRef.current.add("w")} onTouchEnd={() => keysRef.current.delete("w")}>↑</button>
            <div className="flex gap-1">
              <button className="glass-panel w-12 h-12 flex items-center justify-center text-xl active:bg-gold/20"
                onTouchStart={() => keysRef.current.add("a")} onTouchEnd={() => keysRef.current.delete("a")}>←</button>
              <button className="glass-panel w-12 h-12 flex items-center justify-center text-xl active:bg-gold/20"
                onTouchStart={() => keysRef.current.add("s")} onTouchEnd={() => keysRef.current.delete("s")}>↓</button>
              <button className="glass-panel w-12 h-12 flex items-center justify-center text-xl active:bg-gold/20"
                onTouchStart={() => keysRef.current.add("d")} onTouchEnd={() => keysRef.current.delete("d")}>→</button>
            </div>
            <div className="flex gap-1 mt-1">
              <button className="glass-panel px-3 py-2 text-xs active:bg-gold/20"
                onTouchStart={() => keysRef.current.add("shift")} onTouchEnd={() => keysRef.current.delete("shift")}>🏃</button>
              <button className="glass-panel px-3 py-2 text-xs active:bg-gold/20"
                onClick={() => {
                  if (inVehicle !== null) { setInVehicle(null); showNotification("Saiu do veículo"); }
                  else { const v = Math.floor(Math.random() * VEHICLES.length); setInVehicle(v); showNotification(`Entrou no ${VEHICLES[v].name}`); }
                }}>🚗</button>
            </div>
          </div>

          {/* Keyboard hints (desktop) */}
          <div className="hidden md:block text-right">
            <p className="text-[10px] text-white/20">WASD para mover • SHIFT correr • F veículo</p>
            <p className="text-[10px] text-white/20">M mapa • TAB inventário • J missões • T chat</p>
          </div>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 glass-panel px-6 py-3 animate-slideUp">
          <p className="text-sm text-gold">{notification}</p>
        </div>
      )}

      {/* Chat overlay */}
      {showChat && (
        <div className="absolute bottom-16 left-3 md:left-4 w-80 z-30 glass-panel p-3">
          <div className="h-32 overflow-y-auto scrollbar-game mb-2 space-y-1">
            {chatMessages.length === 0 && <p className="text-xs text-white/20">Nenhuma mensagem ainda...</p>}
            {chatMessages.map((msg, i) => (
              <p key={i} className="text-xs"><span className="text-gold/80">{msg.user}:</span> <span className="text-white/60">{msg.msg}</span></p>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendChat()}
              className="game-input flex-1 text-xs py-1" placeholder="Mensagem..." />
            <button onClick={sendChat} className="text-gold/60 hover:text-gold text-xs px-2">↵</button>
          </div>
        </div>
      )}

      {/* Map overlay */}
      {showMap && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70" onClick={() => setShowMap(false)}>
          <div className="glass-panel p-6 w-[90%] max-w-2xl max-h-[80vh]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl text-gold tracking-wider">MAPA — CHILE</h2>
              <button onClick={() => setShowMap(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div className="relative w-full aspect-[4/3] bg-dark-700 rounded overflow-hidden">
              {/* Map grid */}
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(rgba(201,168,76,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.3) 1px, transparent 1px)", backgroundSize: "10% 10%" }} />

              {/* Regions */}
              <div className="absolute top-[5%] left-[5%] w-[25%] h-[30%] border border-green-400/20 rounded bg-green-400/5">
                <span className="text-[8px] text-green-400/50 p-1">Montanhas</span>
              </div>
              <div className="absolute top-[10%] right-[5%] w-[20%] h-[25%] border border-yellow-600/20 rounded bg-yellow-600/5">
                <span className="text-[8px] text-yellow-600/50 p-1">Deserto</span>
              </div>
              <div className="absolute top-[30%] left-[25%] w-[40%] h-[35%] border border-blue-400/20 rounded bg-blue-400/5">
                <span className="text-[8px] text-blue-400/50 p-1">Centro Urbano</span>
              </div>
              <div className="absolute bottom-[10%] right-[10%] w-[25%] h-[25%] border border-gray-400/20 rounded bg-gray-400/5">
                <span className="text-[8px] text-gray-400/50 p-1">Área Industrial</span>
              </div>

              {/* Locations */}
              {MAP_LOCATIONS.map(loc => (
                <div key={loc.name} className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                  style={{ left: `${loc.x}%`, top: `${loc.y}%` }}>
                  <div className="text-sm group-hover:scale-150 transition-transform">{loc.icon}</div>
                  <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1">
                    <div className="bg-black/90 px-2 py-1 text-[10px] text-white whitespace-nowrap rounded">{loc.name}</div>
                  </div>
                </div>
              ))}

              {/* Player position */}
              <div className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}>
                <div className="w-4 h-4 bg-gold rounded-full border-2 border-white animate-pulse shadow-[0_0_10px_rgba(201,168,76,0.8)]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory overlay */}
      {showInventory && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70" onClick={() => setShowInventory(false)}>
          <div className="glass-panel p-6 w-[90%] max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl text-gold tracking-wider">INVENTÁRIO</h2>
              <button onClick={() => setShowInventory(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div className="grid grid-cols-5 gap-2 mb-4">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="aspect-square bg-dark-700 border border-white/5 flex items-center justify-center text-2xl hover:border-gold/30 cursor-pointer transition-colors">
                  {i === 0 ? "🔑" : i === 1 ? "📱" : i === 2 ? "💊" : ""}
                </div>
              ))}
            </div>
            <div className="text-xs text-white/30 text-center">Itens adquiridos na loja aparecerão aqui</div>
          </div>
        </div>
      )}

      {/* Missions overlay */}
      {showMissions && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70" onClick={() => setShowMissions(false)}>
          <div className="glass-panel p-6 w-[90%] max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl text-gold tracking-wider">MISSÕES</h2>
              <button onClick={() => setShowMissions(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div className="space-y-3">
              {MISSIONS.map(mission => (
                <div key={mission.name} className="glass-panel p-4 flex items-center gap-4 hover:border-gold/30 cursor-pointer transition-all">
                  <span className="text-2xl">{mission.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm text-white/90">{mission.name}</p>
                    <p className={`text-xs ${mission.difficulty === "Fácil" ? "text-green-400" : mission.difficulty === "Médio" ? "text-yellow-400" : "text-red-400"}`}>
                      {mission.difficulty}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gold font-bold">${mission.reward.toLocaleString()}</p>
                    <p className="text-[10px] text-white/30">Recompensa</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pause menu */}
      {showPause && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="glass-panel p-8 w-80 text-center animate-slideUp">
            <h2 className="text-2xl text-gold tracking-wider mb-6">PAUSA</h2>
            <div className="space-y-2">
              <button onClick={() => setShowPause(false)} className="btn-game w-full text-center">CONTINUAR</button>
              <button onClick={() => { setShowPause(false); setShowMap(true); }} className="btn-game w-full text-center">MAPA</button>
              <button onClick={() => { setShowPause(false); setShowInventory(true); }} className="btn-game w-full text-center">INVENTÁRIO</button>
              <button onClick={onExit} className="btn-game w-full text-center border-red-400/30 text-red-400 hover:bg-red-400/10">
                SAIR DO JOGO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rain CSS */}
      <style>{`
        @keyframes rainfall {
          from { transform: translateY(-100%); }
          to { transform: translateY(calc(100vh + 100%)); }
        }
      `}</style>
    </div>
  );
}
