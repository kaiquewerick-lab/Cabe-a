"use client";

import { useState, useEffect } from "react";
import type { GameUser } from "@/app/page";

interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl: string | null;
  rarity: string;
}

interface Props {
  user: GameUser;
  onBack: () => void;
  onUpdate: () => void;
}

const categoryLabels: Record<string, string> = {
  all: "TODOS",
  clothing: "ROUPAS",
  accessory: "ACESSÓRIOS",
  hair: "CABELOS",
  vehicle_skin: "VEÍCULOS",
};

const rarityColors: Record<string, string> = {
  common: "text-gray-400 border-gray-400/30",
  rare: "text-blue-400 border-blue-400/30",
  epic: "text-purple-400 border-purple-400/30",
  legendary: "text-gold border-gold/30",
};

const rarityBg: Record<string, string> = {
  common: "bg-gray-400/5",
  rare: "bg-blue-400/5",
  epic: "bg-purple-400/5",
  legendary: "bg-gold/5",
};

export default function ShopPanel({ user, onBack, onUpdate }: Props) {
  const [items, setItems] = useState<ShopItem[]>([]);
  const [category, setCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/shop").then(r => r.json()).then(setItems).catch(() => {});
  }, []);

  const filtered = category === "all" ? items : items.filter(i => i.category === category);
  const owned = new Set(user.ownedItems as string[]);

  async function handleBuy(item: ShopItem) {
    if (owned.has(item.id)) { setMessage("Você já possui este item"); return; }
    if (user.money < item.price) { setMessage("Dinheiro insuficiente"); return; }

    setBuying(true);
    setMessage("");
    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, itemId: item.id }),
      });
      if (res.ok) {
        setMessage("Item adquirido com sucesso!");
        onUpdate();
      } else {
        const data = await res.json();
        setMessage(data.error || "Erro ao comprar");
      }
    } catch { setMessage("Erro de conexão"); }
    setBuying(false);
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-dark-900" />

      <div className="relative z-10 h-full flex flex-col p-6 md:p-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="text-gold/60 hover:text-gold transition-colors text-2xl">←</button>
            <h1 className="text-3xl font-bold tracking-[0.15em] text-gold">LOJA</h1>
          </div>
          <div className="glass-panel px-4 py-2">
            <span className="text-gold text-lg font-bold">💰 ${user.money.toLocaleString()}</span>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-1 mb-6 overflow-x-auto">
          {Object.entries(categoryLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`px-5 py-2 text-xs tracking-wider whitespace-nowrap transition-all border-b-2 ${
                category === key ? "border-gold text-gold bg-gold/5" : "border-transparent text-white/40 hover:text-white/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {message && (
          <div className={`mb-4 px-4 py-2 text-sm ${message.includes("sucesso") ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"} border border-current/20`}>
            {message}
          </div>
        )}

        {/* Grid */}
        <div className="flex-1 overflow-y-auto scrollbar-game">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(item => {
              const isOwned = owned.has(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`glass-panel p-4 text-left transition-all hover:border-gold/30 ${
                    selectedItem?.id === item.id ? "border-gold/50" : ""
                  } ${rarityBg[item.rarity] || ""}`}
                >
                  <div className="text-4xl mb-3 text-center">{item.imageUrl || "📦"}</div>
                  <h3 className="text-sm font-semibold text-white/90 mb-1">{item.name}</h3>
                  <p className="text-xs text-white/40 mb-2 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs tracking-wider uppercase ${rarityColors[item.rarity] || "text-white/40"}`}>
                      {item.rarity}
                    </span>
                    {isOwned ? (
                      <span className="text-xs text-green-400">✓ ADQUIRIDO</span>
                    ) : (
                      <span className="text-sm text-gold font-bold">${item.price.toLocaleString()}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected item detail */}
        {selectedItem && (
          <div className="glass-panel p-6 mt-4 flex items-center gap-6">
            <div className="text-5xl">{selectedItem.imageUrl || "📦"}</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white">{selectedItem.name}</h3>
              <p className="text-sm text-white/50">{selectedItem.description}</p>
              <p className={`text-xs mt-1 tracking-wider uppercase ${rarityColors[selectedItem.rarity]}`}>
                {selectedItem.rarity}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl text-gold font-bold mb-2">${selectedItem.price.toLocaleString()}</p>
              {owned.has(selectedItem.id) ? (
                <span className="text-green-400 text-sm tracking-wider">JÁ ADQUIRIDO</span>
              ) : (
                <button
                  onClick={() => handleBuy(selectedItem)}
                  disabled={buying || user.money < selectedItem.price}
                  className="btn-game px-6 text-sm disabled:opacity-50"
                >
                  {buying ? "COMPRANDO..." : "COMPRAR"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
