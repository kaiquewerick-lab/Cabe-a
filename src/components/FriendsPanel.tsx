"use client";

import { useState, useEffect, useCallback } from "react";
import type { GameUser } from "@/app/page";

interface Props {
  user: GameUser;
  onBack: () => void;
}

interface FriendData {
  id: string;
  username: string;
  displayName: string;
  level: number;
  isOnline: boolean;
  friendshipId?: string;
}

export default function FriendsPanel({ user, onBack }: Props) {
  const [tab, setTab] = useState<"friends" | "pending" | "search">("friends");
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [pending, setPending] = useState<FriendData[]>([]);
  const [searchResults, setSearchResults] = useState<FriendData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const loadFriends = useCallback(async () => {
    try {
      const res = await fetch(`/api/friends?userId=${user.id}&status=accepted`);
      if (res.ok) setFriends(await res.json());
    } catch {}
  }, [user.id]);

  const loadPending = useCallback(async () => {
    try {
      const res = await fetch(`/api/friends?userId=${user.id}&status=pending`);
      if (res.ok) setPending(await res.json());
    } catch {}
  }, [user.id]);

  useEffect(() => {
    loadFriends();
    loadPending();
  }, [loadFriends, loadPending]);

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users?search=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const results = await res.json();
        setSearchResults(results.filter((r: FriendData) => r.id !== user.id));
      }
    } catch {}
    setLoading(false);
  }

  async function sendRequest(friendId: string) {
    try {
      await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, friendId }),
      });
      loadPending();
    } catch {}
  }

  async function acceptRequest(friendshipId: string) {
    try {
      await fetch("/api/friends", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendshipId, status: "accepted" }),
      });
      loadFriends();
      loadPending();
    } catch {}
  }

  async function removeFriend(friendshipId: string) {
    try {
      await fetch(`/api/friends?id=${friendshipId}`, { method: "DELETE" });
      loadFriends();
    } catch {}
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url(/images/city-bg.jpg)" }} />
      <div className="absolute inset-0 bg-dark-900/95" />

      <div className="relative z-10 h-full flex flex-col p-6 md:p-12">
        {/* Header */}
        <div className="flex items-center gap-6 mb-8">
          <button onClick={onBack} className="text-gold/60 hover:text-gold transition-colors text-2xl">←</button>
          <h1 className="text-3xl font-bold tracking-[0.15em] text-gold">AMIGOS</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6">
          {(["friends", "pending", "search"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-2 text-sm tracking-wider transition-all border-b-2 ${
                tab === t ? "border-gold text-gold bg-gold/5" : "border-transparent text-white/40 hover:text-white/60"
              }`}
            >
              {t === "friends" ? `AMIGOS (${friends.length})` : t === "pending" ? `PENDENTES (${pending.length})` : "BUSCAR"}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-game">
          {tab === "search" && (
            <div className="mb-6 flex gap-3">
              <input
                type="text"
                placeholder="Buscar por nome de usuário..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                className="game-input flex-1"
              />
              <button onClick={handleSearch} disabled={loading} className="btn-game px-6">
                {loading ? "..." : "BUSCAR"}
              </button>
            </div>
          )}

          {tab === "friends" && friends.map(friend => (
            <div key={friend.id} className="glass-panel p-4 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${friend.isOnline ? "bg-green-500/20 text-green-400" : "bg-white/10 text-white/40"}`}>
                  {friend.displayName.charAt(0)}
                </div>
                <div>
                  <p className="text-white/90">{friend.displayName}</p>
                  <p className="text-xs text-white/40">@{friend.username} • Nível {friend.level}</p>
                </div>
                <div className={`w-2 h-2 rounded-full ml-2 ${friend.isOnline ? "bg-green-400" : "bg-white/20"}`} />
              </div>
              <button onClick={() => friend.friendshipId && removeFriend(friend.friendshipId)} className="text-xs text-red-400/50 hover:text-red-400 tracking-wider">
                REMOVER
              </button>
            </div>
          ))}

          {tab === "pending" && pending.map(p => (
            <div key={p.id} className="glass-panel p-4 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold text-lg font-bold">
                  {p.displayName.charAt(0)}
                </div>
                <div>
                  <p className="text-white/90">{p.displayName}</p>
                  <p className="text-xs text-white/40">@{p.username}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => p.friendshipId && acceptRequest(p.friendshipId)} className="text-xs text-green-400 tracking-wider px-3 py-1 border border-green-400/30 hover:bg-green-400/10">
                  ACEITAR
                </button>
              </div>
            </div>
          ))}

          {tab === "search" && searchResults.map(r => (
            <div key={r.id} className="glass-panel p-4 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 text-lg font-bold">
                  {r.displayName.charAt(0)}
                </div>
                <div>
                  <p className="text-white/90">{r.displayName}</p>
                  <p className="text-xs text-white/40">@{r.username} • Nível {r.level}</p>
                </div>
              </div>
              <button onClick={() => sendRequest(r.id)} className="text-xs text-gold tracking-wider px-3 py-1 border border-gold/30 hover:bg-gold/10">
                ADICIONAR
              </button>
            </div>
          ))}

          {tab === "friends" && friends.length === 0 && (
            <div className="text-center text-white/30 mt-20">
              <p className="text-4xl mb-4">👥</p>
              <p>Nenhum amigo adicionado ainda</p>
              <p className="text-sm mt-2">Use a aba Buscar para encontrar jogadores</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
