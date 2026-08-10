import React, { useState } from "react";
import { Mail, Lock, User, Sparkles, Loader2, Play, AlertCircle, ArrowRight, CheckCircle2, Bot, Eye, EyeOff } from "lucide-react";
import { SoundEffects } from "./SoundEffects";
import Mascot from "./Mascot";

interface AuthScreenProps {
  onAuthSuccess: (user: { id: string; email: string; username: string }, progress: any) => void;
  onContinueAsGuest: () => void;
  currentProgressForRegister?: any;
}

export default function AuthScreen({
  onAuthSuccess,
  onContinueAsGuest,
  currentProgressForRegister,
}: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<"javascript" | "python" | "html_css">("javascript");
  const [knowledgeLevel, setKnowledgeLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    // Validation
    if (!email || !password) {
      setError("Por favor, preencha o e-mail e a senha! 🦉");
      SoundEffects.playError();
      return;
    }

    if (!isLogin) {
      if (!username) {
        setError("Por favor, escolha um nome de usuário incrível! 🦉");
        SoundEffects.playError();
        return;
      }
      if (password.length < 6) {
        setError("Sua senha precisa ter pelo menos 6 caracteres para ser segura! 🔒");
        SoundEffects.playError();
        return;
      }
      if (password !== confirmPassword) {
        setError("As senhas não coincidem. Digite novamente com atenção! 🔍");
        SoundEffects.playError();
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      
      const targetModuleId = selectedTrack === "javascript" ? "js_m1" : selectedTrack === "python" ? "py_m1" : "html_m1";
      const customProgress = {
        currentTrack: selectedTrack,
        xp: 0,
        streak: 1,
        hearts: 5,
        lastActiveDate: null,
        unlockedModuleIds: [targetModuleId],
        completedLessonIds: [],
        achievements: [],
        practiceCount: 0,
        chosenTrackOnly: true,
        knowledgeLevel: knowledgeLevel,
      };

      const payload = isLogin 
        ? { email, password }
        : { username, email, password, progress: customProgress };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Algo deu errado durante a autenticação.");
      }

      SoundEffects.playSuccess();
      
      if (!isLogin) {
        setSuccessMessage("Conta criada com grande sucesso! Bem-vindo à bordo! 🎉🦉");
        setTimeout(() => {
          onAuthSuccess(data.user, data.progress);
        }, 1500);
      } else {
        onAuthSuccess(data.user, data.progress);
      }
    } catch (err: any) {
      setError(err.message || "Não foi possível conectar com o servidor. Verifique sua conexão!");
      SoundEffects.playError();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070a] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans text-slate-200">
      {/* Decors / Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
      <div className="absolute top-[-10%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[35rem] w-[35rem] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-lg bg-[#0a0c14]/90 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 backdrop-blur-md flex flex-col items-center">
        
        {/* Mascot Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <Mascot emotion={loading ? "excited" : error ? "sad" : "neutral"} size={130} />
          
          <h1 className="mt-4 font-black text-3xl md:text-4xl text-white tracking-tight flex items-center gap-1">
            Code<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">lingo</span>
            <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse shrink-0" />
          </h1>
          <p className="mt-1.5 text-xs md:text-sm text-slate-400 font-medium leading-relaxed max-w-sm">
            Aprenda Lógica, JavaScript, Python e HTML/CSS de um jeito fofo, interativo e viciante! 🦉💻
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 bg-white/5 border border-white/10 p-1 rounded-2xl w-full mb-6 relative">
          <button
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`py-2 text-xs md:text-sm font-black rounded-xl transition-all cursor-pointer ${
              isLogin 
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Entrar na Conta
          </button>
          
          <button
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`py-2 text-xs md:text-sm font-black rounded-xl transition-all cursor-pointer ${
              !isLogin 
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Criar Conta
          </button>
        </div>

        {/* Error/Success Feedback */}
        {error && (
          <div className="w-full mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 flex.items-start gap-2.5 text-xs md:text-sm text-rose-400 font-semibold leading-relaxed flex">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="w-full mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex items-start gap-2.5 text-xs md:text-sm text-emerald-400 font-semibold leading-relaxed flex">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          
          {/* Username (Register Only) */}
          {!isLogin && (
            <div className="flex flex-col gap-1 w-full">
              <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">Nome de Aluno</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Ex: PedroCoder"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-2xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-xs md:text-sm text-white focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all font-semibold"
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Email Input */}
          <div className="flex flex-col gap-1 w-full">
            <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">Endereço de E-mail</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                placeholder="Ex: voce@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-xs md:text-sm text-white focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all font-semibold"
                disabled={loading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1 w-full">
            <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">Senha de Acesso</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="No mínimo 6 dígitos"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/10 py-3 pl-11 pr-11 text-xs md:text-sm text-white focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all font-semibold"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                title={showPassword ? "Ocultar Senha" : "Ver Senha"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Register Only) */}
          {!isLogin && (
            <>
              <div className="flex flex-col gap-1 w-full">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">Confirmar Senha</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repita sua senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-2xl bg-white/5 border border-white/10 py-3 pl-11 pr-11 text-xs md:text-sm text-white focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all font-semibold"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    title={showConfirmPassword ? "Ocultar Senha" : "Ver Senha"}
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Programming Language Selection */}
              <div className="flex flex-col gap-1.5 w-full mt-2">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">
                  Qual linguagem deseja aprender? 🎯
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTrack("javascript");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center cursor-pointer transition-all active:scale-95 ${
                      selectedTrack === "javascript"
                        ? "bg-amber-500/10 border-amber-500 text-amber-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-lg">💛</span>
                    <span className="text-[11px] font-extrabold leading-tight">JavaScript</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTrack("python");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center cursor-pointer transition-all active:scale-95 ${
                      selectedTrack === "python"
                        ? "bg-sky-500/10 border-sky-500 text-sky-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-lg">💙</span>
                    <span className="text-[11px] font-extrabold leading-tight">Python</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTrack("html_css");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center cursor-pointer transition-all active:scale-95 ${
                      selectedTrack === "html_css"
                        ? "bg-orange-500/10 border-orange-500 text-orange-400"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-lg">🧡</span>
                    <span className="text-[11px] font-extrabold leading-tight">HTML/CSS</span>
                  </button>
                </div>
              </div>

              {/* Level of Knowledge Selection */}
              <div className="flex flex-col gap-1.5 w-full mt-2">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider pl-1">
                  Qual o seu nível de conhecimento? 📊
                </label>
                <div className="grid grid-cols-3 gap-2 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setKnowledgeLevel("beginner");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 px-1.5 text-center cursor-pointer transition-all active:scale-95 ${
                      knowledgeLevel === "beginner"
                        ? "bg-indigo-500/10 border-indigo-400 text-indigo-400 shadow-md shadow-indigo-500/10"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">Iniciante</span>
                    <span className="text-[8px] text-slate-500 block leading-tight">Do absoluto zero!</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setKnowledgeLevel("intermediate");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 px-1.5 text-center cursor-pointer transition-all active:scale-95 ${
                      knowledgeLevel === "intermediate"
                        ? "bg-indigo-500/10 border-indigo-400 text-indigo-400 shadow-md shadow-indigo-500/10"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">Intermediário</span>
                    <span className="text-[8px] text-slate-500 block leading-tight">Já sei o básico</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setKnowledgeLevel("advanced");
                      SoundEffects.playSuccess();
                    }}
                    className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 px-1.5 text-center cursor-pointer transition-all active:scale-95 ${
                      knowledgeLevel === "advanced"
                        ? "bg-indigo-500/10 border-indigo-400 text-indigo-400 shadow-md shadow-indigo-500/10"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold">Avançado</span>
                    <span className="text-[8px] text-slate-500 block leading-tight">Aperfeiçoar lógicas</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 py-3.5 text-xs md:text-sm font-black text-white shadow-lg border-b-[5px] border-indigo-700 active:border-b-0 active:translate-y-0.5 transition-all cursor-pointer flex justify-center items-center gap-2 shadow-indigo-500/10"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processando...</span>
              </>
            ) : (
              <>
                <span>{isLogin ? "Entrar na Codelingo" : "Criar minha Conta & Começar"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-5 items-center w-full">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink mx-4 text-slate-500 font-bold text-[10px] uppercase tracking-wider">ou</span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        {/* Continue as Guest Button */}
        <button
          onClick={onContinueAsGuest}
          className="w-full rounded-2xl bg-white/5 hover:bg-white/10 py-3 text-xs md:text-sm font-bold text-slate-300 transition-all border border-dashed border-white/15 hover:border-white/30 cursor-pointer flex justify-center items-center gap-1.5"
        >
          <Play className="h-3.5 w-3.5 text-slate-400 fill-slate-400" />
          <span>Experimentar como Visitante</span>
        </button>

        {/* Guest Warning */}
        <p className="text-[10px] text-slate-500 text-center font-semibold leading-relaxed mt-4 max-w-xs">
          Dica: Como visitante seu progresso é temporário. Crie uma conta grátis para sincronizar na nuvem! ✨🌐
        </p>

      </div>
    </div>
  );
}
