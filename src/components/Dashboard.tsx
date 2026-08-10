import React, { useState } from "react";
import { Lock, Check, Play, Star, Flame, Trophy, Award, Sparkles, Compass, Heart, Bot, SquareTerminal, Code, MessageSquare, Lightbulb, RefreshCw, Copy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Track, TrackModule, Lesson, UserProgress } from "../types";
import { ACHIEVEMENTS, getLevelFromXP, getXPForNextLevel, getXPThresholdForCurrentLevel } from "../data";
import Mascot from "./Mascot";

const CODE_TIPS = [
  {
    language: "javascript",
    title: "Desestruturação de Objetos",
    description: "Extraia valores de propriedades de objetos de forma rápida e elegante diretamente em variáveis locais.",
    code: `const usuario = { nome: "Yuki", cargo: "Dev" };\nconst { nome, cargo } = usuario;\nconsole.log(nome); // "Yuki"`,
    why: "Evita repetir 'usuario.propriedade' várias vezes, mantendo o código mais enxuto e legível."
  },
  {
    language: "python",
    title: "List Comprehensions",
    description: "Crie novas listas de forma rápida e concisa a partir de elementos filtrados/modificados de outras sequências.",
    code: `numeros = [1, 2, 3, 4]\nquadrados = [n**2 for n in numeros if n % 2 == 0]\nprint(quadrados) # [4, 16]`,
    why: "List Comprehension é altamente performático em Python e substitui loops longos de 3 ou 4 linhas por apenas uma."
  },
  {
    language: "javascript",
    title: "Operador de Coalescência Nula (??)",
    description: "Retorna o operando do lado direito quando o operando do lado esquerdo é 'null' ou 'undefined'. Diferente do operador OU (||), ele não substitui strings vazias ou o número 0.",
    code: `const pontuacao = 0;\nconst valorFinal = pontuacao ?? 10;\nconsole.log(valorFinal); // 0 (se fosse ||, seria 10)`,
    why: "Evita bugs indesejados ao lidar com valores numéricos zero ou strings vazias que são considerados falsy."
  },
  {
    language: "python",
    title: "Desempacotamento de Tuplas (Unpacking)",
    description: "Atribua valores de uma lista ou tupla para variáveis individuais diretamente em uma única linha.",
    code: `coordenadas = (10, 20)\nx, y = coordenadas\nprint(f"X: {x}, Y: {y}") # X: 10, Y: 20`,
    why: "Muito útil para funções que retornam múltiplos valores ao mesmo tempo sem precisar acessar por índices como [0] ou [1]."
  },
  {
    language: "javascript",
    title: "Método .map() em Arrays",
    description: "Cria um novo array preenchido com os resultados da chamada de uma função fornecida sobre cada elemento da lista original.",
    code: `const precos = [10, 20, 30];\nconst comDesconto = precos.map(p => p * 0.9);\nconsole.log(comDesconto); // [9, 18, 27]`,
    why: "Abordagem puramente funcional, que não altera o array original (evita mutabilidade acidental/efeito colateral)."
  },
  {
    language: "python",
    title: "Manipulação segura com d.get() em Dicionários",
    description: "Evite erros de KeyError ao buscar chaves que possam não existir em um dicionário informando um valor padrão de fallback.",
    code: `config = {"tema": "escuro"}\nidioma = config.get("idioma", "pt-BR")\nprint(idioma) # "pt-BR"`,
    why: "Evita quebrar o fluxo do sistema caso a chave não exista no objeto de configuração ou resposta de API."
  },
  {
    language: "javascript",
    title: "Template Literals",
    description: "Interpole expressões em strings usando crases (backticks) de modo direto e limpo, sem concatenações de operador (+).",
    code: `const linguagem = "JS";\nconsole.log(\`Amo programar em \${linguagem}!\`);\n// "Amo programar em JS!"`,
    why: "Torna a leitura e formatação de strings dinâmicas muito mais intuitivas e fáceis de editar."
  },
  {
    language: "python",
    title: "O Gerenciador de Contexto 'with'",
    description: "Garante o fechamento automático de arquivos e liberação de recursos após o uso, mesmo em caso de falhas ou exceptions.",
    code: `with open("dados.txt", "w") as arq:\n    arq.write("Olá Mundo!")\n# arquivo já está fechado aqui de forma segura`,
    why: "Previne vazamento de memória e bloqueio de leitura de arquivos no sistema operacional."
  }
];

interface DashboardProps {
  currentTrack: Track;
  progress: UserProgress;
  onStartLesson: (lesson: Lesson, module: TrackModule) => void;
  onSwitchView: (view: "dashboard" | "playground" | "chatbot" | "duel") => void;
  user: { id: string; email: string; username: string } | null;
}

export default function Dashboard({
  currentTrack,
  progress,
  onStartLesson,
  onSwitchView,
  user,
}: DashboardProps) {
  const [selectedLesson, setSelectedLesson] = useState<{ lesson: Lesson; module: TrackModule } | null>(null);
  const [currentTipIndex, setCurrentTipIndex] = useState(() => Math.floor(Math.random() * CODE_TIPS.length));
  const [copied, setCopied] = useState(false);
  
  // States for "Dica do Codinho" Gemini advice
  const [isAdviceModalOpen, setIsAdviceModalOpen] = useState(false);
  const [adviceText, setAdviceText] = useState("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [adviceError, setAdviceError] = useState("");

  const handleFetchAdvice = async () => {
    setIsAdviceModalOpen(true);
    setLoadingAdvice(true);
    setAdviceError("");
    try {
      const response = await fetch("/api/gemini/advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress }),
      });
      const data = await response.json();
      if (data.success) {
        setAdviceText(data.text);
      } else {
        setAdviceError(data.error || "Algo deu errado ao se conectar com os satélites do Codinho!");
      }
    } catch (err: any) {
      setAdviceError("Erro de conexão. Verifique se o servidor backend do Codelingo está online.");
    } finally {
      setLoadingAdvice(false);
    }
  };

  const renderAdviceMarkdown = (text: string) => {
    return text.split("\n").map((line, idx) => {
      let currentLine = line.trim();
      if (!currentLine) return <div key={idx} className="h-2" />;

      const isList = currentLine.startsWith("-") || currentLine.startsWith("*");
      if (isList) {
        currentLine = currentLine.substring(1).trim();
      }

      const parts = currentLine.split(/(\*\*[^*]+\*\*)/g);
      const content = parts.map((part, pIdx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={pIdx} className="text-amber-400 font-black">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (isList) {
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-300 leading-relaxed mb-1.5" id={`list-item-${idx}`}>
            {content}
          </li>
        );
      }

      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-2.5" id={`para-${idx}`}>
          {content}
        </p>
      );
    });
  };

  const handleNextTip = () => {
    let nextIndex;
    do {
      nextIndex = Math.floor(Math.random() * CODE_TIPS.length);
    } while (nextIndex === currentTipIndex && CODE_TIPS.length > 1);
    setCurrentTipIndex(nextIndex);
  };

  const handleCopyToSandbox = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
    onSwitchView("playground");
  };

  // Heuristic mock ranking of programmers for competitive Duolingo League feel!
  const mockRanking = [
    { name: `${user?.username || "Yuki"} (Você)`, xp: progress.xp, avatar: "💻", isUser: true },
    { name: "Alini_PyDev", xp: 180, avatar: "🦄", isUser: false },
    { name: "Lucas_Coffee_Coder", xp: 140, avatar: "☕", isUser: false },
    { name: "Pedro_no_Semi_Colon", xp: 90, avatar: "🐱", isUser: false },
    { name: "Isabela_Flexbox", xp: 45, avatar: "🦊", isUser: false }
  ].sort((a, b) => b.xp - a.xp);

  // Codinho tips for current track
  const getTips = () => {
    switch (currentTrack.id) {
      case "javascript":
        return "No JavaScript, declare variáveis com 'let' e use 'console.log' para descobrir o que está acontecendo! 💻🦉";
      case "python":
        return "Em Python, use indentação por espaços em vez das chaves '{ }'. É muito mais limpo e elegante! 🐍🦉";
      case "html_css":
        return "No HTML/CSS, lembre: Margin puxa por fora, Padding respira por dentro! 🕸️🦉";
      default:
        return "Errar códigos é parte da jornada de aprendizagem. Encare com leveza e tente novamente! 🦉✨";
    }
  };

  const getAchievementIcon = (iconName: string, completed: boolean) => {
    const className = "h-5 w-5";
    switch (iconName) {
      case "Code": return <Code className={className} />;
      case "MessageSquare": return <MessageSquare className={className} />;
      case "Sparkles": return <Sparkles className={className} />;
      case "Flame": return <Flame className={className} />;
      case "Award": return <Award className={className} />;
      case "Heart": return <Heart className={className} />;
      default: return <Trophy className={className} />;
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12 relative" id="dashboard-container">
      {/* Immersive background decoration */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_#1e1b4b_0%,_transparent_75%)] opacity-30 pointer-events-none z-0"></div>

      {/* LEFT & CENTER PANEL: Main Trail / Caminho do Conhecimento */}
      <div className="lg:col-span-8 flex flex-col items-center z-10" id="learning-trail-section">
        {/* Track Banner */}
        <div className={`relative mb-8 w-full overflow-hidden rounded-3xl bg-gradient-to-r ${currentTrack.color} p-6 text-white shadow-xl shadow-indigo-950/45`}>
          <div className="relative z-10">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              Trilha Principal
            </span>
            <h1 className="mt-3 font-sans font-black text-3xl md:text-4xl tracking-tight text-white">
              {currentTrack.name} {progress.knowledgeLevel ? (
                progress.knowledgeLevel === "beginner"
                  ? "Iniciante"
                  : progress.knowledgeLevel === "intermediate"
                  ? "Intermediário"
                  : "Avançado"
              ) : "Iniciante"}
            </h1>
            <p className="mt-2 text-sm text-white/90 max-w-lg leading-relaxed">
              {currentTrack.description}
            </p>
          </div>
          <div className="absolute right-[-20px] bottom-[-20px] opacity-15">
            <Bot size={180} />
          </div>
        </div>

        {/* Dica de Código do Dia Card */}
        {CODE_TIPS[currentTipIndex] && (() => {
          const tip = CODE_TIPS[currentTipIndex];
          return (
            <div className="relative mb-8 w-full rounded-3xl border border-white/10 bg-[#0a0c14]/80 p-5 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-300" id="daily-code-tip-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Lightbulb className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-sans font-black text-xs md:text-sm text-slate-100">
                      Dica de Código do Dia
                    </h3>
                    <p className="text-[10px] text-slate-400">Expandindo o seu arsenal de desenvolvimento 🚀</p>
                  </div>
                </div>
                {tip.language === "javascript" ? (
                  <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    JavaScript
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-blue-500/10 border border-blue-500/20 text-blue-400">
                    Python
                  </span>
                )}
              </div>

              <div className="mt-4">
                <h4 className="font-sans font-bold text-sm text-slate-200">
                  {tip.title}
                </h4>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  {tip.description}
                </p>

                {/* Elegant pre-styled code block */}
                <div className="relative group/code">
                  <pre className="mt-3 bg-[#05070a]/90 border border-white/5 rounded-2xl p-4 font-mono text-xs text-indigo-300 leading-relaxed overflow-x-auto whitespace-pre">
                    <code>{tip.code}</code>
                  </pre>
                  <button
                    onClick={() => handleCopyToSandbox(tip.code)}
                    className="absolute top-3 right-3 opacity-0 group-hover/code:opacity-100 transition-opacity bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white p-1.5 rounded-lg border border-white/10"
                    title="Copiar e Testar"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 rounded-xl bg-white/5 border border-white/5 p-3 text-[11px] text-slate-300 leading-normal">
                  <strong className="text-amber-400 text-xs mr-1">💡 Por que usar?</strong>
                  {tip.why}
                </div>
              </div>

              {/* Action Buttons to rotate and test */}
              <div className="mt-5 flex flex-wrap gap-2 justify-between items-center border-t border-white/5 pt-4">
                <button
                  onClick={handleNextTip}
                  className="flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-300 border border-white/10 transition-all cursor-pointer"
                  title="Mostrar nova dica útil"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Gerar Outra Dica</span>
                </button>

                <button
                  onClick={() => handleCopyToSandbox(tip.code)}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500 hover:text-white px-3.5 py-2 text-xs font-black text-indigo-300 transition-all cursor-pointer shadow-sm border border-indigo-500/20"
                >
                  <SquareTerminal className="h-3.5 w-3.5" />
                  <span>{copied ? "Copiado!" : "Testar no Sandbox →"}</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* The Vertical Progression Ladder (Duolingo Style Bubble Tree) */}
        <div className="relative flex w-full flex-col items-center gap-12 py-4" id="trail-nodes">
          {/* Sutil connecting path line */}
          <div className="absolute top-10 bottom-10 w-2 bg-gradient-to-b from-indigo-500/80 to-purple-500/20 rounded-full" />

          {currentTrack.modules.map((module, mIdx) => {
            return (
              <div key={module.id} className="w-full flex flex-col items-center">
                {/* Module Header Card */}
                <div className="z-10 mb-8 w-full rounded-2xl bg-[#0a0c14]/80 border border-white/10 p-4 text-center shadow-lg backdrop-blur-md">
                  <h3 className="font-sans font-extrabold text-sm text-indigo-400 uppercase tracking-wider">
                    {module.title}
                  </h3>
                  <p className="font-sans font-bold text-slate-200 text-sm mt-1">
                    {module.description}
                  </p>
                </div>

                {/* Lesson Nodes inside module */}
                <div className="flex flex-col items-center gap-10 w-full">
                  {module.lessons.map((lesson, lIdx) => {
                    const isCompleted = progress.completedLessonIds.includes(lesson.id);
                    // A lesson is unlocked if it is the first lock or if the previous lesson is completed
                    let isUnlocked = false;
                    
                    if (mIdx === 0 && lIdx === 0) {
                      isUnlocked = true;
                    } else {
                      // Get flat list of previous lessons in this track
                      const flatLessons: string[] = [];
                      currentTrack.modules.forEach((mod) => {
                        mod.lessons.forEach((les) => {
                          flatLessons.push(les.id);
                        });
                      });
                      
                      const currentLessonIndex = flatLessons.indexOf(lesson.id);
                      if (currentLessonIndex > 0) {
                        const previousLessonId = flatLessons[currentLessonIndex - 1];
                        isUnlocked = progress.completedLessonIds.includes(previousLessonId);
                      } else {
                        // Check previous module last lesson
                        const prevMod = currentTrack.modules[mIdx - 1];
                        if (prevMod && prevMod.lessons.length > 0) {
                          const lastId = prevMod.lessons[prevMod.lessons.length - 1].id;
                          isUnlocked = progress.completedLessonIds.includes(lastId);
                        }
                      }
                    }

                    // Zig zag horizontal shift for traditional Duolingo layout look!
                    const offsetClass = lIdx % 3 === 0 
                      ? "md:translate-x-0" 
                      : lIdx % 3 === 1 
                        ? "md:translate-x-12" 
                        : "md:translate-x-[-48px]";

                    return (
                      <div 
                        key={lesson.id} 
                        className={`relative flex flex-col items-center ${offsetClass} z-10 transition-transform hover:scale-105`}
                      >
                        {/* Bubble node circle */}
                        <button
                          onClick={() => isUnlocked ? setSelectedLesson({ lesson, module }) : null}
                          disabled={!isUnlocked}
                          className={`relative flex h-20 w-20 items-center justify-center rounded-full border-b-[6px] shadow-md transition-all active:translate-y-1 active:border-b-[1px] ${
                            isCompleted
                              ? "bg-green-500 border-green-700 hover:bg-green-400 text-white shadow-[0_0_30px_rgba(34,197,94,0.35)]"
                              : isUnlocked
                                ? "node-active-glow bg-indigo-500 border-indigo-700 hover:bg-indigo-400 text-white font-black shadow-[0_0_40px_rgba(99,102,241,0.55)] outline outline-4 outline-indigo-500/25"
                                : "bg-slate-900 border-slate-950 text-slate-600 opacity-40 cursor-not-allowed"
                          }`}
                          title={lesson.title}
                        >
                          {isCompleted ? (
                            <Check className="h-8 w-8 stroke-[4px]" />
                          ) : isUnlocked ? (
                            <Star className="h-8 w-8 fill-amber-100" />
                          ) : (
                            <Lock className="h-7 w-7 text-slate-500" />
                          )}

                          {/* Level counter tag */}
                          <div className={`absolute -bottom-3 rounded-full border px-2 py-0.5 text-[9px] font-bold shadow-sm ${
                            isCompleted ? "bg-green-950 text-green-300 border-green-800" : isUnlocked ? "bg-indigo-950 text-indigo-300 border-indigo-800" : "bg-[#0a0c14] text-slate-500 border-white/5"
                          }`}>
                            Lvl {lIdx + mIdx * 2 + 1}
                          </div>
                        </button>

                        {/* Hover hint/Label name of lesson */}
                        <div className="mt-4 text-center max-w-[150px]">
                          <span className={`block text-xs font-black tracking-tight ${isUnlocked ? 'text-slate-200' : 'text-slate-500'}`}>
                            {lesson.title}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Lesson Card Dialog overlay */}
        <AnimatePresence>
          {selectedLesson && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070a]/80 p-4 backdrop-blur-md"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className="w-full max-w-md rounded-3xl bg-[#0a0c14] p-6 shadow-2xl border border-white/15 text-slate-250"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`rounded-xl px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300 bg-indigo-950/60 border border-indigo-500/20`}>
                    Nível Desbloqueado!
                  </span>
                  <span className="flex items-center gap-1 font-mono text-xs font-bold text-amber-400">
                    <Award className="h-4 w-4 fill-amber-400" />
                    +40 XP
                  </span>
                </div>

                <h2 className="font-sans font-extrabold text-2xl text-white tracking-tight leading-tight">
                  {selectedLesson.lesson.title}
                </h2>
                <p className="mt-2 text-sm text-slate-350 leading-relaxed">
                  {selectedLesson.lesson.description}
                </p>

                <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    Regras do Jogo
                  </div>
                  <p className="text-xs text-indigo-200 leading-relaxed mt-1">
                    Responda exercícios práticos de completar lacunas, múltipla escolha e organizar blocos. Evite errar para não queimar suas {progress.hearts} vidas!
                  </p>
                </div>

                {/* Action buttons */}
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setSelectedLesson(null)}
                    className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-extrabold text-slate-400 hover:bg-white/10 hover:text-slate-200 transition-all cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => {
                      onStartLesson(selectedLesson.lesson, selectedLesson.module);
                      setSelectedLesson(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-500/30 border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-white shrink-0" />
                    Iniciar
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Codinho Study advice modal */}
        <AnimatePresence>
          {isAdviceModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070a]/80 p-4 backdrop-blur-md"
              id="codinho-advice-modal"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className="w-full max-w-md rounded-3xl bg-[#0a0c14] p-6 shadow-2xl border border-white/15 text-slate-250 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-450 border border-amber-500/20">
                      <Lightbulb className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="font-sans font-black text-sm text-slate-100 uppercase tracking-tight">
                      Conselho do Codinho 🦉
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsAdviceModalOpen(false)}
                    className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                    title="Fechar"
                    id="close-advice-modal-x"
                  >
                    <RefreshCw className="h-3.5 w-3.5 rotate-45" />
                  </button>
                </div>

                {loadingAdvice ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
                    <div className="relative flex h-14 w-14 items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin" />
                      <Mascot emotion="excited" size={42} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-200">Consultando o oráculo neural...</p>
                      <p className="text-[10px] text-indigo-400/95 mt-1 animate-pulse">O Codinho está preparando um conselho fofo para você! 🦉✨</p>
                    </div>
                  </div>
                ) : adviceError ? (
                  <div className="py-4">
                    <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-center">
                      <p className="text-xs text-rose-300 leading-relaxed font-medium">
                        {adviceError}
                      </p>
                    </div>
                    <button
                      onClick={handleFetchAdvice}
                      className="mt-4 w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-2.5 text-xs font-bold text-white transition-all shadow-md cursor-pointer"
                    >
                      Tentar Novamente
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    {/* Mascot illustration */}
                    <div className="flex items-center gap-3.5 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl p-3 mb-4">
                      <Mascot emotion="excited" size={54} />
                      <div>
                        <p className="text-[11px] font-black text-indigo-300">CONSELHO PERSONALIZADO</p>
                        <p className="text-[10px] text-slate-400">Com base nos seus {progress.xp} XP acumulados</p>
                      </div>
                    </div>

                    {/* Render advice with layout scroll */}
                    <div className="max-h-[260px] overflow-y-auto pr-1 text-left custom-scrollbar" id="advice-content-container">
                      {renderAdviceMarkdown(adviceText)}
                    </div>

                    {/* Close and actions */}
                    <div className="mt-6 flex gap-2 border-t border-white/5 pt-4">
                      <button
                        onClick={() => setIsAdviceModalOpen(false)}
                        className="flex-1 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 py-3 text-xs font-extrabold text-slate-300 transition-all cursor-pointer"
                        id="close-advice-modal-btn"
                      >
                        Entendido!
                      </button>
                      <button
                        onClick={() => {
                          setIsAdviceModalOpen(false);
                          onSwitchView("playground");
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-xs font-black text-white hover:text-white transition-all shadow-md cursor-pointer"
                        id="advice-test-sandbox-btn"
                      >
                        <SquareTerminal className="h-3.5 w-3.5" />
                        Testar no Playground
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* RIGHT SIDE PANEL: Mascot, Achievements, simulated Ranking */}
      <div className="lg:col-span-4 flex flex-col gap-6 z-10" id="sidebar-achievements-ranking">
        {/* Mascot Talk Bubble Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14]/75 p-6 shadow-xl backdrop-blur-md flex flex-col items-center text-center animate-in fade-in slide-in-from-right-4 duration-300">
          <Mascot emotion={progress.hearts === 0 ? "sad" : progress.xp > 60 ? "excited" : "happy"} size={130} />
          
          <div className="relative mt-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/20 p-3 text-xs leading-relaxed text-emerald-300 font-semibold max-w-sm">
            <span className="absolute top-[-8px] left-[50%] translate-x-[-50%] border-x-8 border-b-8 border-transparent border-b-emerald-950/40" />
            {getTips()}
          </div>

          <div className="mt-4 flex flex-col gap-2 w-full">
            <button 
              onClick={handleFetchAdvice}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500/10 to-yellow-500/10 hover:from-amber-400/20 hover:to-yellow-500/20 text-xs font-black text-amber-300 py-2.5 border border-amber-500/35 transition-all shadow-md shadow-amber-950/20 cursor-pointer"
              id="get-codinho-advice-btn"
            >
              <Lightbulb className="h-4 w-4 text-amber-400 animate-bounce" />
              💡 Dica do Codinho
            </button>

            <button 
              onClick={() => onSwitchView("chatbot")}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/5 hover:bg-white/10 py-2.5 text-xs font-semibold text-slate-300 border border-white/10 transition-all cursor-pointer"
              id="chat-codinho-btn"
            >
              <Bot className="h-4 w-4 text-indigo-400" />
              Conversar com o Codinho IA
            </button>
          </div>
        </div>

        {/* Level Progression Status card */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14]/70 p-6 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-right-4 duration-320">
          <div className="flex items-center justify-between">
            <h3 className="font-sans font-black text-sm text-slate-200 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Seu Progresso
            </h3>
            <span className="font-mono text-xs font-black text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-0.5 rounded-lg">
              Nível {getLevelFromXP(progress.xp)}
            </span>
          </div>

          <div className="mt-4">
            {(() => {
              const currentLevel = getLevelFromXP(progress.xp);
              const minXP = getXPThresholdForCurrentLevel(currentLevel);
              const maxXP = getXPForNextLevel(currentLevel);
              const totalNeeded = maxXP - minXP;
              const currentProgress = progress.xp - minXP;
              const percent = Math.min(100, Math.round((currentProgress / totalNeeded) * 100));

              return (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-[11px] font-bold text-slate-400 leading-tight">
                    <span>{progress.xp} XP total</span>
                    <span>{maxXP - progress.xp} XP para o Lvl {currentLevel + 1}</span>
                  </div>

                  {/* Aesthetic Gauge */}
                  <div className="relative h-3.5 w-full rounded-full bg-[#05070a] border border-white/5 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.4)] transition-all duration-300" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <span className="text-[10px] text-slate-500 font-bold uppercase mt-1 block">
                    Conquistas: {ACHIEVEMENTS.filter(a => a.requirementsMet(progress)).length} de {ACHIEVEMENTS.length}
                  </span>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Modo Duelo IA Callout Banner */}
        <div 
          onClick={() => onSwitchView("duel")}
          className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-[#0c0f2b] to-[#12163d] p-5 text-white shadow-xl flex items-center gap-4 cursor-pointer hover:scale-[1.01] hover:border-indigo-400/50 transition-all group relative overflow-hidden"
          id="duel-callout-banner"
        >
          {/* Subtle glowing background indicator */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 blur-xl rounded-full pointer-events-none" />
          
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.35)]">
            ⚔️
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="font-bold text-xs lg:text-sm text-white">Duelo IA: Desafio Cronometrado</h4>
              <span className="text-[8px] font-black uppercase text-indigo-300 bg-indigo-950/60 border border-indigo-500/25 px-1.5 py-0.5 rounded-md animate-pulse">
                Bônus XP
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1 leading-snug">
              Enfrente bots em uma corrida rápida de lógica e acumule bônus incríveis de XP!
            </p>
          </div>
        </div>

        {/* Sandbox quick path helper banner */}
        <div 
          onClick={() => onSwitchView("playground")}
          className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c0f1a] to-[#121626] p-5 text-white shadow-xl flex items-center gap-4 cursor-pointer hover:scale-[1.01] hover:border-white/20 transition-all"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <SquareTerminal className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">Sandbox Interativa</h4>
            <p className="text-[11px] text-slate-350 mt-0.5 leading-snug">
              Escreva JavaScript puro e veja a execução em tempo real! Perfeito para rascunhar.
            </p>
          </div>
        </div>

        {/* Achievements / Conquistas */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14]/70 p-6 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-right-4 duration-340">
          <h3 className="font-sans font-black text-lg text-white flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-amber-400 fill-amber-950/50" />
            Suas Conquistas
          </h3>

          <div className="flex flex-col gap-4">
            {ACHIEVEMENTS.map((ach) => {
              const completed = ach.requirementsMet(progress);
              return (
                <div key={ach.id} className="flex gap-3 items-start border-b border-white/5 pb-3 last:border-0 last:pb-0">
                  <div className={`p-2 rounded-xl shrink-0 ${completed ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-900 shadow-md shadow-amber-500/20' : 'bg-slate-900 border border-white/5 text-slate-550'}`}>
                    {getAchievementIcon(ach.icon, completed)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-black block truncate ${completed ? 'text-white' : 'text-slate-500'}`}>
                        {ach.title}
                      </span>
                      {completed ? (
                        <span className="text-[9px] font-black uppercase text-emerald-400 bg-emerald-950/60 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
                          Concluído
                        </span>
                      ) : (
                        <span className="text-[9px] font-semibold text-slate-500">
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5 leading-normal">
                      {ach.description}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Competitive Arena League / Ranking Semanal */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0c14]/70 p-6 shadow-xl backdrop-blur-md">
          <h3 className="font-sans font-black text-lg text-white flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-indigo-400 fill-indigo-950/50" />
            Arena Estagiários
          </h3>

          <div className="flex flex-col gap-2">
            {mockRanking.map((user, idx) => (
              <div 
                key={user.name} 
                className={`flex items-center justify-between rounded-xl p-2.5 transition-all ${
                  user.isUser 
                    ? "bg-indigo-950/30 border border-indigo-500/30 font-extrabold shadow-md shadow-indigo-950/10 animate-pulse" 
                    : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-extrabold text-slate-550 w-4">
                    #{idx + 1}
                  </span>
                  <span className="text-lg">{user.avatar}</span>
                  <span className={`text-xs truncate max-w-[120px] ${user.isUser ? 'text-indigo-300' : 'text-slate-300 font-medium'}`}>
                    {user.name}
                  </span>
                </div>
                <span className="font-mono text-xs font-extrabold text-slate-200">
                  {user.xp} <span className="text-[9px] font-bold text-slate-400">XP</span>
                </span>
              </div>
            ))}
          </div>
          <p className="text-[9px] text-slate-500 mt-3 text-center leading-relaxed">
            Seu ranking atualiza a cada exercício completado. Suba para a Divisão Sênior! 🚀
          </p>
        </div>
      </div>
    </div>
  );
}
