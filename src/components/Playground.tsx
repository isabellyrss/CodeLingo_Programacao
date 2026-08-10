import React, { useState } from "react";
import { Play, SquareTerminal, RefreshCw, Sparkles, Copy, Code, ArrowRight } from "lucide-react";
import { SoundEffects } from "./SoundEffects";

const TEMPLATES = [
  {
    name: "Lógica: Tabuada",
    code: `// Desafio: Criar um loop que imprime a tabuada do 7!
let tabuada = 7;

for (let i = 1; i <= 10; i++) {
  let resultado = tabuada * i;
  console.log(tabuada + " x " + i + " = " + resultado);
}
`,
  },
  {
    name: "Condicional: Aprovação",
    code: `// Verificando se o estudante passou de ano!
let mediaFinal = 8.5;
let presenca = 90; // em porcentagem

if (mediaFinal >= 7.0 && presenca >= 75) {
  console.log("Parabéns! Estudante aprovado com sucesso! 🎉");
} else {
  console.log("Estudante reprovado. Precisa estudar um pouco mais! 💻");
}
`,
  },
  {
    name: "Array: Lista de Compras",
    code: `// Declarando e adicionando itens à lista!
let compras = ["Maçã", "Teclado Mecânico", "Café Gourmet"];

compras.push("Fone Gamer");

console.log("Número de itens para comprar: " + compras.length);
console.log("Primeiro item: " + compras[0]);
console.log("Lista completa:");
console.log(compras);
`,
  }
];

export default function Playground() {
  const [code, setCode] = useState(TEMPLATES[0].code);
  const [consoleOutput, setConsoleOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const executeCode = () => {
    SoundEffects.playSuccess();
    const logs: string[] = [];
    const originalLog = console.log;

    // Direct redirection of standard console logs
    console.log = (...args) => {
      logs.push(
        args.map((arg) => (typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg))).join(" ")
      );
    };

    try {
      // Evaluate within clean closed scope
      const result = new Function(code)();
      if (result !== undefined) {
        logs.push(`\n↪ Retornou: ${typeof result === "object" ? JSON.stringify(result, null, 2) : String(result)}`);
      }
    } catch (err: any) {
      logs.push(`❌ Erro em tempo de execução:\n  ↳ ${err.name}: ${err.message}`);
    } finally {
      console.log = originalLog;
    }

    setConsoleOutput(
      logs.join("\n") || "Código executado com sucesso na sandbox! (Mas nada foi escrito com 'console.log()')"
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 relative z-10" id="sandbox-playground-component">
      {/* Title banner */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans font-black text-2xl md:text-3xl tracking-tight text-white flex items-center gap-2">
            <SquareTerminal className="h-6 w-6 text-indigo-400" />
            Sandbox Iterativa de JavaScript
          </h2>
          <p className="text-xs md:text-sm text-slate-400 font-semibold mt-1">
            Experimente, rascunhe códigos reais de lógica e confira o output do console instantaneamente.
          </p>
        </div>

        {/* Quick templates chips dropdown or list */}
        <div className="flex flex-wrap items-center gap-2" id="templates-selector">
          <span className="text-xs font-bold text-slate-500 capitalize">Modelos prontos:</span>
          {TEMPLATES.map((tmpl, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCode(tmpl.code);
                setConsoleOutput("");
              }}
              className="bg-white/5 border border-white/10 hover:bg-white/15 hover:border-white/20 px-2.5 py-1.5 rounded-xl text-xs font-black text-slate-300 hover:text-white transition-all select-none cursor-pointer"
            >
              {tmpl.name}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Console Terminal row split layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[500px]" id="editor-console-row">
        {/* Code Input (Left Column - 7/12 area) */}
        <div className="md:col-span-7 flex flex-col rounded-3xl border border-white/10 bg-[#0a0c14]/90 shadow-2xl overflow-hidden relative backdrop-blur-md">
          {/* Header toolbar */}
          <div className="bg-[#05070a]/95 px-4 py-3 flex items-center justify-between text-white border-b border-white/5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 font-mono">
              <Code className="h-4 w-4 text-indigo-400" />
              main.js
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="text-slate-400 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all text-xs flex items-center gap-1 font-sans"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copiado!" : "Copiar"}
              </button>

              <button
                onClick={() => {
                  setCode("");
                  setConsoleOutput("");
                }}
                className="text-slate-400 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition-all text-xs"
                title="Limpar Editor"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Text Editor box */}
          <div className="flex-1 relative flex bg-[#05070a]/30">
            {/* Simulated line numbering */}
            <div className="px-3.5 py-4 font-mono text-xs md:text-sm text-slate-650 border-r border-white/5 text-right select-none leading-relaxed hidden lg:block bg-[#05070a]/60 w-12">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="// Escreva seu código JavaScript aqui..."
              className="flex-1 bg-transparent p-4 font-mono text-xs md:text-sm text-indigo-300 focus:outline-none resize-none leading-relaxed min-h-[350px]"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              id="playground-textarea"
            />
          </div>

          {/* Run footer trigger bar */}
          <div className="bg-[#05070a]/65 border-t border-white/5 p-4 flex justify-between items-center">
            <div className="text-[10px] text-slate-450 font-bold leading-normal flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse shrink-0" />
              Digite JavaScript válido (ES6+ suportado nativamente)
            </div>

            <button
              onClick={executeCode}
              disabled={!code.trim()}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-black py-2.5 px-6 shadow-md border-b-[4px] border-indigo-700 active:border-b-0 active:translate-y-1 transition-all text-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              id="run-sandbox-btn"
            >
              <Play className="h-4 w-4 fill-white" />
              Executar Código
            </button>
          </div>
        </div>

        {/* Output Log console (Right Column - 5/12 area) */}
        <div className="md:col-span-5 flex flex-col rounded-3xl border border-white/10 bg-[#0a0c14]/90 shadow-2xl overflow-hidden text-emerald-400">
          {/* Output header bar */}
          <div className="bg-[#05070a]/95 px-4 py-3 flex items-center gap-2 border-b border-white/10 text-white font-mono text-xs font-bold">
            <SquareTerminal className="h-4 w-4 text-indigo-400" />
            Terminal de Logs
          </div>

          {/* Outputs logger */}
          <div className="flex-1 p-5 font-mono text-xs md:text-sm leading-relaxed overflow-y-auto whitespace-pre-wrap bg-[#05070a]/20 min-h-[300px]" id="sandbox-logs-display">
            {consoleOutput ? (
              consoleOutput
            ) : (
              <div className="text-slate-500 text-xs italic font-semibold flex flex-col justify-center items-center gap-2 h-full py-16">
                <span>Clique em "Executar Código" para rodar e depurar acima</span>
                <span className="text-[10px] text-slate-600 not-italic uppercase tracking-wide">Output aparecerá aqui</span>
              </div>
            )}
          </div>

          {/* Clear console btn */}
          <div className="bg-[#05070a]/65 border-t border-white/5 p-3 flex justify-end">
            <button
              onClick={() => setConsoleOutput("")}
              className="px-3 py-1.5 text-[11px] font-bold text-slate-400 hover:text-white transition-all bg-[#0a0c14] border border-white/10 rounded-lg hover:bg-white/5 cursor-pointer"
            >
              Limpar Console
            </button>
          </div>
        </div>
      </div>

      {/* Code advice section info */}
      <div className="mt-8 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 p-5" id="sandbox-didactic-info">
        <h4 className="font-bold text-indigo-300 text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4" /> Dica de Estudo!
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
          Tente criar sua própria função e invocá-la! Por exemplo:<br />
          <code className="font-mono bg-indigo-950/60 font-semibold px-1.5 py-0.5 rounded text-indigo-400">
            {`function saudar(nome) { return "Olá, " + nome + "!"; } console.log(saudar("Codinho"));`}
          </code>
          <br />Escreva no editor acima e teste o resultado no compilador do terminal!
        </p>
      </div>
    </div>
  );
}
