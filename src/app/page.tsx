"use client";

import { useState, useEffect, useCallback } from "react";
import DragonIntro from "@/components/DragonIntro";
import LoadingScreen from "@/components/LoadingScreen";
import LoginScreen from "@/components/LoginScreen";
import MainMenu from "@/components/MainMenu";
import FriendsPanel from "@/components/FriendsPanel";
import ProfilePanel from "@/components/ProfilePanel";
import ShopPanel from "@/components/ShopPanel";
import SettingsPanel from "@/components/SettingsPanel";
import MultiplayerLobby from "@/components/MultiplayerLobby";
import GameWorld from "@/components/GameWorld";
import type { User as FirebaseUser } from "firebase/auth";

export interface GameUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  level: number;
  experience: number;
  money: number;
  totalPlayTime: number;
  reputation: number;
  inventory: unknown[];
  ownedItems: string[];
  equippedItems: Record<string, string>;
  achievements: unknown[];
  settings: Record<string, unknown>;
  characterCustomization: Record<string, unknown>;
  isOnline: boolean;
}

type Screen = "intro" | "loading" | "login" | "menu" | "friends" | "profile" | "shop" | "settings" | "multiplayer" | "game";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [gameUser, setGameUser] = useState<GameUser | null>(null);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);

  const handleIntroComplete = useCallback(() => setScreen("loading"), []);
  const handleLoadingComplete = useCallback(() => setScreen("login"), []);

  const handleLoginSuccess = useCallback(async (fbUser: FirebaseUser, gUser: GameUser) => {
    setFirebaseUser(fbUser);
    setGameUser(gUser);
    setScreen("menu");
  }, []);

  const handleMenuAction = useCallback((action: string) => {
    switch (action) {
      case "play": setScreen("multiplayer"); break;
      case "friends": setScreen("friends"); break;
      case "profile": setScreen("profile"); break;
      case "shop": setScreen("shop"); break;
      case "settings": setScreen("settings"); break;
      case "quit": setScreen("login"); break;
      default: break;
    }
  }, []);

  const handleBack = useCallback(() => setScreen("menu"), []);

  const handleStartGame = useCallback((roomId: string) => {
    setCurrentRoom(roomId);
    setScreen("game");
  }, []);

  const handleExitGame = useCallback(() => {
    setCurrentRoom(null);
    setScreen("menu");
  }, []);

  const refreshUser = useCallback(async () => {
    if (!gameUser) return;
    try {
      const res = await fetch(`/api/users?id=${gameUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setGameUser(data);
      }
    } catch {}
  }, [gameUser]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-dark-900">
      {screen === "intro" && <DragonIntro onComplete={handleIntroComplete} />}
      {screen === "loading" && <LoadingScreen onComplete={handleLoadingComplete} />}
      {screen === "login" && <LoginScreen onSuccess={handleLoginSuccess} />}
      {screen === "menu" && gameUser && <MainMenu user={gameUser} onAction={handleMenuAction} />}
      {screen === "friends" && gameUser && <FriendsPanel user={gameUser} onBack={handleBack} />}
      {screen === "profile" && gameUser && <ProfilePanel user={gameUser} onBack={handleBack} onUpdate={refreshUser} />}
      {screen === "shop" && gameUser && <ShopPanel user={gameUser} onBack={handleBack} onUpdate={refreshUser} />}
      {screen === "settings" && gameUser && <SettingsPanel user={gameUser} onBack={handleBack} />}
      {screen === "multiplayer" && gameUser && <MultiplayerLobby user={gameUser} onBack={handleBack} onStartGame={handleStartGame} />}
      {screen === "game" && gameUser && <GameWorld user={gameUser} roomId={currentRoom} onExit={handleExitGame} />}
    </div>
  );
}
