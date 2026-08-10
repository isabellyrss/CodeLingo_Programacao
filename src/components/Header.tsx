import React, { useState } from "react";
import { Code, Layout, Cpu, RefreshCw, Terminal, Menu, X } from "lucide-react";
import { SoundEffects } from "./SoundEffects";
import { Track, TrackId, UserProgress } from "../types";
import { getLevelFromXP } from "../data";

interface HeaderProps {
  tracks: Track[];
  currentTrackId: TrackId;
  progress: UserProgress;
  onSelectTrack: (trackId: TrackId) => void;
  onUpdateTrackAndLevel: (trackId: TrackId, level: "beginner" | "intermediate" | "advanced") => void;
  onRefillHearts: () => void;
  onResetProgress: () => void;
  currentView: "dashboard" | "playground" | "chatbot" | "duel";
  onSwitchView: (view: "dashboard" | "playground" | "chatbot" | "duel") => void;
  isOnline?: boolean;
  pendingCount?: number;
  user: { id: string; email: string; username: string } | null;
  onLogout: () => void;
}

export default function Header({
  tracks,
  currentTrackId,
  progress,
  onSelectTrack,
  onUpdateTrackAndLevel,
  onRefillHearts,
  onResetProgress,
  currentView,
  onSwitchView,
  isOnline = true,
  pendingCount = 0,
  user,
  onLogout,
}: HeaderProps) {
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [modalTrack, setModalTrack] = useState<TrackId>(currentTrackId);
  const [modalLevel, setModalLevel] = useState<"beginner" | "intermediate" | "advanced">(
    progress.knowledgeLevel || "beginner"
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0a0c14]/95 shadow-lg shadow-indigo-950/20 backdrop-blur-md" id="main-header">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        
        {/* LEFT: Branding + Chosen Language Selector button */}
        <div className="flex items-center gap-4">
          <div 
            onClick={() => onSwitchView("dashboard")}
            className="flex cursor-pointer items-center gap-2 text-white hover:opacity-85"
            id="brand-logo"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 text-white font-extrabold text-base">
              C
              <span className="absolute bottom-[-1px] right-[-1px] h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#0a0c14] animate-pulse" />
            </div>
            <span className="hidden font-sans font-black text-lg tracking-tight text-white sm:block">
              Code<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">lingo</span>
            </span>
          </div>

          <span className="h-5 w-[1px] bg-white/10 hidden sm:block" />

          {/* Active Track Highlight Info + Switch Selector */}
          <div className="flex items-center">
            <button
              onClick={() => {
                setModalTrack(currentTrackId);
                setModalLevel(progress.knowledgeLevel || "beginner");
                setShowChangeModal(true);
                SoundEffects.playSuccess();
              }}
              className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-indigo-500/10 hover:border-indigo-500/40 px-3 py-1.5 text-xs font-bold text-slate-200 cursor-pointer transition-all active:scale-95"
              title="Clique para mudar de linguagem ou trocar nível"
              id="header-track-selector-pill"
            >
              <span className="flex items-center gap-1">
                {currentTrackId === "javascript" && <span>💛 JavaScript</span>}
                {currentTrackId === "python" && <span>💙 Python</span>}
                {currentTrackId === "html_css" && <span>🧡 HTML/CSS</span>}
                
                <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-md border border-indigo-500/25 font-black uppercase tracking-wider ml-1 hover:bg-indigo-500/30 transition-colors">
                  {progress.knowledgeLevel === "beginner"
                    ? "Iniciante"
                    : progress.knowledgeLevel === "intermediate"
                    ? "Intermediário"
                    : "Avançado"}
                </span>

                <span className="text-[9px] text-slate-400 hover:text-white transition-colors bg-white/10 px-1 py-0.5 rounded ml-1 leading-none font-bold">
                  Mudar
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* CENTER: Navigation tabs (Aulas, Duelo IA only) */}
        <div className="flex items-center gap-1 rounded-2xl bg-white/5 border border-white/10 p-1" id="nav-tabs">
          <button
            onClick={() => onSwitchView("dashboard")}
            className={`rounded-xl px-3 py-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              currentView === "dashboard"
                ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Aulas
          </button>
          
          <button
            onClick={() => onSwitchView("duel")}
            className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer ${
              currentView === "duel"
                ? "bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>⚔️ Duelo IA</span>
          </button>
        </div>

        {/* RIGHT: User Level + Elegant Compact Logout */}
        <div className="flex items-center gap-3.5" id="right-side-panel">
          {/* Level Indicator Badge */}
          <div 
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-3 py-1 text-white shadow-md shadow-indigo-500/20" 
            title={`Seu Nível Atual: Nível ${getLevelFromXP(progress.xp)}`} 
            id="level-indicator"
          >
            <span className="text-[10px] font-black uppercase text-indigo-200">Nível</span>
            <span className="font-mono text-xs font-black text-[#ffffff]">{getLevelFromXP(progress.xp)}</span>
          </div>

          {/* Subtly placed Logout to make the UX functional while remaining extremely clean */}
          {user ? (
            <button
              onClick={onLogout}
              className="text-[10px] font-black text-slate-500 hover:text-rose-400 transition-all uppercase tracking-wider pl-2.5 cursor-pointer border-l border-white/10"
              title="Fazer logout da conta"
              id="header-logout-subtle-btn"
            >
              Sair
            </button>
          ) : (
            <span className="text-[9px] font-bold text-slate-600 pl-2 border-l border-white/10 uppercase tracking-wider">
              Visitante
            </span>
          )}
        </div>

      </div>

      {/* Change Learning Track + Knowledge Level Modal */}
      {showChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200" id="change-track-modal">
          <div className="w-full max-w-md rounded-3xl bg-[#0a0c14] p-6 shadow-2xl border border-white/10 flex flex-col gap-5 animate-in zoom-in-95 duration-250 text-slate-200">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h3 className="font-sans font-black text-lg text-white tracking-tight leading-tight flex items-center gap-2">
                <span>Configurar Aprendizado 🛠️</span>
              </h3>
              <button 
                onClick={() => setShowChangeModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer font-bold text-sm bg-white/5 hover:bg-white/10 px-2 py-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Language Selection */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 pl-1">
                Qual linguagem você quer aprender? 🎯
              </span>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: "javascript", icon: "💛", name: "JavaScript", desc: "Var, loops, lógicas de controle interativas na web.", color: "border-amber-500/30 text-amber-400 bg-amber-500/5 hover:bg-amber-500/10", active: "border-amber-500 bg-amber-500/15" },
                  { id: "python", icon: "💙", name: "Python", desc: "Automações simples, scripts rápidos e IA legível.", color: "border-sky-500/30 text-sky-400 bg-sky-500/5 hover:bg-sky-500/10", active: "border-sky-500 bg-sky-500/15" },
                  { id: "html_css", icon: "🧡", name: "HTML/CSS", desc: "Construção visual e design de interfaces modernas.", color: "border-orange-500/30 text-orange-400 bg-orange-500/5 hover:bg-orange-500/10", active: "border-orange-500 bg-orange-500/15" }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      setModalTrack(lang.id as any);
                      SoundEffects.playSuccess();
                    }}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3 text-left cursor-pointer transition-all ${
                      modalTrack === lang.id ? lang.active : lang.color
                    }`}
                  >
                    <span className="text-2xl">{lang.icon}</span>
                    <div className="flex-1">
                      <div className="font-extrabold text-xs md:text-sm">{lang.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{lang.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Knowledge Level Selection */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 pl-1">
                Qual é o seu nível de conhecimento? 📊
              </span>
              <div className="grid grid-cols-3 gap-2 py-0.5">
                {[
                  { id: "beginner" as const, title: "Iniciante", desc: "Do zero absoluto" },
                  { id: "intermediate" as const, title: "Intermediário", desc: "Já sei o básico" },
                  { id: "advanced" as const, title: "Avançado", desc: "Logotipo avançado" }
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      setModalLevel(lvl.id);
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 px-1.5 text-center cursor-pointer transition-all ${
                      modalLevel === lvl.id
                        ? "bg-indigo-500/10 border-indigo-400 text-indigo-400 shadow-md shadow-indigo-500/10"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">{lvl.title}</span>
                    <span className="text-[8px] text-slate-500 leading-tight block mt-0.5">{lvl.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setShowChangeModal(false)}
                className="flex-1 rounded-2xl bg-white/5 hover:bg-white/10 py-3 text-xs font-bold text-slate-300 transition-all cursor-pointer text-center"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowChangeModal(false);
                  onUpdateTrackAndLevel(modalTrack, modalLevel);
                }}
                className="flex-1 rounded-2xl bg-indigo-600 hover:bg-indigo-500 py-3 text-xs font-black text-white shadow-md border-b-[4px] border-indigo-800 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer text-center"
              >
                Salvar Trilha 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
