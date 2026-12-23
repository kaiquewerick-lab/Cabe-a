"use client";

import { useState, useEffect, useCallback } from "react";
import type { GameUser } from "@/app/page";

interface RoomMember {
  id: string;
  userId: string;
  isReady: boolean;
  user: {
    displayName: string;
    username: string;
    level: number;
  };
}

interface Room {
  id: string;
  code: string;
  hostId: string;
  name: string;
  maxPlayers: number;
  currentPlayers: number;
  status: string;
  members: RoomMember[];
}

interface Props {
  user: GameUser;
  onBack: () => void;
  onStartGame: (roomId: string) => void;
}

type Mode = "menu" | "create" | "join" | "lobby";

export default function MultiplayerLobby({ user, onBack, onStartGame }: Props) {
  const [mode, setMode] = useState<Mode>("menu");
  const [roomName, setRoomName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [joinCode, setJoinCode] = useState("");
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const refreshRoom = useCallback(async () => {
    if (!currentRoom) return;
    try {
      const res = await fetch(`/api/rooms?id=${currentRoom.id}`);
      if (res.ok) setCurrentRoom(await res.json());
    } catch {}
  }, [currentRoom]);

  useEffect(() => {
    if (mode === "lobby" && currentRoom) {
      const interval = setInterval(refreshRoom, 3000);
      return () => clearInterval(interval);
    }
  }, [mode, currentRoom, refreshRoom]);

  async function createRoom() {
    if (!roomName.trim()) { setError("Digite um nome para a sala"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostId: user.id, name: roomName, maxPlayers }),
      });
      if (res.ok) {
        const room = await res.json();
        // Fetch full room with members
        const roomRes = await fetch(`/api/rooms?id=${room.id}`);
        if (roomRes.ok) {
          setCurrentRoom(await roomRes.json());
          setMode("lobby");
        }
      }
    } catch { setError("Erro ao criar sala"); }
    setLoading(false);
  }

  async function joinRoom() {
    if (!joinCode.trim()) { setError("Digite o código da sala"); return; }
    setLoading(true);
    setError("");
    try {
      // Find room by code
      const res = await fetch(`/api/rooms?code=${joinCode.toUpperCase()}`);
      if (!res.ok) { setError("Sala não encontrada"); setLoading(false); return; }
      const room = await res.json();

      // Join room
      const joinRes = await fetch("/api/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", roomId: room.id, userId: user.id }),
      });
      if (joinRes.ok) {
        // Refresh room data
        const refreshRes = await fetch(`/api/rooms?id=${room.id}`);
        if (refreshRes.ok) {
          setCurrentRoom(await refreshRes.json());
          setMode("lobby");
        }
      }
    } catch { setError("Erro ao entrar na sala"); }
    setLoading(false);
  }

  async function leaveRoom() {
    if (!currentRoom) return;
    try {
      await fetch("/api/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave", roomId: currentRoom.id, userId: user.id }),
      });
    } catch {}
    setCurrentRoom(null);
    setMode("menu");
  }

  async function startGame() {
    if (!currentRoom) return;
    try {
      await fetch("/api/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", roomId: currentRoom.id, userId: user.id }),
      });
      onStartGame(currentRoom.id);
    } catch {}
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-cover bg-center opacity-15" style={{ backgroundImage: "url(/images/loading-desert.jpg)" }} />
      <div className="absolute inset-0 bg-dark-900/95" />

      <div className="relative z-10 h-full flex flex-col p-6 md:p-12">
        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <button onClick={mode === "lobby" ? leaveRoom : mode === "menu" ? onBack : () => setMode("menu")}
            className="text-gold/60 hover:text-gold transition-colors text-2xl">←</button>
          <h1 className="text-3xl font-bold tracking-[0.15em] text-gold">
            {mode === "menu" ? "JOGAR" : mode === "create" ? "CRIAR SALA" : mode === "join" ? "ENTRAR EM SALA" : "SALA DE ESPERA"}
          </h1>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20">
            {error}
          </div>
        )}

        {mode === "menu" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 max-w-md mx-auto w-full">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🎮</div>
              <h2 className="text-2xl text-white/80 tracking-wider mb-2">MULTIPLAYER</h2>
              <p className="text-sm text-white/40">Crie uma sala privada ou entre com um código</p>
            </div>

            <button onClick={() => setMode("create")} className="btn-game w-full text-center flex items-center justify-center gap-4">
              <span className="text-lg">➕</span>
              <span>CRIAR SALA PRIVADA</span>
            </button>

            <button onClick={() => setMode("join")} className="btn-game w-full text-center flex items-center justify-center gap-4">
              <span className="text-lg">🔑</span>
              <span>ENTRAR COM CÓDIGO</span>
            </button>
          </div>
        )}

        {mode === "create" && (
          <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
            <div className="glass-panel p-8 w-full">
              <h3 className="text-lg text-gold/80 tracking-wider mb-6">CONFIGURAR SALA</h3>

              <div className="mb-4">
                <label className="text-sm text-white/50 mb-2 block">Nome da Sala</label>
                <input value={roomName} onChange={e => setRoomName(e.target.value)}
                  placeholder="Ex: Sala do Jhon" className="game-input w-full" />
              </div>

              <div className="mb-6">
                <label className="text-sm text-white/50 mb-2 block">Máximo de Jogadores: {maxPlayers}</label>
                <input type="range" min="2" max="16" value={maxPlayers}
                  onChange={e => setMaxPlayers(Number(e.target.value))}
                  className="w-full accent-gold" />
              </div>

              <button onClick={createRoom} disabled={loading} className="btn-game w-full text-center disabled:opacity-50">
                {loading ? "CRIANDO..." : "CRIAR SALA"}
              </button>
            </div>
          </div>
        )}

        {mode === "join" && (
          <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
            <div className="glass-panel p-8 w-full">
              <h3 className="text-lg text-gold/80 tracking-wider mb-6">ENTRAR EM SALA</h3>

              <div className="mb-6">
                <label className="text-sm text-white/50 mb-2 block">Código da Sala</label>
                <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Ex: ABC123" className="game-input w-full text-center text-2xl tracking-[0.5em] font-mono"
                  maxLength={6} />
              </div>

              <button onClick={joinRoom} disabled={loading} className="btn-game w-full text-center disabled:opacity-50">
                {loading ? "ENTRANDO..." : "ENTRAR"}
              </button>
            </div>
          </div>
        )}

        {mode === "lobby" && currentRoom && (
          <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
            {/* Room info */}
            <div className="glass-panel p-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl text-white font-bold">{currentRoom.name}</h3>
                  <p className="text-sm text-white/40">Anfitrião: {currentRoom.members.find(m => m.userId === currentRoom.hostId)?.user.displayName || "..."}</p>
                </div>
                <div className="text-right">
                  <div className="glass-panel px-4 py-2 inline-block">
                    <p className="text-xs text-white/40 tracking-wider">CÓDIGO</p>
                    <p className="text-2xl font-mono text-gold tracking-[0.3em]">{currentRoom.code}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/40">
                <span>👥 {currentRoom.members.length}/{currentRoom.maxPlayers} jogadores</span>
                <span className="mx-2">•</span>
                <span className={currentRoom.status === "waiting" ? "text-green-400" : "text-gold"}>
                  {currentRoom.status === "waiting" ? "⏳ Aguardando" : "🎮 Em jogo"}
                </span>
              </div>
            </div>

            {/* Members */}
            <div className="flex-1 overflow-y-auto scrollbar-game space-y-2">
              {currentRoom.members.map((member, i) => (
                <div key={member.id} className="glass-panel p-4 flex items-center gap-4 animate-slideRight" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold text-lg font-bold">
                    {member.user.displayName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">{member.user.displayName}</p>
                    <p className="text-xs text-white/40">@{member.user.username} • Nível {member.user.level}</p>
                  </div>
                  {member.userId === currentRoom.hostId && (
                    <span className="text-xs text-gold tracking-wider px-2 py-1 border border-gold/30 bg-gold/5">ANFITRIÃO</span>
                  )}
                  <div className={`w-3 h-3 rounded-full ${member.isReady ? "bg-green-400" : "bg-yellow-400"}`} />
                </div>
              ))}

              {/* Empty slots */}
              {Array.from({ length: Math.max(0, currentRoom.maxPlayers - currentRoom.members.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="glass-panel p-4 flex items-center gap-4 opacity-30">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-lg">?</div>
                  <p className="text-white/20 text-sm">Aguardando jogador...</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-4 flex gap-3">
              <button onClick={leaveRoom} className="btn-game flex-1 text-center border-red-400/30 text-red-400 hover:bg-red-400/10">
                SAIR DA SALA
              </button>
              {currentRoom.hostId === user.id && (
                <button onClick={startGame} className="btn-game flex-1 text-center animate-pulse-glow">
                  INICIAR JOGO
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
