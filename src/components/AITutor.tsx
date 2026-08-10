import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, Trash2, ArrowRight, Sparkles, Loader2, Info, ArrowLeft, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TrackId } from "../types";
import Mascot from "./Mascot";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
}

interface AITutorProps {
  currentTrackId: TrackId;
  onClose?: () => void;
}

export default function AITutor({ currentTrackId, onClose }: AITutorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: "Olá! Sou o **Codinho**, seu tutor pessoal de inteligência artificial! 🦉💻\n\nEstou aqui para esclarecer qualquer dúvida de código, explicar termos difíceis de forma simples ou criar pequenos quebra-cabeças com você! O que gostarias de aprender hoje?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick query suggestion chips based on track
  const getSuggestions = () => {
    switch (currentTrackId) {
      case "javascript":
        return [
          "O que é uma variável?",
          "Qual a diferença do let, const e var?",
          "Como funciona o if/else condicional?",
          "Me dê um exemplo simples de console.log",
        ];
      case "python":
        return [
          "O que é indentação em Python?",
          "Como crio uma lista mutável printável?",
          "Para que serve a função print() no Python?",
          "O que são tipos booleanos?",
        ];
      case "html_css":
        return [
          "Diferença real entre margin e padding?",
          "Para que serve a tag h1?",
          "Como colocar um link usando a âncora?",
          "O que é CSS flexbox em blocos?",
        ];
      default:
        return [
          "O que é lógica de programação?",
          "Qual linguagem escolher para começar?",
        ];
    }
  };

  // Scroll to bottom helper
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const chatHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          track: currentTrackId,
          history: chatHistory,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_model_${Date.now()}`,
            role: "model",
            content: data.text,
          },
        ]);
      } else {
        throw new Error(data.error || "Erro de contato na nuvem");
      }
    } catch (e: any) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_model_err_${Date.now()}`,
          role: "model",
          content: "Opa, meu canal neural de transmissão deu uma engasgada... Certifique-se de que a API Key nos Segredos esteja configurada. Mas fique à vontade para me fazer novos testes de lógica de programação locais! 🦉💻",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome_new",
        role: "model",
        content: "Chat reiniciado! Do que você tem dúvida de lógica de programação agora? O Codinho te ajuda! 🦉🚀",
      },
    ]);
  };

  return (
    <div className="flex h-[80vh] flex-col rounded-3xl border border-white/10 bg-[#0a0c14]/90 shadow-2xl overflow-hidden relative z-10 backdrop-blur-md" id="chat-assistant-container">
      {/* Header bar area */}
      <div className="bg-[#05070a]/90 text-white px-5 py-3.5 flex items-center justify-between shadow-md border-b border-white/10" id="chat-header">
        <div className="flex items-center gap-3">
          {onClose && (
            <button
              onClick={onClose}
              className="mr-1 flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
              title="Voltar para Lições"
              id="back-to-lessons-btn"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-extrabold shadow-sm">
            C
            <span className="absolute bottom-[-1px] right-[-1px] block h-3 w-3 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
          </div>
          <div>
            <h3 className="font-sans font-black text-sm tracking-tight leading-none flex items-center gap-1.5 text-white">
              Codinho Chatbot Tutor
              <span className="inline-flex items-center gap-0.5 rounded bg-indigo-500/20 px-1 py-0.5 text-[9px] font-bold text-indigo-400 border border-indigo-500/30">
                <Sparkles className="h-2 w-2" /> IA
              </span>
            </h3>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">Tire dúvidas de Javascript, Python e HTML/CSS</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={clearChat}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-rose-450 transition-all cursor-pointer"
            title="Zerar chat"
            id="clear-chat-btn"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white px-3.5 py-2 text-xs font-black text-indigo-300 transition-all cursor-pointer shadow-sm"
              title="Sair do Chat"
              id="exit-chat-btn"
            >
              <X className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          )}
        </div>
      </div>

      {/* Core chat container lists */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-6 space-y-4 bg-[#05070a]/40" 
        id="chat-scroller"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isModel = msg.role === "model";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 w-full max-w-2xl ${
                  isModel ? "mr-auto text-left" : "ml-auto flex-row-reverse text-right"
                }`}
              >
                {/* Micro avatar */}
                <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs shadow-sm bg-[#0a0c14] border ${
                  isModel ? "border-indigo-500/30 text-indigo-400 font-bold" : "border-white/10 text-slate-400"
                }`}>
                  {isModel ? "🦉" : "👤"}
                </div>

                {/* Bubble card */}
                <div
                  className={`rounded-2xl p-4 text-xs md:text-sm leading-relaxed whitespace-pre-line shadow-sm border ${
                    isModel
                      ? "bg-white/5 text-slate-100 border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.03)]"
                      : "bg-indigo-600/95 text-white border-indigo-500/30 shadow-[0_4px_12px_rgba(99,102,241,0.25)]"
                  }`}
                >
                  {/* Simplistic formatting support: bold ** text ** */}
                  {msg.content.split("**").map((text, idx) => {
                    return idx % 2 === 1 ? <strong key={idx} className="font-extrabold text-indigo-400">{text}</strong> : text;
                  })}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <div className="flex gap-3 mr-auto items-center animate-pulse" id="chat-loading-indicator">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 border border-white/10 text-xs">
              🦉
            </div>
            <div className="rounded-2xl p-4 bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-slate-400 font-semibold shadow-sm">
              <Loader2 className="h-4 w-4 text-indigo-400 animate-spin" />
              Codinho está pensando em uma analogia amigável...
            </div>
          </div>
        )}
      </div>

      {/* Suggestion Chips list */}
      {messages.length < 5 && (
        <div className="px-5 py-2.5 bg-[#0a0c14]/95 border-t border-white/10 flex flex-wrap gap-1.5" id="suggested-chips-bar">
          {getSuggestions().map((chip) => (
            <button
              key={chip}
              onClick={() => handleSendMessage(chip)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1.5 text-[11px] font-bold text-slate-355 hover:text-white transition-all select-none"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Prompt write/submit input bar */}
      <div className="p-4 bg-[#0a0c14]/95 border-t border-white/10" id="chat-input-bar">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="flex gap-2.5"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Pergunte ao Codinho (ex: 'O que faz uma array?')"
            disabled={loading}
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-xs md:text-sm font-semibold tracking-normal text-white placeholder-slate-500 focus:bg-[#05070a]/80 focus:border-indigo-500 focus:outline-none transition-all leading-none"
            id="chat-text-input-field"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white p-3.5 shadow-md flex items-center justify-center shrink-0 border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            id="chat-send-btn"
          >
            <Send className="h-4 w-4 fill-white" />
          </button>
        </form>
        <div className="text-[9px] text-slate-400 font-medium text-center mt-2.5 flex items-center justify-center gap-1 leading-none">
          <Info className="h-2.5 w-2.5" />
          Respostas guiadas por Inteligência Artificial (Gemini 3.5 Flash)
        </div>
      </div>
    </div>
  );
}
