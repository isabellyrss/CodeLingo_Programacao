import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import crypto from "crypto";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// JSON storage helper for users
const USERS_FILE_PATH = path.join(process.cwd(), "users.json");

interface UserRecord {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  progress: any;
}

function loadUsers(): UserRecord[] {
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const data = fs.readFileSync(USERS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Erro ao carregar banco de dados de usuários:", error);
  }
  return [];
}

function saveUsers(users: UserRecord[]) {
  try {
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf-8");
  } catch (error) {
    console.error("Erro ao salvar banco de dados de usuários:", error);
  }
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Initialize Gemini API client safely and lazily
let geminiClient: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      geminiClient = new GoogleGenAI({
        apiKey: API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API client initialized successfully on the server.");
    } catch (e) {
      console.error("Failed to initialize Gemini API Client:", e);
    }
  }
  return geminiClient;
}

// 1. Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    geminiConfigured: !!API_KEY && API_KEY !== "MY_GEMINI_API_KEY",
    current_time: new Date().toISOString(),
  });
});

// Authentication Routes
app.post("/api/auth/register", (req, res) => {
  const { username, email, password, progress } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ success: false, error: "Preencha todos os campos corretamente!" });
  }

  const users = loadUsers();
  const normalizedEmail = email.trim().toLowerCase();

  const userExists = users.some(u => u.email.toLowerCase() === normalizedEmail);
  if (userExists) {
    return res.status(400).json({ success: false, error: "Este e-mail já está cadastrado por outro aluno!" });
  }

  const usernameExists = users.some(u => u.username.toLowerCase() === username.trim().toLowerCase());
  if (usernameExists) {
    return res.status(400).json({ success: false, error: "Este nome de usuário já está sendo utilizado!" });
  }

  const id = crypto.randomUUID();
  const passwordHash = hashPassword(password);

  const newUser: UserRecord = {
    id,
    email: normalizedEmail,
    username: username.trim(),
    passwordHash,
    progress: progress || {
      currentTrack: "javascript",
      xp: 0,
      streak: 1,
      hearts: 5,
      lastActiveDate: null,
      unlockedModuleIds: ["js_m1"],
      completedLessonIds: [],
      achievements: [],
      practiceCount: 0,
    }
  };

  users.push(newUser);
  saveUsers(users);

  res.json({
    success: true,
    user: {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
    },
    progress: newUser.progress
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: "E-mail e senha são obrigatórios!" });
  }

  const users = loadUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  const user = users.find(u => u.email.toLowerCase() === normalizedEmail && u.passwordHash === passwordHash);
  if (!user) {
    return res.status(401).json({ success: false, error: "E-mail ou senha incorretos. Consegue tentar de novo? 🦉" });
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
    },
    progress: user.progress
  });
});

app.post("/api/auth/sync", (req, res) => {
  const { userId, progress } = req.body;

  if (!userId || !progress) {
    return res.status(400).json({ success: false, error: "Identificação do usuário e progresso são necessários para sincronizar!" });
  }

  const users = loadUsers();
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ success: false, error: "Usuário não encontrado nos servidores da Codelingo!" });
  }

  users[userIndex].progress = progress;
  saveUsers(users);

  res.json({ success: true });
});

// 2. Explain error endpoint
app.post("/api/gemini/explain", async (req, res) => {
  const { codeSnippet, exerciseTitle, question, wrongAnswer, explanation } = req.body;

  const client = getGeminiClient();

  // Helper local function to get offline explanation
  const getOfflineExplanation = () => {
    return `Opa! O "Codinho" está aqui pronto para te ajudar a brilhar! No momento, meu cérebro principal está em economia de energia stelar (alta demanda), mas aqui vai a sabedoria clássica sobre esta questão:\n\n💡 Dica do Exercício: "${explanation}"\n\nDica de ouro: Lembre-se de verificar erros de digitação, parênteses ou chaves abertas, e a ordem das instruções. Você consegue! 💪✨`;
  };

  if (!client) {
    return res.json({
      success: true,
      text: getOfflineExplanation(),
    });
  }

  try {
    const prompt = `Você é o "Codinho", um simpático e amigável robô-corujinha tutor de programação (estilo o mascote do Duolingo). Sua missão é explicar de forma fofa, encorajadora, empática e curta para um iniciante em desenvolvimento de software por que a resposta de seu teste de código está errada.

Contexto do Exercício:
- Título do Exercício: "${exerciseTitle}"
- Pergunta / Enunciado: "${question}"
- Trecho de código principal: \`${codeSnippet || "Nenhum código"}\`
- Resposta informada pelo aluno: "${wrongAnswer}"
- Resposta de feedback técnico recomendada: "${explanation}"

Por favor:
1. Explique com MUITO carinho e doçura por que a resposta do usuário não funcionou (sem julgar ou ofender de jeito nenhum).
2. Não revele a resposta correta de bandeja se for possível! Instigue o usuário a pensar de forma divertida.
3. Termine com uma frase curta de incentivo do Codinho! Use emojis fofos (🦉, 💻, ✨, 🧠, 🚀).
4. Forneça uma resposta curta e legível (máximo de 3 parágrafos pequenos ou bullet points rápidos). Fale em português do Brasil de forma extremamente amigável.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      text: response.text || getOfflineExplanation(),
    });
  } catch (error: any) {
    console.error("Error in Gemini integration explain endpoint:", error);
    res.json({
      success: true,
      text: getOfflineExplanation(),
    });
  }
});

// 3. Chat / Ask Custom doubts to tutor Codinho
app.post("/api/gemini/chat", async (req, res) => {
  const { message, track, history } = req.body;

  const client = getGeminiClient();

  const getOfflineChat = () => {
    return `Olá! Eu sou o "Codinho", seu mascote de estudos de programação! 🦉✨\n\nNo momento, meu processador remoto está com as engrenagens bem ocupadas, então mudei temporariamente para o modo local.\n\nLembre-se sempre: aprender a programar em **${track || "Lógica de Programação"}** exige testar bastante e errar com orgulho! Dica: cuide da ordem dos seus blocos condicionais e se certifique de declarar as variáveis que usar. Como posso te apoiar agora? Continue mandando ver! 💻🚀`;
  };

  if (!client) {
    return res.json({
      success: true,
      text: getOfflineChat(),
    });
  }

  try {
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const systemInstruction = `Você é o "Codinho", o mascote coruja amigável e fofo do Duolingo de Programação. Você ajuda desenvolvedores iniciantes com suas dúvidas de programação no trilho de "${track}".
Fale sempre em português do Brasil com um tom extremamente empolgado, paciente, motivador e adorável. Use emojis fofos de programação e corujas (🦉, 💻, 💡, 🚀).
Responda de forma sucinta e didática. Explique os termos difíceis de forma prática e com analogias fáceis (por exemplo, comparar variáveis a caixinhas rotuladas). Mantenha suas explicações curtas e fáceis de ler em telas pequenas.`;

    const contents = [...formattedHistory, { role: "user", parts: [{ text: message }] }];

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    res.json({
      success: true,
      text: response.text || getOfflineChat(),
    });
  } catch (error: any) {
    console.error("Error in Gemini integration chat endpoint:", error);
    res.json({
      success: true,
      text: getOfflineChat(),
    });
  }
});

// 4. Personalized study advice from Mascot Codinho
app.post("/api/gemini/advice", async (req, res) => {
  const { progress } = req.body;
  const currentTrack = progress?.currentTrack || "javascript";
  const xp = progress?.xp || 0;
  const streak = progress?.streak || 0;
  const completedLessonsCount = progress?.completedLessonIds?.length || 0;

  const client = getGeminiClient();

  const getOfflineAdvice = () => {
    let offlineAdvice = "";
    if (currentTrack === "javascript") {
      offlineAdvice = "Como você está na trilha de JavaScript, experimente praticar a criação de condicionais no Sandbox JS. Domine o 'if...else' e os operadores de comparação. Escreva pequenas lógicas e teste com o console.log!";
    } else if (currentTrack === "python") {
      offlineAdvice = "Sua trilha é Python! Sabia que a simplicidade do Python o ajuda a focar na lógica antes de tudo? Tente treinar o uso de variáveis e as funções print() no terminal.";
    } else {
      offlineAdvice = "Você está criando o futuro visual com HTML e CSS! Domine a diferença entre tags de títulos (H1-H6) e use margin/padding corretas para dar respiro aos seus layouts.";
    }

    return `Olá! Eu sou o "Codinho", e estou de olho no seu progresso! No momento mudei para o modo de economia local pois estou sob alta demanda estelar, mas tenho uma super dica para você:\n\n✨ Seus números atuais: **${xp} XP** | **${streak} dias de ofensiva** | **${completedLessonsCount} lições resolvidas**.\n\n${offlineAdvice}\n\nContinue mandando bala! 🦉✨`;
  };

  if (!client) {
    return res.json({
      success: true,
      text: getOfflineAdvice(),
    });
  }

  try {
    const prompt = `Você é o "Codinho", o mascote coruja fofo, amigável e entusiasmado de um app estilo Duolingo chamado "Codelingo". Seu objetivo é analisar o progresso de estudo atual do usuário e dar um único conselho/dica de estudos de programação motivador, fofo e super personalizado.

Contexto de Progresso do Aluno:
- Trilha Estudada Atualmente: "${currentTrack.toUpperCase()}"
- Experiência (XP): ${xp} pontos
- Dias de Ofensiva (Streak/Ofensiva de dias seguidos): ${streak} dias
- Total de Lições Concluídas: ${completedLessonsCount}

Por favor, escreva uma resposta em português brasileiro com as seguintes diretrizes:
1. Comece de forma calorosa chamando o aluno de algo fofo (Recruta, Futuro Dev, Aluno Incrível, Campeão, etc.) e use um emoji de corujinha (🦉).
2. Comente brevemente sobre os status dele (elogie se a ofensiva for maior que 0, incentive bastante a acumular XP e lições se estiver no começo).
3. Forneça uma dica específica e prática baseada na linguagem que ele está estudando ("${currentTrack}") que ele possa testar no playground ou exercitar a mente (ex: falar de desestruturação ou arrays no JS, f-strings ou loops no Python, etc.).
4. Termine com uma frase marcante e fofa de incentivo empoderadora para manter o foco nos estudos!
5. Mantenha o texto limpo, use negritos para itens importantes no markdown, e faça um texto curto (máximo de 3 parágrafos pequenos) perfeito para ler em um modal flutuante.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.85,
      }
    });

    res.json({
      success: true,
      text: response.text || getOfflineAdvice(),
    });
  } catch (error: any) {
    console.error("Error in Gemini integration advice endpoint:", error);
    res.json({
      success: true,
      text: getOfflineAdvice(),
    });
  }
});

// Vite server connection middleware
async function start() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Running in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Running in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}...`);
    console.log(`Access endpoint locally: http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Critical error in fullstack entrypoint startup:", err);
});
