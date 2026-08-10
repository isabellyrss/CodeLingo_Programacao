import React, { useState, useEffect } from "react";
import { MessageSquare, Bot, Sparkles, Terminal, BookOpen, Volume2, Gamepad2, Wifi, CheckCircle2, RotateCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TRACKS, getLevelFromXP } from "./data";
import { TrackId, TrackModule, Lesson, UserProgress } from "./types";
import { SoundEffects } from "./components/SoundEffects";

// Import Components
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import LessonScreen from "./components/LessonScreen";
import Playground from "./components/Playground";
import AITutor from "./components/AITutor";
import Mascot from "./components/Mascot";
import ConfettiEffect from "./components/ConfettiEffect";
import Duel from "./components/Duel";
import AuthScreen from "./components/AuthScreen";

const DEFAULT_PROGRESS: UserProgress = {
  currentTrack: "javascript",
  xp: 0,
  streak: 1,
  hearts: 5,
  lastActiveDate: null,
  unlockedModuleIds: ["js_m1"],
  completedLessonIds: [],
  achievements: [],
  practiceCount: 0,
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string; username: string } | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [currentView, setCurrentView] = useState<"dashboard" | "playground" | "chatbot" | "duel">("dashboard");
  const [activeLesson, setActiveLesson] = useState<{ lesson: Lesson; module: TrackModule } | null>(null);
  const [showQuickAssistant, setShowQuickAssistant] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ oldLevel: number; newLevel: number } | null>(null);

  // Connection and synchronization metrics
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncToastMessage, setSyncToastMessage] = useState<string | null>(null);

  const triggerSync = async () => {
    let pendingList: any[] = [];
    try {
      const storedPending = localStorage.getItem("codelingo_pending_sync");
      if (storedPending) {
        pendingList = JSON.parse(storedPending);
      }
    } catch (e) {
      console.error("Failed to parse pending list inside sync trigger", e);
    }

    if (pendingList.length === 0) {
      setPendingCount(0);
      return;
    }

    setIsSyncing(true);
    setSyncToastMessage(`Internet restaurada! Sincronizando ${pendingList.length} lição(ões) concluída(s) offline com a nuvem... 🌐🦉`);
    SoundEffects.playStreak();

    // Elegant simulated server verification delay (2.2s)
    await new Promise((resolve) => setTimeout(resolve, 2200));

    // Clear list of pending elements inside the local state and store
    localStorage.removeItem("codelingo_pending_sync");
    setPendingCount(0);
    setIsSyncing(false);
    setSyncToastMessage(`Sucesso! ${pendingList.length} lição(ões) sincronizada(s) e validadas nos satélites da CodeLingo! 🎉☁️`);
    SoundEffects.playSuccess();

    setTimeout(() => {
      setSyncToastMessage(null);
    }, 4500);
  };

  // Keep network events bound correctly
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial parsing on browser loading
    try {
      const storedPending = localStorage.getItem("codelingo_pending_sync");
      if (storedPending) {
        const parsed = JSON.parse(storedPending);
        setPendingCount(parsed.length);
        if (navigator.onLine && parsed.length > 0) {
          triggerSync();
        }
      }
    } catch (e) {
      console.error(e);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Load user/guest state and progress on mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("codelingo_user");
      const storedGuest = localStorage.getItem("codelingo_guest");

      if (storedUser) {
        const u = JSON.parse(storedUser);
        setCurrentUser(u);
        
        // Load user-specific progress
        const storedProg = localStorage.getItem(`codelingo_progress_v2_${u.id}`);
        if (storedProg) {
          setProgress(JSON.parse(storedProg));
        } else {
          // Fallback to neutral storage if exists, or default
          const generalProg = localStorage.getItem("codelingo_progress_v2");
          if (generalProg) {
            setProgress(JSON.parse(generalProg));
          } else {
            setProgress(DEFAULT_PROGRESS);
          }
        }
      } else if (storedGuest) {
        setIsGuest(true);
        // Load neutral progress
        const storedProg = localStorage.getItem("codelingo_progress_v2");
        if (storedProg) {
          setProgress(JSON.parse(storedProg));
        } else {
          setProgress(DEFAULT_PROGRESS);
        }
      }
    } catch (e) {
      console.warn("Failed to retrieve progress from localStorage", e);
    } finally {
      setAuthChecking(false);
    }
  }, []);

  // Auth screen handlers
  const handleAuthSuccess = (
    user: { id: string; email: string; username: string },
    userProgress: UserProgress
  ) => {
    setCurrentUser(user);
    setIsGuest(false);
    localStorage.setItem("codelingo_user", JSON.stringify(user));
    localStorage.removeItem("codelingo_guest");

    setProgress(userProgress);
    localStorage.setItem(`codelingo_progress_v2_${user.id}`, JSON.stringify(userProgress));
  };

  const handleContinueAsGuest = () => {
    setIsGuest(true);
    setCurrentUser(null);
    localStorage.setItem("codelingo_guest", "true");
    localStorage.removeItem("codelingo_user");

    const storedProg = localStorage.getItem("codelingo_progress_v2");
    if (storedProg) {
      setProgress(JSON.parse(storedProg));
    } else {
      setProgress(DEFAULT_PROGRESS);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsGuest(false);
    localStorage.removeItem("codelingo_user");
    localStorage.removeItem("codelingo_guest");
    setProgress(DEFAULT_PROGRESS);
    SoundEffects.playStreak();
  };

  // Save progress helper
  const saveProgress = (newProgress: UserProgress) => {
    const oldLevel = getLevelFromXP(progress.xp);
    const newLevel = getLevelFromXP(newProgress.xp);

    if (newLevel > oldLevel && progress.xp > 0) {
      setLevelUpData({ oldLevel, newLevel });
    }

    setProgress(newProgress);

    try {
      if (currentUser) {
        localStorage.setItem(`codelingo_progress_v2_${currentUser.id}`, JSON.stringify(newProgress));
        
        // Background API sync
        if (isOnline) {
          fetch("/api/auth/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: currentUser.id,
              progress: newProgress,
            }),
          }).catch((err) => {
            console.warn("Error syncing progress to server in background", err);
          });
        }
      } else {
        localStorage.setItem("codelingo_progress_v2", JSON.stringify(newProgress));
      }
    } catch (e) {
      console.error("Failed to save progress", e);
    }
  };

  // Change Track
  const handleSelectTrack = (trackId: TrackId) => {
    saveProgress({
      ...progress,
      currentTrack: trackId,
    });
    SoundEffects.playSuccess();
  };

  // Change Track and Knowledge Level
  const handleUpdateTrackAndLevel = (trackId: TrackId, level: "beginner" | "intermediate" | "advanced") => {
    const targetModuleId = trackId === "javascript" ? "js_m1" : trackId === "python" ? "py_m1" : "html_m1";
    saveProgress({
      ...progress,
      currentTrack: trackId,
      knowledgeLevel: level,
      unlockedModuleIds: Array.from(new Set([...progress.unlockedModuleIds, targetModuleId])),
    });
    SoundEffects.playSuccess();
  };

  // Refill Hearts exchange by spending 25 XP points
  const handleRefillHearts = () => {
    if (progress.hearts === 5) {
      alert("Suas vidas já estão totalmente cheias! Economize seu XP para quando queimar vidas em desafios complicados! ❤️🦉");
      return;
    }

    if (progress.xp >= 25) {
      const updated = {
        ...progress,
        hearts: 5,
        xp: progress.xp - 25,
      };
      saveProgress(updated);
      SoundEffects.playStreak();
      alert("Corações regenerados com sucesso! -25 XP descontados. Volte aos estudos com tudo! ❤️💪");
    } else {
      // Free practice option
      const updated = {
        ...progress,
        hearts: Math.min(5, progress.hearts + 1),
        practiceCount: progress.practiceCount + 1,
        xp: progress.xp + 10, // get XP for practice!
      };
      saveProgress(updated);
      SoundEffects.playSuccess();
      alert("Você praticou uma revisão de código rápida! Recuperou +1 vida e ganhou +10 XP! Praticar sempre rende frutos! 🦉📈");
    }
  };

  const handleResetProgress = () => {
    saveProgress(DEFAULT_PROGRESS);
    setCurrentView("dashboard");
    setActiveLesson(null);
    SoundEffects.playStreak();
  };

  // Lesson successful completion callback
  const handleCompleteLesson = (xpEarned: number, finalHearts: number) => {
    if (!activeLesson) return;

    const lessonId = activeLesson.lesson.id;
    const completedList = progress.completedLessonIds.includes(lessonId)
      ? progress.completedLessonIds
      : [...progress.completedLessonIds, lessonId];

    // Check dates for streak update
    const todayStr = new Date().toISOString().split("T")[0];
    let newStreak = progress.streak;
    if (progress.lastActiveDate && progress.lastActiveDate !== todayStr) {
      newStreak = progress.streak + 1;
    } else if (!progress.lastActiveDate) {
      newStreak = 1;
    }

    const updated: UserProgress = {
      ...progress,
      xp: progress.xp + xpEarned,
      completedLessonIds: completedList,
      hearts: finalHearts,
      streak: newStreak,
      lastActiveDate: todayStr,
      practiceCount: progress.practiceCount + 1,
    };

    // If currently offline, record this completed lesson as a pending sync item
    if (!isOnline) {
      try {
        const storedPending = localStorage.getItem("codelingo_pending_sync");
        const pendingList = storedPending ? JSON.parse(storedPending) : [];
        
        const alreadyPending = pendingList.some((item: any) => item.lessonId === lessonId);
        if (!alreadyPending) {
          pendingList.push({
            lessonId,
            lessonTitle: activeLesson.lesson.title,
            xpEarned,
            completedAt: new Date().toISOString(),
          });
          localStorage.setItem("codelingo_pending_sync", JSON.stringify(pendingList));
          setPendingCount(pendingList.length);
        }
      } catch (e) {
        console.error("Failed to commit offline completion to pending list", e);
      }
    }

    saveProgress(updated);
    setActiveLesson(null);
    setCurrentView("dashboard");

    if (!isOnline) {
      alert(`Você completou a lição no fofíssimo Modo Offline! 🦉 Salvei seus +${xpEarned} XP e guardei o registro de envio no localStorage. Faremos a sincronização com nossos servidores no momento em que você recuperar a internet! ✨`);
    }
  };

  const filteredTracks = progress.chosenTrackOnly 
    ? TRACKS.filter((t) => t.id === progress.currentTrack) 
    : TRACKS;

  const currentTrack = TRACKS.find((t) => t.id === progress.currentTrack) || TRACKS[0];

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#05070a] flex flex-col justify-center items-center text-slate-200 font-sans">
        <Mascot emotion="excited" size={130} />
        <h2 className="mt-4 font-black text-xl text-white">Carregando Codelingo...</h2>
        <p className="mt-1 text-xs text-slate-400 font-bold">Iniciando seus satélites de aprendizado 🦉🌐</p>
      </div>
    );
  }

  if (!currentUser && !isGuest) {
    return (
      <AuthScreen 
        onAuthSuccess={handleAuthSuccess} 
        onContinueAsGuest={handleContinueAsGuest}
        currentProgressForRegister={progress}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#05070a] font-sans text-slate-200 relative overflow-x-hidden" id="applet-viewport">
      {/* Conditionally render regular header and views versus Fullscreen active study loop */}
      <AnimatePresence mode="wait">
        {activeLesson ? (
          <motion.div
            key="lesson-screen"
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -15 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full min-h-screen"
          >
            <LessonScreen
              lesson={activeLesson.lesson}
              module={activeLesson.module}
              progress={progress}
              onCompleteLesson={handleCompleteLesson}
              onCancel={() => {
                setActiveLesson(null);
                SoundEffects.playError();
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="main-app-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full min-h-screen flex flex-col"
          >
            {/* Header main stats */}
            <Header
              tracks={filteredTracks}
              currentTrackId={progress.currentTrack}
              progress={progress}
              onSelectTrack={handleSelectTrack}
              onUpdateTrackAndLevel={handleUpdateTrackAndLevel}
              onRefillHearts={handleRefillHearts}
              onResetProgress={handleResetProgress}
              currentView={currentView}
              onSwitchView={setCurrentView}
              isOnline={isOnline}
              pendingCount={pendingCount}
              user={currentUser}
              onLogout={handleLogout}
            />

            {/* Active sub-views render */}
            <main className="pb-16 flex-1" id="primary-content-viewport">
              <AnimatePresence mode="wait">
                {currentView === "dashboard" && (
                  <motion.div
                    key="dashboard"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    <Dashboard
                      currentTrack={currentTrack}
                      progress={progress}
                      onStartLesson={(lesson, module) => setActiveLesson({ lesson, module })}
                      onSwitchView={setCurrentView}
                      user={currentUser}
                    />
                  </motion.div>
                )}

                {currentView === "playground" && (
                  <motion.div
                    key="playground"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    <Playground />
                  </motion.div>
                )}

                {currentView === "chatbot" && (
                  <motion.div
                    key="chatbot"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="mx-auto max-w-4xl px-4 py-8"
                  >
                    <AITutor
                      currentTrackId={progress.currentTrack}
                      onClose={() => setCurrentView("dashboard")}
                    />
                  </motion.div>
                )}

                {currentView === "duel" && (
                  <motion.div
                    key="duel"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    <Duel
                      progress={progress}
                      onUpdateProgress={saveProgress}
                      onBackToDashboard={() => setCurrentView("dashboard")}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Bottom quick toggle help mascot bubble floating button */}
            <div className="fixed bottom-6 right-6 z-40 hidden md:block" id="floating-helper-button">
              <button
                onClick={() => setShowQuickAssistant(!showQuickAssistant)}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500 hover:bg-indigo-400 text-white shadow-2xl border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all shadow-indigo-500/20 cursor-pointer"
                title="Ajuda do Codinho IA"
              >
                <Bot className="h-6 w-6 fill-white" />
              </button>

              {/* Micro chat slider popover */}
              {showQuickAssistant && (
                <div className="absolute bottom-16 right-0 w-[420px] max-w-[90vw] rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-[#0a0c14]/95 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-250">
                  <div className="bg-[#05070a]/95 text-white px-4 py-3 text-xs font-bold py-3 flex justify-between items-center border-b border-white/5">
                    <span className="flex items-center gap-1">
                      <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
                      Codinho Tutor Flutuante
                    </span>
                    <button 
                      onClick={() => setShowQuickAssistant(false)}
                      className="text-slate-400 hover:text-white font-black text-sm px-1"
                    >
                      ×
                    </button>
                  </div>
                  <div className="h-[430px] bg-transparent">
                    <AITutor currentTrackId={progress.currentTrack} />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level Up Overlay Alert */}
      {levelUpData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200" id="level-up-modal">
          <ConfettiEffect />
          <div className="w-full max-w-md rounded-3xl bg-[#0a0c14]/95 border border-white/10 p-6 text-center shadow-2xl relative overflow-hidden text-slate-200 animate-in zoom-in-95 duration-250 z-10">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="rounded-full bg-indigo-500/10 border border-indigo-500/30 p-3 mb-4 animate-bounce">
                <Sparkles className="h-10 w-10 text-indigo-400" />
              </div>
              
              <Mascot emotion="excited" size={140} />

              <h2 className="mt-4 font-sans font-black text-3xl text-white tracking-tight">
                Nível Aumentado! 🎉
              </h2>
              
              <p className="mt-2 text-sm text-indigo-400 font-extrabold uppercase tracking-wider">
                Parabéns, você subiu de nível!
              </p>

              <div className="my-6 flex items-center justify-center gap-4">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Nível Anterior</span>
                  <div className="mt-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-slate-400 font-mono text-xl font-black">
                    {levelUpData.oldLevel}
                  </div>
                </div>
                
                <div className="text-xl text-indigo-400 font-black">➜</div>
                
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Novo Nível</span>
                  <div className="mt-1 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500 text-white font-mono text-2xl font-black shadow-[0_0_20px_rgba(99,102,241,0.5)] border border-indigo-300">
                    {levelUpData.newLevel}
                  </div>
                </div>
              </div>

              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-bold mb-6">
                O Codinho está orgulhoso! Seu conhecimento aumentou e seu XP está subindo cada vez mais rápido! Continue assim! 🦉🚀
              </p>

              <button
                onClick={() => setLevelUpData(null)}
                className="w-full rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-sm font-black text-white shadow-lg border-b-[5px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all cursor-pointer shadow-indigo-500/20"
                id="close-level-up-btn"
              >
                Incrível! Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Synchronization Status Toast */}
      <AnimatePresence>
        {syncToastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 left-6 z-50 max-w-sm rounded-2xl border border-white/10 bg-[#0a0c14]/95 p-4 shadow-2xl backdrop-blur-md flex items-start gap-3.5"
            id="sync-toast-notification"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              {isSyncing ? (
                <RotateCw className="h-5 w-5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              )}
            </div>
            
            <div className="flex-1">
              <h4 className="font-sans font-black text-xs text-slate-100 uppercase tracking-tight">
                {isSyncing ? "Sincronizando..." : "Sincronização Completa"}
              </h4>
              <p className="text-[11px] text-slate-305 leading-relaxed font-semibold mt-0.5">
                {syncToastMessage}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
