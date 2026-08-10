import React, { useState, useEffect, useRef } from "react";
import { Swords, Bot, Timer, Award, Play, CheckCircle2, XCircle, ArrowRight, Sparkles, Cpu, Trophy, Gamepad2 } from "lucide-react";
import { UserProgress, TrackId } from "../types";
import { SoundEffects } from "./SoundEffects";
import Mascot from "./Mascot";

interface DuelProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onBackToDashboard: () => void;
}

interface Opponent {
  id: string;
  name: string;
  subName: string;
  avatarEmotion: "happy" | "thinking" | "excited" | "neutral";
  difficulty: "Fácil" | "Médio" | "Lendário";
  speedLabel: string;
  solveTime: number; // in seconds
  accuracy: number;  // percent correct (0-100)
  xpBonus: number;
  bgGradient: string;
  accentBorder: string;
  textColor: string;
  description: string;
}

interface DuelQuestion {
  id: string;
  title: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

const DUEL_OPPONENTS: Opponent[] = [
  {
    id: "opp_easy",
    name: "Robô Estagiário",
    subName: "Bit-Byte 0.1",
    avatarEmotion: "neutral",
    difficulty: "Fácil",
    speedLabel: "Lento (24 seg)",
    solveTime: 24,
    accuracy: 60,
    xpBonus: 15,
    bgGradient: "from-teal-900/60 to-emerald-950/60",
    accentBorder: "border-teal-500/30 hover:border-teal-400/60",
    textColor: "text-teal-400",
    description: "Um robozinho simpático que ainda está aprendendo a declarar loops. Perfeito para aquecer!"
  },
  {
    id: "opp_medium",
    name: "IA Chatbot",
    subName: "Codinho Gpt",
    avatarEmotion: "thinking",
    difficulty: "Médio",
    speedLabel: "Rápido (14 seg)",
    solveTime: 14,
    accuracy: 80,
    xpBonus: 35,
    bgGradient: "from-indigo-900/60 to-purple-950/60",
    accentBorder: "border-indigo-500/30 hover:border-indigo-400/60",
    textColor: "text-indigo-400",
    description: "Um assistente inteligente de chat. Processamento rápido e ótimo com lógica condicional!"
  },
  {
    id: "opp_hard",
    name: "Super-Hiper-Tensor",
    subName: "Deep Learning 4.0",
    avatarEmotion: "excited",
    difficulty: "Lendário",
    speedLabel: "Instantâneo (8 seg)",
    solveTime: 8,
    accuracy: 95,
    xpBonus: 60,
    bgGradient: "from-rose-900/60 to-red-950/60",
    accentBorder: "border-rose-500/30 hover:border-rose-400/60",
    textColor: "text-rose-450",
    description: "Uma IA neural massiva de múltiplos parâmetros. Resoluções na velocidade da luz!"
  }
];

// Pool of interesting logical questions per track
const DUEL_QUESTIONS: Record<TrackId, DuelQuestion[]> = {
  javascript: [
    {
      id: "js_dq1",
      title: "Somando Valores Estranhos",
      question: "Qual será o valor final impresso dessa operação aritmética?",
      codeSnippet: "let res = 10 + 20 + \"30\";\nconsole.log(res);",
      options: ["60", "3030", "102030", "TypeError"],
      correctAnswerIndex: 1, // "3030"
      explanation: "A primeira parte faz somas numéricas (10 + 20 = 30). Depois, ao somar com a string \"30\", o JS concatena gerando \"3030\"."
    },
    {
      id: "js_dq2",
      title: "Identidade Estrita",
      question: "O que resultará no console ao rodar o comando de comparação estrita?",
      codeSnippet: "console.log(5 == \"5\" && 5 === \"5\");",
      options: ["true e true", "true e false", "false e true", "false e false"],
      correctAnswerIndex: 1, // "true e false"
      explanation: "O operador de igualdade solta (==) converte tipos e retorna true. O de igualdade estrita (===) não faz conversão e avalia como false."
    },
    {
      id: "js_dq3",
      title: "Referência ou Cópia?",
      question: "Qual o valor do primeiro item de 'arr1' após modificarmos 'arr2'?",
      codeSnippet: "let arr1 = [1, 2, 3];\nlet arr2 = arr1;\narr2[0] = 99;\nconsole.log(arr1[0]);",
      options: ["1", "99", "undefined", "NaN"],
      correctAnswerIndex: 1, // 99
      explanation: "Arrays em JavaScript são passados por referência. Modificar 'arr2' altera diretamente o objeto na memória compartilhado com 'arr1'."
    },
    {
      id: "js_dq4",
      title: "Valores Falsy",
      question: "Qual desses valores NÃO é considerado 'falsy' em avaliações booleanas?",
      options: ["0 (zero)", "\"\" (string vazia)", "[] (array vazio)", "undefined"],
      correctAnswerIndex: 2, // "[] (array vazio)"
      explanation: "Em JS, arrays vazios '[]' e objetos vazios '{}' são truthy e avaliam para verdadeiro!"
    },
    {
      id: "js_dq5",
      title: "Método de Array",
      question: "Qual método nativo adiciona um ou mais elementos ao INÍCIO de um array?",
      options: ["push()", "unshift()", "shift()", "pop()"],
      correctAnswerIndex: 1, // "unshift()"
      explanation: "unshift() adiciona itens ao início do array. push() adiciona ao fim. shift() remove do início."
    }
  ],
  python: [
    {
      id: "py_dq1",
      title: "Multiplicação de Listas",
      question: "Qual é a saída gerada ao tentar multiplicar uma lista por um inteiro?",
      codeSnippet: "x = [1, 2]\nprint(x * 3)",
      options: ["[3, 6]", "[1, 2, 1, 2, 1, 2]", "[1, 2, 3]", "TypeError"],
      correctAnswerIndex: 1,
      explanation: "Em Python, multiplicar uma lista por um número N repete os elementos daquela lista N vezes."
    },
    {
      id: "py_dq2",
      title: "Divisão Inteira",
      question: "Qual o valor impresso no shell pelo operador de divisão de piso de Python?",
      codeSnippet: "print(7 // 2)",
      options: ["3.5", "3", "4", "0"],
      correctAnswerIndex: 1,
      explanation: "O operador '//' realiza a divisão inteira (piso), descartando a parte fracionária do resultado."
    },
    {
      id: "py_dq3",
      title: "Identação Crítica",
      question: "O que acontece ao tentar rodar este bloco de decisão lógico?",
      codeSnippet: "if True:\nprint(\"Olá\")",
      options: ["Imprime \"Olá\"", "SyntaxError", "IndentationError", "Retorna None"],
      correctAnswerIndex: 2,
      explanation: "Python usa blocos delimitados por recuo (espaços/identação). A ausência de indentação provoca um erro IndentationError."
    },
    {
      id: "py_dq4",
      title: "Fatiamento de Tupla",
      question: "Qual valor é extraído pelo fatiamento negativo da lista?",
      codeSnippet: "valores = [10, 20, 30, 40]\nprint(valores[-2])",
      options: ["40", "30", "20", "IndexError"],
      correctAnswerIndex: 1, // 30
      explanation: "Índices negativos começam de trás para frente. -1 é o último (40) e -2 é o penúltimo (30)."
    }
  ],
  html_css: [
    {
      id: "hc_dq1",
      title: "O Peso da Cascata",
      question: "Se um elemento tem a classe 'texto' e o ID 'destaque', qual regra CSS abaixo tem a maior especificidade?",
      codeSnippet: "/* Opção 1: */ .texto { color: blue; }\n/* Opção 2: */ #destaque { color: red; }\n/* Opção 3: */ div p { color: green; }",
      options: [".texto (Classe)", "#destaque (ID)", "div p (Tags combinadas)", "Todas têm o mesmo peso"],
      correctAnswerIndex: 1,
      explanation: "IDs em CSS possuem maior especificidade/prioridade e vencem a classificação contra seletores de classes e elementos simples."
    },
    {
      id: "hc_dq2",
      title: "Box Model",
      question: "Deseja-se criar distância EXTERNA entre elementos. Qual propriedade do Box Model realiza isso?",
      options: ["padding", "margin", "border", "gap"],
      correctAnswerIndex: 1,
      explanation: "A propriedade 'margin' define o espaço em branco ao redor e fora das bordas do elemento. O padding define a distância interna."
    },
    {
      id: "hc_dq3",
      title: "Entendendo o Flexbox",
      question: "Qual valor para 'justify-content' distribui itens de forma uniforme com espaçamento igual no início e final?",
      options: ["space-between", "space-around", "space-evenly", "center"],
      correctAnswerIndex: 2,
      explanation: "'space-evenly' garante que o espaço entre dois itens adjacentes e as bordas de início/fim seja exatamente idêntico."
    }
  ]
};

export default function Duel({ progress, onUpdateProgress, onBackToDashboard }: DuelProps) {
  const currentTrackId = progress.currentTrack;

  // Screen state: "select" | "countdown" | "battle" | "result"
  const [screen, setScreen] = useState<"select" | "countdown" | "battle" | "result">("select");
  const [selectedOpponent, setSelectedOpponent] = useState<Opponent | null>(null);
  
  // Game state
  const [questions, setQuestions] = useState<DuelQuestion[]>([]);
  const [currentRound, setCurrentRound] = useState<number>(0); // 0, 1, 2 (Total 3 rounds)
  const [userScore, setUserScore] = useState<number>(0);
  const [botScore, setBotScore] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]); // indexes selected by user
  
  // Active round state
  const [userAnswered, setUserAnswered] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [botAnswered, setBotAnswered] = useState<boolean>(false);
  const [botCorrect, setBotCorrect] = useState<boolean>(false);
  
  // Timers and counters
  const [timeLeft, setTimeLeft] = useState<number>(30); // 30 seconds for user limit
  const [botTimeLeft, setBotTimeLeft] = useState<number>(0); // How long bot takes
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const botTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize questions
  const startDuelSetup = (opponent: Opponent) => {
    setSelectedOpponent(opponent);
    SoundEffects.playSuccess();
    
    // Select questions
    const pool = DUEL_QUESTIONS[currentTrackId] || DUEL_QUESTIONS.javascript;
    // Shuffle pool and select 3 questions
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);
    
    setQuestions(selected);
    setCurrentRound(0);
    setUserScore(0);
    setBotScore(0);
    setUserAnswers([]);
    
    // Move to 3-second ready countdown
    setScreen("countdown");
  };

  // Pre-game countdown effect
  const [prepCount, setPrepCount] = useState(3);
  useEffect(() => {
    if (screen !== "countdown") return;
    
    setPrepCount(3);
    const interval = setInterval(() => {
      setPrepCount((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setScreen("battle");
          setupRound(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [screen]);

  // Round Setup
  const setupRound = (roundIdx: number) => {
    if (!selectedOpponent) return;
    
    setCurrentRound(roundIdx);
    setUserAnswered(false);
    setSelectedOption(null);
    setBotAnswered(false);
    setBotCorrect(false);
    setTimeLeft(32); // 32 seconds timer

    // Calculate Bot response time for this round (a bit randomized around opponent.solveTime)
    const factor = 0.8 + Math.random() * 0.4; // 80% to 120% of base
    const finalBotTime = Math.max(3, Math.round(selectedOpponent.solveTime * factor));
    setBotTimeLeft(finalBotTime);
  };

  // Core Real-time Ticks
  useEffect(() => {
    if (screen !== "battle" || userAnswered) return;

    // Tick User clock
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time is out! Act as empty answer
          clearInterval(timerRef.current!);
          handleSelectAnswer(-1); // special index for time out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Tick Bot logical action
    botTimerRef.current = setInterval(() => {
      setBotTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(botTimerRef.current!);
          // Bot finishes and answers
          triggerBotResponse();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botTimerRef.current) clearInterval(botTimerRef.current);
    };
  }, [screen, currentRound, userAnswered]);

  const triggerBotResponse = () => {
    if (botAnswered) return;
    
    const isCorrect = Math.random() * 100 <= (selectedOpponent?.accuracy || 75);
    setBotCorrect(isCorrect);
    setBotAnswered(true);
  };

  // User select option callback
  const handleSelectAnswer = (optionIndex: number) => {
    if (userAnswered) return;

    setUserAnswered(true);
    setSelectedOption(optionIndex);
    
    if (timerRef.current) clearInterval(timerRef.current);

    // Make sure bot resolves its answer if not yet resolved
    if (!botAnswered) {
      if (botTimerRef.current) clearInterval(botTimerRef.current);
      triggerBotResponse();
    }

    const currentQ = questions[currentRound];
    const userIsCorrect = optionIndex === currentQ.correctAnswerIndex;
    
    // Who wins the point in this round?
    // Rule: Must be correct. If both correct, who was faster?
    // Note: botTimeLeft represents seconds remaining for bot, so the bot's elapsed time was: selectedOpponent.solveTime - (botTimeLeft state upon callback)
    // Actually, simpler & super exciting: 
    // - If you are correct, you get a point! 
    // - If Bot is correct, it gets a point!
    // - Combined race-track representation!
    
    let userEarnedPoint = false;
    let botEarnedPoint = false;

    if (userIsCorrect) {
      userEarnedPoint = true;
    }
    
    // Bot correctness is determined in triggerBotResponse state
    const botIsCorrect = Math.random() * 100 <= (selectedOpponent?.accuracy || 75);
    if (botIsCorrect) {
      botEarnedPoint = true;
    }

    // Play visual feedback sounds
    if (userIsCorrect) {
      SoundEffects.playSuccess();
      setUserScore((prev) => prev + 1);
    } else {
      SoundEffects.playError();
      setBotScore((prev) => prev + 1);
    }
  };

  const currentQ = questions[currentRound];

  const handleNextRound = () => {
    if (currentRound < 2) {
      setupRound(currentRound + 1);
    } else {
      // Calculate final outcomes
      setScreen("result");
      
      const didWin = userScore > botScore;
      const isDraw = userScore === botScore;

      if (didWin && selectedOpponent) {
        SoundEffects.playSuccess();
        // Reward bonus XP
        const updatedProgress = {
          ...progress,
          xp: progress.xp + selectedOpponent.xpBonus
        };
        onUpdateProgress(updatedProgress);
      } else if (isDraw) {
        // Draw rewards a tiny consolidation prize
        SoundEffects.playSuccess();
        const updatedProgress = {
          ...progress,
          xp: progress.xp + 5
        };
        onUpdateProgress(updatedProgress);
      } else {
        // User lost!
        SoundEffects.playError();
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6" id="duel-arena-wrapper">
      
      {/* SCREEN 1: OPPONENT SELECTION */}
      {screen === "select" && (
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-200" id="selection-screen">
          
          <div className="text-center max-w-xl mx-auto mb-10 mt-1.5">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-3 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Swords className="h-6 w-6" />
            </div>
            
            <h1 className="font-sans font-black text-3xl md:text-4xl text-white tracking-tight">
              Modo Duelo IA ⚔️
            </h1>
            
            <p className="text-sm text-slate-400 leading-relaxed mt-2 font-medium">
              Escolha seu oponente virtual e enfrente-o em um combate cronometrado de lógica! Responda rápido para acumular bônus incríveis de XP.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="opponents-grid">
            {DUEL_OPPONENTS.map((opp) => (
              <div
                key={opp.id}
                onClick={() => startDuelSetup(opp)}
                className={`flex flex-col h-full rounded-3xl border ${opp.accentBorder} bg-gradient-to-b ${opp.bgGradient} p-6 shadow-xl transition-all cursor-pointer transform hover:-translate-y-1.5 relative overflow-hidden`}
              >
                {/* Glowing neon halo behind difficulty tab */}
                <div className="absolute top-0 right-0 w-32 h-12 bg-white/5 blur-xl rounded-full" />

                <div className="flex justify-between items-start mb-6">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                    opp.difficulty === "Fácil" ? "bg-teal-950/60 text-teal-400 border border-teal-500/25" :
                    opp.difficulty === "Médio" ? "bg-indigo-950/60 text-indigo-400 border border-indigo-500/25" :
                    "bg-rose-950/60 text-rose-400 border border-rose-500/25 animate-pulse"
                  }`}>
                    {opp.difficulty}
                  </span>

                  <span className="flex items-center gap-1 text-amber-400 font-bold text-xs" title="Prêmio em caso de vitória!">
                    <Award className="h-4 w-4 fill-amber-400" />
                    +{opp.xpBonus} XP
                  </span>
                </div>

                <div className="flex flex-col items-center text-center my-4 flex-1">
                  <div className="relative mb-3">
                    <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 blur-md" />
                    <Mascot emotion={opp.avatarEmotion} size={90} />
                  </div>

                  <h3 className="font-sans font-black text-xl text-white tracking-tight mt-1">
                    {opp.name}
                  </h3>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-0.5">
                    {opp.subName}
                  </p>

                  <p className="text-xs text-slate-350 leading-relaxed font-semibold mt-4 line-clamp-3">
                    {opp.description}
                  </p>
                </div>

                <div className="border-t border-white/5 pt-4 mt-4 flex justify-between items-center text-xs text-slate-400 font-bold">
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase leading-none">Velocidade da IA</span>
                    <span className={`text-xs ${opp.textColor} mt-1 block`}>{opp.speedLabel}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase leading-none text-right">Precisão</span>
                    <span className="text-xs text-slate-200 mt-1 block text-right">{opp.accuracy}% de acerto</span>
                  </div>
                </div>

                <button className="w-full mt-5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 py-2.5 text-xs font-black tracking-wide text-white transition-all flex items-center justify-center gap-1.5">
                  <Play className="h-3 w-3 fill-white" />
                  Desafiar
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              onClick={onBackToDashboard}
              className="text-xs font-black text-slate-400 hover:text-white flex items-center gap-1 transition-all border border-white/5 rounded-xl px-4 py-2 hover:bg-white/5 cursor-pointer"
            >
              ← Voltar ao Aprendizado
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: INITIAL COUNTDOWN */}
      {screen === "countdown" && (
        <div className="flex flex-col items-center justify-center py-24 text-center animate-in scale-in duration-250 bg-[#07090f]/50 rounded-3xl border border-white/5 p-8" id="countdown-screen">
          <div className="relative mb-6">
            <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-xl animate-pulse" />
            <Swords className="h-16 w-16 text-indigo-400 animate-bounce" />
          </div>

          <h2 className="font-sans font-black text-2xl md:text-3xl text-white tracking-tight uppercase">
            A IA está se preparando... 🧠
          </h2>
          <p className="text-sm font-medium text-indigo-300 mt-2">
            Trilha Ativa: <span className="font-black uppercase">{currentTrackId}</span>
          </p>

          <div className="mt-14 relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-indigo-500/20 bg-indigo-950/20 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
            <span className="font-mono text-5xl font-black text-indigo-400 animate-ping absolute">
              {prepCount}
            </span>
            <span className="font-mono text-5xl font-black text-indigo-300 relative">
              {prepCount}
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-12 font-bold tracking-widest uppercase">
            Que vença o cérebro mais rápido!
          </p>
        </div>
      )}

      {/* SCREEN 3: ACTIVE BATTLE ARENA */}
      {screen === "battle" && currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200" id="battle-screen">
          
          {/* LEFT COLUMN: Arena Statistics with Head-to-Head Tracks and Timers (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            
            {/* Duel Scoreboard */}
            <div className="rounded-3xl border border-white/10 bg-[#0a0c14] p-5 shadow-xl flex flex-col">
              <div className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                Rodada {currentRound + 1} de 3
              </div>

              <div className="flex items-center justify-between gap-2">
                
                {/* User Stats */}
                <div className="flex flex-col items-center flex-1 text-center">
                  <div className="h-10 w-10 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-mono text-lg font-black text-indigo-400">
                    Tu
                  </div>
                  <span className="text-xs font-bold text-slate-300 mt-2 truncate max-w-full">Você</span>
                  <span className="font-sans text-3xl font-black text-indigo-400 mt-1">{userScore}</span>
                </div>

                <div className="text-xl font-black text-slate-600 px-2">VS</div>

                {/* Opponent Bot Stats */}
                <div className="flex flex-col items-center flex-1 text-center">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-rose-500/20 flex items-center justify-center bg-rose-950/20">
                    <Bot className="h-5 w-5 text-rose-450" />
                  </div>
                  <span className="text-xs font-bold text-slate-300 mt-2 truncate max-w-full leading-none text-rose-400">
                    {selectedOpponent?.name.split(" ")[0]}
                  </span>
                  <span className="font-sans text-3xl font-black text-rose-450 mt-1">{botScore}</span>
                </div>

              </div>

              {/* Race Track visuals */}
              <div className="mt-6 pt-4 border-t border-white/5 flex flex-col gap-3.5">
                <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide">
                  Trilha da Corrida 🏎️
                </div>

                {/* User visual progress racer */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-indigo-300 font-bold">
                    <span>Seu Progresso</span>
                    <span>{currentRound + (userAnswered ? 1 : 0)} / 3</span>
                  </div>
                  <div className="h-2.5 w-full bg-[#05070a] rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                      style={{ width: `${Math.round(((currentRound + (userAnswered ? 1 : 0)) / 3) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Bot visual progress racer */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] text-rose-400 font-bold">
                    <span>Progresso IA</span>
                    <span>{currentRound + (botAnswered ? 1 : 0)} / 3</span>
                  </div>
                  <div className="h-2.5 w-full bg-[#05070a] rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(244,63,94,0.5)]"
                      style={{ width: `${Math.round(((currentRound + (botAnswered ? 1 : 0)) / 3) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Timed countdown widget */}
            <div className="rounded-3xl border border-white/10 bg-[#0a0c14]/80 p-5 shadow-xl flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Timer className={`h-5 w-5 ${timeLeft <= 8 ? 'text-rose-500 animate-pulse' : 'text-indigo-400'}`} />
                <span className="font-sans text-sm font-black text-slate-200">Cronômetro do Turno</span>
              </div>

              <div className="flex items-baseline justify-between mt-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Tempo de Resposta</span>
                <span className={`font-mono text-3xl font-black ${timeLeft <= 8 ? 'text-rose-500 animate-bounce' : 'text-indigo-300'}`}>
                  {timeLeft} <span className="text-xs">segundos</span>
                </span>
              </div>

              {/* Glowing animated visual timer slider */}
              <div className="h-2 w-full bg-[#05070a] rounded-full overflow-hidden border border-white/5 relative mt-1">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    timeLeft <= 8 ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                  }`}
                  style={{ width: `${(timeLeft / 32) * 100}%` }}
                />
              </div>

              {/* Bot thinking indicator status */}
              <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[11px] font-medium">
                <span className="text-slate-500">Status Oponente:</span>
                {botAnswered ? (
                  <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                    ✓ Enviado!
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold flex items-center gap-1 animate-pulse">
                    <span className="h-1.5 w-1.5 bg-rose-500 rounded-full animate-ping" />
                    Processando lógica...
                  </span>
                )}
              </div>
            </div>
            
          </div>

          {/* RIGHT COLUMN: Puzzle Exercise Area (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            
            <div className="rounded-3xl border border-white/10 bg-[#0a0c14] p-6 shadow-2xl flex flex-col">
              
              <div className="flex justify-between items-center mb-4">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-950/40 border border-indigo-500/25 text-[10px] font-black text-indigo-300 uppercase tracking-wider">
                  Quebra-cabeça de Lógica
                </span>
                
                {userAnswered && (
                  <span className={`font-bold text-xs uppercase ${selectedOption === currentQ.correctAnswerIndex ? 'text-emerald-400' : 'text-rose-450'}`}>
                    {selectedOption === currentQ.correctAnswerIndex ? 'Acertou!' : 'Errou!'}
                  </span>
                )}
              </div>

              <h2 className="font-sans font-black text-xl text-white tracking-tight leading-tight">
                {currentQ.title}
              </h2>
              
              <p className="text-sm font-medium text-slate-300 leading-relaxed mt-2.5">
                {currentQ.question}
              </p>

              {/* Code Snippet block if applicable */}
              {currentQ.codeSnippet && (
                <div className="mt-4 rounded-2xl bg-[#05070a] border border-white/10 p-4 font-mono text-xs md:text-sm text-emerald-400 overflow-x-auto shadow-inner leading-relaxed relative">
                  <div className="absolute top-2.5 right-3 text-[9px] text-slate-650 font-bold uppercase select-none font-sans">
                    {currentTrackId} code
                  </div>
                  <pre>{currentQ.codeSnippet}</pre>
                </div>
              )}

              {/* Answers Grid layout */}
              <div className="grid grid-cols-1 gap-3 mt-6">
                {currentQ.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctAnswerIndex;
                  
                  let optStyle = "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:border-white/20";
                  let renderIcon = null;

                  if (userAnswered) {
                    if (isCorrect) {
                      optStyle = "border-emerald-500/55 bg-emerald-950/20 text-emerald-300";
                      renderIcon = <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />;
                    } else if (isSelected) {
                      optStyle = "border-rose-500/55 bg-rose-950/20 text-rose-350";
                      renderIcon = <XCircle className="h-4 w-4 text-rose-500 shrink-0" />;
                    } else {
                      optStyle = "border-white/5 bg-transparent text-slate-500 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={userAnswered}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`flex items-center justify-between gap-3 text-left px-5 py-4 rounded-2xl border text-sm font-semibold transition-all relative ${optStyle} ${!userAnswered ? 'cursor-pointer transform active:translate-y-0.5' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-slate-500 bg-[#05070a] h-6 w-6 rounded-lg flex items-center justify-center border border-white/5">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{option}</span>
                      </div>
                      {renderIcon}
                    </button>
                  );
                })}
              </div>

              {/* Round explanation disclosure once resolved */}
              {userAnswered && (
                <div className="mt-6 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 p-4 animate-in slide-in-from-top-3 duration-200 text-slate-300">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-300 uppercase">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    Explicação de Especialista
                  </div>
                  <p className="text-xs md:text-sm mt-1.5 leading-relaxed font-semibold">
                    {currentQ.explanation}
                  </p>
                  
                  {/* Bot final accuracy summary */}
                  <div className="mt-3.5 pt-2 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Oponente {selectedOpponent?.name}:</span>
                    <span className={botCorrect ? "text-emerald-450 font-bold" : "text-rose-450 font-semibold"}>
                      {botCorrect ? "Acertou a questão!" : "Errou a questão!"}
                    </span>
                  </div>

                  <button
                    onClick={handleNextRound}
                    className="w-full mt-4 rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-sm font-black text-white border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10"
                  >
                    <span>{currentRound < 2 ? "Próxima Rodada" : "Ver Resultado"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* SCREEN 4: DUEL FINAL RESULT */}
      {screen === "result" && selectedOpponent && (
        <div className="max-w-md mx-auto rounded-3xl border border-white/10 bg-[#0a0c14]/95 p-6 shadow-2xl relative overflow-hidden text-center text-slate-200 animate-in zoom-in-95 duration-250" id="result-screen">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-center">
            
            {/* Massive visual state indicators */}
            {userScore > botScore ? (
              <>
                <div className="rounded-full bg-emerald-500/10 border border-emerald-500/30 p-4 mb-4 animate-bounce">
                  <Trophy className="h-12 w-12 text-emerald-400" />
                </div>
                
                <h1 className="font-sans font-black text-3xl text-white tracking-tight leading-none">
                  Vitória Épica! 🎉
                </h1>
                <p className="mt-2 text-xs md:text-sm text-emerald-400 font-black uppercase tracking-wider">
                  Você superou o {selectedOpponent.name}!
                </p>

                <div className="mt-6 flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-6 text-emerald-300 font-sans font-black uppercase text-sm animate-pulse">
                  <Award className="h-5 w-5 fill-emerald-300" />
                  +{selectedOpponent.xpBonus} XP Ganhos!
                </div>
              </>
            ) : userScore === botScore ? (
              <>
                <div className="rounded-full bg-indigo-500/10 border border-indigo-500/30 p-4 mb-4">
                  <Gamepad2 className="h-12 w-12 text-indigo-400" />
                </div>
                
                <h1 className="font-sans font-black text-3xl text-white tracking-tight leading-none">
                  Empate Tenso! 🤝
                </h1>
                <p className="mt-2 text-xs md:text-sm text-indigo-400 font-black uppercase tracking-wider">
                  Disputa cabeça a cabeça!
                </p>

                <div className="mt-6 flex h-14 items-center justify-center gap-2 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 px-6 text-indigo-300 font-sans font-black uppercase text-sm">
                  <Award className="h-5 w-5 fill-indigo-300" />
                  +5 XP Consolação
                </div>
              </>
            ) : (
              <>
                <div className="rounded-full bg-rose-500/10 border border-rose-500/30 p-4 mb-4">
                  <Swords className="h-12 w-12 text-rose-450" />
                </div>
                
                <h1 className="font-sans font-black text-3xl text-white tracking-tight leading-none">
                  Falta Pouco! 🦉
                </h1>
                <p className="mt-2 text-xs md:text-sm text-rose-450 font-black uppercase tracking-wider">
                  A IA levou a melhor desta vez!
                </p>

                <p className="text-xs text-slate-450 mt-4 leading-relaxed font-semibold max-w-xs">
                  A velocidade do {selectedOpponent.name} foi implacável. Pratique mais na sandbox ou revisite as aulas para dar a volta por cima!
                </p>
              </>
            )}

            {/* Score Breakdown widget */}
            <div className="my-7 flex items-center justify-center gap-5 w-full bg-[#05070a] border border-white/5 py-4 rounded-2xl">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Seus Pontos</span>
                <span className="mt-1 font-sans text-2xl font-black text-white">{userScore}</span>
              </div>
              
              <span className="h-8 w-[1px] bg-white/10" />
              
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Pontos IA</span>
                <span className="mt-1 font-sans text-2xl font-black text-rose-400">{botScore}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={() => startDuelSetup(selectedOpponent)}
                className="w-full rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3 text-sm font-black text-white shadow-lg border-b-[5px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all cursor-pointer shadow-indigo-500/20"
                id="rematch-btn"
              >
                Tentar Revanche ⚔️
              </button>
              
              <button
                onClick={() => {
                  setScreen("select");
                  setSelectedOpponent(null);
                }}
                className="w-full rounded-2xl bg-white/10 hover:bg-white/15 py-3 text-sm font-bold text-slate-350 transition-all cursor-pointer border border-white/5"
                id="change-opponent-btn"
              >
                Mudar Oponente
              </button>

              <button
                onClick={onBackToDashboard}
                className="w-full bg-transparent text-xs font-bold text-slate-500 hover:text-slate-300 py-2 transition-all mt-1 cursor-pointer"
              >
                Voltar ao Painel Principal
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
