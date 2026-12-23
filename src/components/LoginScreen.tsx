"use client";

import { useState } from "react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import type { GameUser } from "@/app/page";

interface Props {
  onSuccess: (fbUser: FirebaseUser, gameUser: GameUser) => void;
}

type Mode = "login" | "register" | "reset";

export default function LoginScreen({ onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function syncUser(fbUser: FirebaseUser, uname?: string) {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: fbUser.uid,
        email: fbUser.email || "",
        username: uname || fbUser.displayName?.replace(/\s/g, "_").toLowerCase() || `player_${fbUser.uid.slice(0, 6)}`,
        displayName: fbUser.displayName || uname || "Jogador",
        avatarUrl: fbUser.photoURL || null,
      }),
    });
    if (!res.ok) throw new Error("Erro ao sincronizar conta");
    return (await res.json()) as GameUser;
  }

  async function handleGoogle() {
    setLoading(true);
    setError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const gameUser = await syncUser(result.user);
      onSuccess(result.user, gameUser);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      setError(msg);
    }
    setLoading(false);
  }

  async function handleEmailAuth() {
    if (!email || !password) { setError("Preencha todos os campos"); return; }
    setLoading(true);
    setError("");
    try {
      let result;
      if (mode === "register") {
        if (!username) { setError("Escolha um nome de usuário"); setLoading(false); return; }
        result = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        result = await signInWithEmailAndPassword(auth, email, password);
      }
      const gameUser = await syncUser(result.user, username || undefined);
      onSuccess(result.user, gameUser);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      if (msg.includes("auth/invalid-credential")) setError("E-mail ou senha incorretos");
      else if (msg.includes("auth/email-already")) setError("E-mail já cadastrado");
      else if (msg.includes("auth/weak-password")) setError("Senha muito fraca (mínimo 6 caracteres)");
      else setError(msg);
    }
    setLoading(false);
  }

  async function handleReset() {
    if (!email) { setError("Digite seu e-mail"); return; }
    setLoading(true);
    setError("");
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro desconhecido";
      setError(msg);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Background */}
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/images/city-bg.jpg)" }} />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-900 via-dark-900/90 to-dark-900/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-dark-900/50" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-center p-4">
        <div className="glass-panel p-8 md:p-12 w-full max-w-md animate-slideUp">
          {/* Logo */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold tracking-[0.15em] text-gold mb-1" style={{ textShadow: "0 0 30px rgba(201,168,76,0.3)" }}>
              LAWLESS
            </h1>
            <p className="text-xs tracking-[0.4em] text-gold/50">SAÍDA DO CHILE</p>
            <div className="w-20 h-[1px] bg-gradient-to-r from-transparent via-gold/40 to-transparent mx-auto mt-4" />
          </div>

          {mode === "reset" ? (
            <div>
              <h2 className="text-lg text-white/80 mb-4 tracking-wider">RECUPERAR SENHA</h2>
              {resetSent ? (
                <div className="text-center">
                  <p className="text-green-400 mb-4">E-mail de recuperação enviado!</p>
                  <button onClick={() => { setMode("login"); setResetSent(false); }} className="text-gold/60 hover:text-gold text-sm tracking-wider">
                    VOLTAR AO LOGIN
                  </button>
                </div>
              ) : (
                <>
                  <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)}
                    className="game-input w-full mb-4" />
                  <button onClick={handleReset} disabled={loading}
                    className="btn-game w-full mb-4 text-center disabled:opacity-50">
                    {loading ? "ENVIANDO..." : "ENVIAR"}
                  </button>
                  <button onClick={() => setMode("login")} className="text-gold/40 hover:text-gold text-sm w-full text-center tracking-wider">
                    VOLTAR
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              <h2 className="text-lg text-white/80 mb-6 tracking-wider">
                {mode === "login" ? "ENTRAR" : "CRIAR CONTA"}
              </h2>

              {mode === "register" && (
                <input type="text" placeholder="Nome de usuário" value={username} onChange={e => setUsername(e.target.value)}
                  className="game-input w-full mb-3" />
              )}

              <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)}
                className="game-input w-full mb-3" />
              <input type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)}
                className="game-input w-full mb-6"
                onKeyDown={e => e.key === "Enter" && handleEmailAuth()} />

              {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

              <button onClick={handleEmailAuth} disabled={loading}
                className="btn-game w-full mb-4 text-center disabled:opacity-50">
                {loading ? "CARREGANDO..." : mode === "login" ? "ENTRAR" : "CRIAR CONTA"}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 h-[1px] bg-white/10" />
                <span className="text-xs text-white/30 tracking-wider">OU</span>
                <div className="flex-1 h-[1px] bg-white/10" />
              </div>

              {/* Google */}
              <button onClick={handleGoogle} disabled={loading}
                className="w-full py-3 px-4 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all flex items-center justify-center gap-3 text-white/70 hover:text-white disabled:opacity-50">
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-sm tracking-wider">ENTRAR COM GOOGLE</span>
              </button>

              {/* Links */}
              <div className="flex justify-between mt-6">
                <button onClick={() => setMode(mode === "login" ? "register" : "login")}
                  className="text-gold/40 hover:text-gold text-xs tracking-wider transition-colors">
                  {mode === "login" ? "CRIAR CONTA" : "JÁ TENHO CONTA"}
                </button>
                {mode === "login" && (
                  <button onClick={() => setMode("reset")}
                    className="text-gold/40 hover:text-gold text-xs tracking-wider transition-colors">
                    ESQUECI MINHA SENHA
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Dragon Studios */}
      <div className="absolute bottom-6 left-6 z-10">
        <p className="text-[10px] tracking-[0.3em] text-white/15">DRAGON STUDIOS</p>
      </div>
    </div>
  );
}
