import React, { useState, useEffect } from "react";
import { X, CheckCircle2, XCircle, Bot, Sparkles, ArrowRight, ChevronRight, Play, Award, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Lesson, TrackModule, Exercise, UserProgress } from "../types";
import { SoundEffects } from "./SoundEffects";
import Mascot from "./Mascot";

interface LessonScreenProps {
  lesson: Lesson;
  module: TrackModule;
  progress: UserProgress;
  onCompleteLesson: (xpEarned: number, finalHearts: number) => void;
  onCancel: () => void;
}

export default function LessonScreen({
  lesson,
  module,
  progress,
  onCompleteLesson,
  onCancel,
}: LessonScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [fillValue, setFillValue] = useState("");
  const [outputText, setOutputText] = useState("");
  
  // Arrange selections for drag and arrange
  const [dragAvailable, setDragAvailable] = useState<string[]>([]);
  const [dragArranged, setDragArranged] = useState<string[]>([]);

  const [activeHearts, setActiveHearts] = useState(progress.hearts);
  const [scoreXP, setScoreXP] = useState(0);

  // Interaction steps: "question" | "correct" | "incorrect"
  const [step, setStep] = useState<"question" | "correct" | "incorrect">("question");

  // AI Mascot explain popup states
  const [showAIEla, setShowAIEla] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const currentExercise = lesson.exercises[currentIndex];

  // Initialize helper state when exercise changes
  useEffect(() => {
    if (!currentExercise) return;
    setSelectedOption(null);
    setFillValue("");
    setOutputText("");
    setStep("question");
    setAiResponse(null);
    setShowAIEla(false);

    if (currentExercise.type === "drag_arrange" && currentExercise.dragParts) {
      // Create clone shuffle list
      setDragAvailable([...currentExercise.dragParts].sort(() => Math.random() - 0.5));
      setDragArranged([]);
    }
  }, [currentIndex, currentExercise]);

  if (!currentExercise) {
    // Lesson complete screen!
    return (
      <div className="flex min-h-[90vh] flex-col items-center justify-center p-6 text-center bg-[#05070a] relative" id="lesson-complete-screen">
        {/* Ambient glow decoration */}
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_#1e1b4b_0%,_transparent_75%)] opacity-30 pointer-events-none z-0"></div>

        <motion.div 
          className="w-full max-w-lg rounded-3xl bg-[#0a0c14]/90 p-8 shadow-2xl border border-white/10 flex flex-col items-center z-10 backdrop-blur-md"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Mascot emotion="excited" size={160} />
          
          <h1 className="mt-6 font-sans font-black text-3xl text-white tracking-tight">
            Lição Concluída! 🎉
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-semibold">
            {lesson.title}
          </p>

          <p className="mt-4 text-emerald-400 font-bold text-sm bg-emerald-950/40 px-4 py-2 rounded-2xl border border-emerald-500/20 uppercase tracking-widest animate-pulse">
            Super Nível Completo!
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 w-full">
            <div className="rounded-2xl bg-amber-950/30 border border-amber-500/20 p-4 flex flex-col items-center justify-center">
              <Award className="h-8 w-8 text-amber-400 fill-amber-950/50 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="font-mono text-xl font-extrabold text-amber-400 mt-2">+40 XP</span>
              <span className="text-[10px] text-amber-500 font-bold uppercase mt-1">Recompensa</span>
            </div>

            <div className="rounded-2xl bg-rose-950/30 border border-rose-500/20 p-4 flex flex-col items-center justify-center">
              <span className="text-3xl">❤️</span>
              <span className="font-mono text-xl font-extrabold text-rose-450 mt-2">{activeHearts} Vidas</span>
              <span className="text-[10px] text-rose-400 font-bold uppercase mt-1">Salvas</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 w-full">
            <p className="text-xs text-slate-450 leading-relaxed">
              O "Codinho" está orgulhoso do seu progresso! Continue praticando para subir na liga semanal do app.
            </p>

            <button
              onClick={() => {
                SoundEffects.playLevelUp();
                onCompleteLesson(40, activeHearts);
              }}
              className="mt-4 w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white py-4 font-black shadow-md border-b-[6px] border-indigo-700 active:border-b-0 active:translate-y-1.5 transition-all text-base cursor-pointer shadow-indigo-500/20"
              id="finish-lesson-btn"
            >
              Completar e Sair
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Handle click arrange logic
  const handleSelectChunk = (chunk: string) => {
    setDragAvailable(dragAvailable.filter((c) => c !== chunk));
    setDragArranged([...dragArranged, chunk]);
  };

  const handleRemoveChunk = (chunk: string) => {
    setDragArranged(dragArranged.filter((c) => c !== chunk));
    setDragAvailable([...dragAvailable, chunk]);
  };

  const handleCheck = () => {
    let isCorrect = false;

    if (currentExercise.type === "multiple_choice") {
      isCorrect = selectedOption === currentExercise.correctAnswer;
    } else if (currentExercise.type === "fill_blank") {
      isCorrect = fillValue.trim().toLowerCase() === currentExercise.correctAnswer.trim().toLowerCase();
    } else if (currentExercise.type === "output") {
      isCorrect = outputText.trim().toLowerCase() === currentExercise.correctAnswer.trim().toLowerCase();
    } else if (currentExercise.type === "drag_arrange") {
      // Map dragArranged to original indexes sequence
      const userIndexes = dragArranged.map((chunk) => {
        return currentExercise.dragParts?.indexOf(chunk).toString() || "-1";
      }).join(",");
      isCorrect = userIndexes === currentExercise.correctAnswer;
    }

    if (isCorrect) {
      SoundEffects.playSuccess();
      setStep("correct");
      setScoreXP((prev) => prev + currentExercise.points);
    } else {
      SoundEffects.playError();
      setStep("incorrect");
      setActiveHearts((prev) => Math.max(0, prev - 1));
    }
  };

  const handleContinue = () => {
    if (activeHearts === 0) {
      // Game over state
      alert("Suas vidas (corações) zeraram! Retorne ao painel e recarregue suas vidas praticando novos códigos para recuperar a garra! 🦉✨");
      onCancel();
      return;
    }
    // Proceed index
    setCurrentIndex((prev) => prev + 1);
  };

  // Connect to server-side Gemini explain endpoint to provide custom explanation of the specific error
  const handleConsultAI = async () => {
    setLoadingAI(true);
    setShowAIEla(true);
    setAiResponse(null);
    try {
      let wrongAnswerValue = "";
      if (currentExercise.type === "multiple_choice" && currentExercise.options) {
        wrongAnswerValue = selectedOption ? currentExercise.options[parseInt(selectedOption)] : "Nenhuma";
      } else if (currentExercise.type === "fill_blank") {
        wrongAnswerValue = fillValue;
      } else if (currentExercise.type === "output") {
        wrongAnswerValue = outputText;
      } else if (currentExercise.type === "drag_arrange") {
        wrongAnswerValue = dragArranged.join("\n");
      }

      const res = await fetch("/api/gemini/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codeSnippet: currentExercise.codeSnippet,
          exerciseTitle: currentExercise.title,
          question: currentExercise.question,
          wrongAnswer: wrongAnswerValue,
          explanation: currentExercise.explanation,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiResponse(data.text);
      } else {
        setAiResponse("Puxa, deu um erro de sincronização com meu servidor de neurônios, tente novamente! 🦉💔");
      }
    } catch (e) {
      console.error(e);
      setAiResponse(`Para solucionar esse erro rápido, lembre-se sobre ${currentExercise.explanation}. Tente novamente! ✨`);
    } finally {
      setLoadingAI(false);
    }
  };

  const progressPercent = Math.min(100, Math.round((currentIndex / lesson.exercises.length) * 100));

  return (
    <div className="flex min-h-[92vh] flex-col bg-[#05070a] relative overflow-x-hidden text-slate-200" id="lesson-screen-container">
      {/* Immersive background decoration */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_#1e1b4b_0%,_transparent_75%)] opacity-30 pointer-events-none z-0"></div>

      {/* Top Banner Status Bar */}
      <div className="border-b border-white/5 bg-[#05070a]/90 backdrop-blur-md px-4 py-4 z-10 relative" id="lesson-status-bar">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-6">
          {/* Close trigger */}
          <button
            onClick={() => {
              setShowExitConfirm(true);
            }}
            className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-all border border-white/10 cursor-pointer"
            title="Sair da lição"
            id="exit-lesson-btn"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Progress Bar Gauge */}
          <div className="flex-1 overflow-hidden h-4 rounded-full bg-white/5 border border-white/10">
            <motion.div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Core Info Block Stats */}
          <div className="flex items-center gap-3 animate-pulse">
            <div className="flex items-center gap-1 select-none font-mono text-base font-extrabold text-rose-500" id="lesson-hearts-meter">
              ❤️ <span className="text-rose-450">{activeHearts}</span>
            </div>
            <span className="hidden text-xs font-semibold text-slate-400 font-mono md:inline">
              Q{currentIndex + 1} de {lesson.exercises.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Core Challenge Body Area */}
      <div className="flex-1 overflow-y-auto px-4 py-8 flex flex-col justify-center relative z-10" id="challenge-core-area">
        <div className="mx-auto w-full max-w-2xl bg-[#0a0c14]/90 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 flex flex-col justify-between min-h-[460px]">
          <div>
            {/* Question title and details */}
            <div className="flex items-center gap-2">
              <span className={`rounded-xl px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-white/5 text-slate-400 border border-white/10`}>
                Exercício {currentIndex + 1}
              </span>
              <span className={`text-[10px] font-bold text-amber-500 font-mono flex items-center`}>
                ⭐ +{currentExercise.points} XP
              </span>
            </div>

            <h2 className="mt-3 font-sans font-black text-xl md:text-2xl text-white tracking-tight leading-snug">
              {currentExercise.title}
            </h2>
            <p className="mt-2 text-sm text-slate-455 leading-relaxed font-semibold">
              {currentExercise.question}
            </p>

            {/* Custom Interactive Component Area based on type */}
            <div className="mt-6" id="interactive-workspace">
              {/* 1. Multiple Choice Renderer */}
              {currentExercise.type === "multiple_choice" && currentExercise.options && (
                <div className="flex flex-col gap-3" id="multiple-choice-box">
                  {currentExercise.options.map((option, idx) => {
                    const isSelected = selectedOption === idx.toString();
                    return (
                      <button
                        key={idx}
                        onClick={() => step === "question" ? setSelectedOption(idx.toString()) : null}
                        disabled={step !== "question"}
                        className={`w-full py-4 px-5 text-left rounded-2xl border transition-all flex items-center justify-between hover:scale-[1.01] ${
                          isSelected
                            ? "bg-indigo-950/45 border-indigo-500 text-indigo-300 font-extrabold shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                            : "border-white/10 text-slate-300 hover:bg-white/5 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-mono font-black ${
                            isSelected ? "bg-indigo-500 border-indigo-600 text-white" : "border-white/15 text-slate-400 bg-white/5"
                          }`}>
                            {idx + 1}
                          </span>
                          <code className="font-mono text-xs md:text-sm">{option}</code>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. Output predictive block renderer */}
              {currentExercise.type === "output" && (
                <div className="flex flex-col gap-4" id="output-box">
                  {currentExercise.codeSnippet && (
                    <pre className="rounded-2xl border border-white/15 bg-[#05070a] p-4 font-mono text-xs md:text-sm text-indigo-300 overflow-x-auto shadow-inner leading-relaxed">
                      <code>{currentExercise.codeSnippet}</code>
                    </pre>
                  )}
                  <div className="mt-2 flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Qual será a saída detalhada do console?</label>
                    <input
                      type="text"
                      value={outputText}
                      onChange={(e) => step === "question" ? setOutputText(e.target.value) : null}
                      placeholder="Ex: 105 ou Olá"
                      disabled={step !== "question"}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-mono font-bold leading-normal text-white focus:border-indigo-500 focus:outline-none focus:bg-[#05070a]/90 transition-all placeholder-slate-600"
                      id="output-input-field"
                    />
                  </div>
                </div>
              )}

              {/* 3. Fill in the blank code template box */}
              {currentExercise.type === "fill_blank" && currentExercise.codeSnippet && (
                <div className="flex flex-col gap-3" id="fill-blank-box">
                  <div className="rounded-2xl border border-white/15 bg-[#05070a] p-6 font-mono text-xs md:text-sm text-white overflow-x-auto shadow-inner">
                    <div className="flex flex-wrap items-center gap-2 leading-loose">
                      {/* We slice the code by '___' and put an input inside */}
                      {currentExercise.codeSnippet.split("___").map((part, index, arr) => (
                        <React.Fragment key={index}>
                          <span className="whitespace-pre text-indigo-400">{part}</span>
                          {index < arr.length - 1 && (
                            <input
                              type="text"
                              value={fillValue}
                              onChange={(e) => step === "question" ? setFillValue(e.target.value) : null}
                              disabled={step !== "question"}
                              placeholder="?"
                              style={{ width: `${Math.max(40, fillValue.length * 10 + 20)}px` }}
                              className="h-7 rounded-md border border-amber-500 bg-[#0a0c14] text-center font-mono text-xs font-black text-amber-400 focus:border-indigo-400 focus:outline-none transition-all leading-none animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                              id="fill-blank-input-field"
                            />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Click drag-arrange blocks sorting */}
              {currentExercise.type === "drag_arrange" && (
                <div className="flex flex-col gap-4" id="drag-arrange-box">
                  {/* Arranged sequence canvas */}
                  <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-4 min-h-[100px] flex flex-col gap-2 shadow-inner">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-extrabold">Seu código ordenado:</span>
                    <div className="flex flex-col gap-2">
                      <AnimatePresence>
                        {dragArranged.length === 0 ? (
                          <div className="text-center py-4 text-xs font-semibold text-slate-500 flex items-center justify-center gap-1.5 h-12">
                            Toque nos blocos abaixo na ordem em que o código deve rodar
                          </div>
                        ) : (
                          dragArranged.map((chunk, idx) => (
                            <motion.div
                              key={chunk}
                              initial={{ scale: 0.9, opacity: 0, y: 10 }}
                              animate={{ scale: 1, opacity: 1, y: 0 }}
                              exit={{ scale: 0.9, opacity: 0, y: -10 }}
                              onClick={() => step === "question" ? handleRemoveChunk(chunk) : null}
                              className={`flex justify-between items-center bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs font-mono text-indigo-300 cursor-pointer shadow-sm hover:border-rose-500/50 hover:bg-white/10 transition-all ${step !== "question" ? "pointer-events-none" : ""}`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-500 font-mono">{idx + 1}</span>
                                <code>{chunk}</code>
                              </div>
                              {step === "question" && <span className="text-[10px] text-rose-400 uppercase font-black pr-1">Remover ×</span>}
                            </motion.div>
                          ))
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Available heap blocks to click install */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Blocos disponíveis:</span>
                    <div className="flex flex-wrap gap-2">
                      {dragAvailable.map((chunk) => {
                        return (
                          <button
                            key={chunk}
                            onClick={() => step === "question" ? handleSelectChunk(chunk) : null}
                            disabled={step !== "question"}
                            className="bg-white/5 border border-white/10 text-slate-200 text-xs font-mono py-2 px-3.5 rounded-xl hover:bg-white/10 hover:scale-[1.02] shadow-sm font-semibold hover:border-white/20 transition-all cursor-pointer active:bg-white/15 disabled:opacity-50"
                          >
                            <code>{chunk}</code>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action validation trigger footer pane inside card */}
          <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
            {step === "question" ? (
              <button
                onClick={handleCheck}
                disabled={
                  (currentExercise.type === "multiple_choice" && !selectedOption) ||
                  (currentExercise.type === "fill_blank" && !fillValue) ||
                  (currentExercise.type === "output" && !outputText) ||
                  (currentExercise.type === "drag_arrange" && dragArranged.length === 0)
                }
                className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black py-4 shadow-md border-b-[5px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all text-sm disabled:opacity-30 disabled:cursor-not-allowed disabled:border-b-0 disabled:translate-y-0 cursor-pointer shadow-indigo-500/10"
                id="check-answer-btn"
              >
                Checar Resposta
              </button>
            ) : (
              <div className="w-full" />
            )}
          </div>
        </div>
      </div>

      {/* Immediate dynamic feedback bottom drawer (Green success vs Red Fail) */}
      <AnimatePresence>
        {step !== "question" && (
          <motion.div
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className={`sticky bottom-0 z-40 w-full p-6 ${
              step === "correct"
                ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white"
                : "bg-gradient-to-r from-rose-500 to-red-600 text-white"
            } shadow-2xl border-t border-white/10`}
            id="result-feedback-banner"
          >
            <div className="mx-auto flex max-w-4xl flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-white/20 p-2 text-white shadow-inner flex items-center justify-center">
                  {step === "correct" ? (
                    <CheckCircle2 className="h-8 w-8 stroke-[3px]" />
                  ) : (
                    <XCircle className="h-8 w-8 stroke-[3px]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-sans font-black tracking-tight leading-none">
                    {step === "correct" ? "Muito bem! Resposta Incrível!" : "Quase lá! Vamos aprender?"}
                  </h3>
                  <p className="text-xs text-white/90 font-medium leading-relaxed mt-1.5 max-w-lg">
                    {currentExercise.explanation}
                  </p>
                </div>
              </div>

              {/* Action options */}
              <div className="flex gap-2.5 items-center shrink-0">
                {step === "incorrect" && (
                  <button
                    onClick={handleConsultAI}
                    className="flex items-center gap-1.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white px-4 py-3 text-xs font-bold font-sans border border-white/20 transition-all select-none cursor-pointer"
                    id="ai-explain-trigger"
                  >
                    <Bot className="h-4 w-4 text-emerald-300 fill-emerald-305/40 animate-pulse" />
                    Explorar Erro com IA
                  </button>
                )}

                <button
                  onClick={handleContinue}
                  className="rounded-2xl bg-white text-slate-900 px-6 py-3 text-sm font-black flex items-center gap-1.5 shadow-md hover:bg-slate-100 border-b-[4px] border-slate-250 active:border-b-0 active:translate-y-1 transition-all cursor-pointer"
                  id="continue-challenge-btn"
                >
                  Continuar
                  <ChevronRight className="h-4 w-4 stroke-[3px]" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Tutor Mascot Explanation Popup Modal Overlay */}
      {showAIEla && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-[#0a0c14] p-6 shadow-2xl border border-white/10 flex flex-col gap-4 animate-in zoom-in-95 duration-250 text-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-400 fill-indigo-950/50 animate-pulse" />
                <h3 className="font-sans font-black text-lg text-white leading-tight">Explicação de Codinho Tutor</h3>
              </div>
              <button
                onClick={() => setShowAIEla(false)}
                className="text-slate-400 hover:text-white rounded-full hover:bg-white/10 p-1.5 transition-all text-sm font-bold"
              >
                ×
              </button>
            </div>

            <div className="flex flex-col items-center justify-center p-3 text-center bg-white/5 border border-white/5 rounded-2xl">
              <Mascot emotion={loadingAI ? "thinking" : "happy"} size={110} />
              
              {loadingAI ? (
                <div className="flex flex-col items-center justify-center gap-2 mt-4 text-slate-400">
                  <Loader2 className="h-7 w-7 text-indigo-400 animate-spin" />
                  <span className="text-xs font-bold animate-pulse text-slate-500">Codinho está lendo seu feedback no compilador...</span>
                </div>
              ) : (
                <div className="text-left w-full mt-4 text-xs md:text-sm text-slate-300 font-medium whitespace-pre-line leading-relaxed border-t border-white/5 pt-3">
                  {aiResponse}
                </div>
              )}
            </div>

            <button
              onClick={() => setShowAIEla(false)}
              className="w-full rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-sm font-extrabold text-white shadow-lg border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer"
            >
              Entendido, vou tentar! 🦉🚀
            </button>
          </div>
        </div>
      )}

      {/* Custom Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200" id="exit-confirmation-modal">
          <div className="w-full max-w-md rounded-3xl bg-[#0a0c14] p-6 shadow-2xl border border-white/10 flex flex-col items-center gap-4 animate-in zoom-in-95 duration-250 text-slate-200">
            <Mascot emotion="sad" size={130} />
            
            <h3 className="font-sans font-black text-xl text-white tracking-tight text-center mt-2">
              Abandonar a Lição? 🤔
            </h3>
            
            <p className="text-center text-xs md:text-sm text-slate-400 font-medium leading-relaxed">
              Seu progresso nesta lição será completamente descartado. Deseja mesmo sair e voltar para o painel?
            </p>

            <div className="flex flex-col gap-2.5 w-full mt-2">
              <button
                onClick={() => {
                  setShowExitConfirm(false);
                  onCancel();
                }}
                className="w-full rounded-2xl bg-rose-600 hover:bg-rose-500 py-3 text-sm font-black text-white shadow-md border-b-[4px] border-rose-850 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer"
                id="confirm-exit-btn"
              >
                Sim, Sair da Lição
              </button>
              
              <button
                onClick={() => setShowExitConfirm(false)}
                className="w-full rounded-2xl bg-white/10 hover:bg-white/15 py-3 text-sm font-bold text-slate-300 transition-all cursor-pointer"
                id="cancel-exit-btn"
              >
                Não, Continuar Estudando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
