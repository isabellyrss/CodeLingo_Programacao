import { Track, Achievement } from "./types";

export const TRACKS: Track[] = [
  {
    id: "javascript",
    name: "JavaScript",
    icon: "Code",
    color: "from-amber-400 to-yellow-600",
    accentColor: "bg-amber-500",
    textColor: "text-amber-600",
    description: "Domine a linguagem de programação que roda na Web, de variáveis simples a lógica de controle interativa.",
    modules: [
      {
        id: "js_m1",
        title: "Módulo 1: Variáveis e Saídas",
        description: "Introdução à sintaxe básica, exibindo dados e declarando contêineres de informação.",
        lessons: [
          {
            id: "js_m1_l1",
            title: "Como começar: console.log e let",
            description: "Aprenda a exibir dados na sua tela de forma amigável.",
            exercises: [
              {
                id: "js_e1",
                type: "multiple_choice",
                title: "O Primeiro Passo",
                question: "Qual das seguintes construções em JavaScript é usada para exibir texto na tela de debug/console?",
                options: [
                  "print(\"Olá Mundinho\")",
                  "console.log(\"Olá Mundinho\")",
                  "system.out.print(\"Olá\")",
                  "text(\"Olá\")"
                ],
                correctAnswer: "1", // index of options
                explanation: "Em JavaScript, o comando padronizado para depuração e escrita no painel é o 'console.log()'.",
                points: 10
              },
              {
                id: "js_e2",
                type: "fill_blank",
                title: "Armazenando Informações",
                question: "Preencha a lacuna para criar uma variável chamada 'nome' que guarde o texto \"Ana\".",
                codeSnippet: "___ nome = \"Ana\";\nconsole.log(nome);",
                correctAnswer: "let",
                explanation: "Criamos variáveis em JavaScript moderno usando a palavra-chave 'let' (ou 'const').",
                points: 15
              },
              {
                id: "js_e3",
                type: "drag_arrange",
                title: "Ordem é Tudo",
                question: "Reordene as peças do quebra-cabeça de código para que ele crie a variável 'limite', some 5 e imprima.",
                dragParts: [
                  "let limite = 10;",
                  "limite = limite + 5;",
                  "console.log(limite);"
                ],
                correctAnswer: "0,1,2", // Indices in correct order
                explanation: "Primeiro declaramos a variável com valor 10, depois atualizamos seu valor adicionando 5, e por fim imprimimos 15 no console.",
                points: 20
              }
            ]
          },
          {
            id: "js_m1_l2",
            title: "Tipos de Dados",
            description: "Distinga texto (Strings) de números (Numbers) e lógicos.",
            exercises: [
              {
                id: "js_e4",
                type: "output",
                title: "Descubra o resultado",
                question: "Qual será a saída resultante da execução do trecho abaixo no console?",
                codeSnippet: "let a = \"10\";\nlet b = 5;\nconsole.log(a + b);",
                correctAnswer: "105",
                explanation: "A variável 'a' é uma string. Ao usar o operador '+' com uma string e um número, o JavaScript faz uma concatenação, unindo '10' e '5' virando '105'.",
                points: 15
              },
              {
                id: "js_e5",
                type: "multiple_choice",
                title: "Checando Tipos",
                question: "Qual operador ou palavra-chave é utilizada para descobrir o tipo de dado de uma variável em JS?",
                options: [
                  "typeOf()",
                  "typeof",
                  "checkType",
                  "classOf"
                ],
                correctAnswer: "1",
                explanation: "A palavra-chave 'typeof' é um operador unário que retorna uma string contendo a descrição do tipo do operando.",
                points: 15
              }
            ]
          }
        ]
      },
      {
        id: "js_m2",
        title: "Módulo 2: Decisões condicionais (If/Else)",
        description: "Controle o fluxo do seu robô ou programa fazendo perguntas lógicas.",
        lessons: [
          {
            id: "js_m2_l1",
            title: "Se, Senão e Comparação",
            description: "Crie caminhos alternativos dependendo das condições do ambiente.",
            exercises: [
              {
                id: "js_e6",
                type: "fill_blank",
                title: "A Condição do Voto",
                question: "Preencha com a instrução condicional correta para que o JavaScript valide se a pessoa tem mais de 18 anos.",
                codeSnippet: "let idade = 20;\n___ (idade >= 18) {\n  console.log(\"Voto Liberado\");\n} else {\n  console.log(\"Voto Negado\");\n}",
                correctAnswer: "if",
                explanation: "A cláusula principal de uma declaração condicional é o 'if', seguido pela condição em parênteses.",
                points: 15
              },
              {
                id: "js_e7",
                type: "drag_arrange",
                title: "Fluxo do Semáforo",
                question: "Ordene o semáforo lógico abaixo (se for verde avança, senão pare).",
                dragParts: [
                  "if (sinal === \"verde\") {",
                  "  console.log(\"Siga!\");",
                  "} else {",
                  "  console.log(\"Pare!\");",
                  "}"
                ],
                correctAnswer: "0,1,2,3,4",
                explanation: "Começamos estabelecendo o teste se é verde, fechamos o bloco '{ Siga! }', abrimos a negação absoluta 'else {', e encerramos com seu respectivo comportamento '{ Pare! }'.",
                points: 20
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "python",
    name: "Python",
    icon: "Cpu",
    color: "from-blue-500 to-indigo-600",
    accentColor: "bg-blue-500",
    textColor: "text-blue-600",
    description: "Estude o queridinho da Inteligência Artificial e Ciência de Dados: limpo, poderoso e direto ao ponto.",
    modules: [
      {
        id: "py_m1",
        title: "Módulo 1: Sintaxe Limpa e Pythonica",
        description: "O poder da indentação, caixas de tipo dinâmico e impressões diretas.",
        lessons: [
          {
            id: "py_m1_l1",
            title: "A Função print e Variáveis",
            description: "Aprenda a exibir seus pensamentos sem ponto e vírgulas obrigatórios.",
            exercises: [
              {
                id: "py_e1",
                type: "multiple_choice",
                title: "Básico do Python",
                question: "Como exibimos informações no console em Python de forma nativa?",
                options: [
                  "console.log(\"Olá\")",
                  "print(\"Olá\")",
                  "output(\"Olá\")",
                  "echo \"Olá\""
                ],
                correctAnswer: "1",
                explanation: "Em Python usar 'print()' escreve os argumentos formatados diretamente na tela de saída standard.",
                points: 10
              },
              {
                id: "py_e2",
                type: "fill_blank",
                title: "Conversor de Moedas",
                question: "No Python, definimos valores facilmente. Escreva qual caractere de atribuição de valor falta abaixo:",
                codeSnippet: "dolar ___ 5.50\nprint(dolar)",
                correctAnswer: "=",
                explanation: "O caractere '=' único é o sinal lógico e físico de atribuição em Python.",
                points: 15
              },
              {
                id: "py_e3",
                type: "output",
                title: "Concatenando Texto",
                question: "Qual será a saída exata gerada pelo código Python abaixo?",
                codeSnippet: "curso = \"Python\"\nnivel = \"1\"\nprint(curso + nivel)",
                correctAnswer: "Python1",
                explanation: "Diferente de somar valores matematicamente, o operador '+' soma strings, colando-as lado a lado sem gerenciar espaços adicionais automáticos.",
                points: 20
              }
            ]
          }
        ]
      },
      {
        id: "py_m2",
        title: "Módulo 2: Listas e Loops Pythonicos",
        description: "Estruturas de dados nativas que tornam Python incrível.",
        lessons: [
          {
            id: "py_m2_l1",
            title: "Desbravando Listas",
            description: "Crie coleções ordenadas, adicione dados e mude itens.",
            exercises: [
              {
                id: "py_e4",
                type: "multiple_choice",
                title: "Como criar listas em Python",
                question: "Qual das seguintes alternativas cria uma lista válida contendo linguagens?",
                options: [
                  "linguagens = [\"Py\", \"JS\"]",
                  "linguagens = (\"Py\", \"JS\")",
                  "linguagens = { \"Py\", \"JS\" }",
                  "linguagens = 'Py', 'JS'"
                ],
                correctAnswer: "0",
                explanation: "Em Python utilizam-se colchetes '[' e ']' para simbolizar estruturas mutáveis ordenadas denominadas 'lists'.",
                points: 15
              },
              {
                id: "py_e5",
                type: "output",
                title: "O Ponto Inicial",
                question: "A indexação de listas em Python começa em que número? O que printa abaixo?",
                codeSnippet: "frutas = [\"Morango\", \"Uva\", \"Limão\"]\nprint(frutas[0])",
                correctAnswer: "Morango",
                explanation: "Indexações de arranjos e listas em quase todas as linguagens modernas iniciam do 0. Logo, frutas[0] é o item 'Morango'.",
                points: 15
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "html_css",
    name: "HTML/CSS",
    icon: "Layout",
    color: "from-rose-400 to-orange-500",
    accentColor: "bg-rose-500",
    textColor: "text-rose-600",
    description: "Monte o corpo das páginas de internet e decore-as com as cores, margens e flexbox modernos.",
    modules: [
      {
        id: "html_m1",
        title: "Módulo 1: Anatomia da Página Web (HTML)",
        description: "Introdução às Tags básicas e hierarquias estruturais.",
        lessons: [
          {
            id: "html_m1_l1",
            title: "Títulos e Texto",
            description: "Dê cabeçalhos e parágrafos estruturados para sua homepage.",
            exercises: [
              {
                id: "html_e1",
                type: "multiple_choice",
                title: "O Título Maior",
                question: "Qual das seguintes Tags HTML representa o título mais importante no topo hierárquico?",
                options: [
                  "<title>",
                  "<h6>",
                  "<h1>",
                  "<p>"
                ],
                correctAnswer: "2",
                explanation: "A tag '<h1>' representa o cabeçalho nível 1 (mais relevante). O '<title>' apenas dá nome físico à aba do navegador.",
                points: 10
              },
              {
                id: "html_e2",
                type: "fill_blank",
                title: "Hiperlinks Úteis",
                question: "Qual atributo define o link de destino de uma Tag de âncora 'a'?",
                codeSnippet: "<a ___=\"https://google.com\">Ir para o Google</a>",
                correctAnswer: "href",
                explanation: "O atributo 'href' (hypertext reference) conecta a âncora física a um URL de redirecionamento de site.",
                points: 15
              },
              {
                id: "html_e3",
                type: "drag_arrange",
                title: "Esqueleto Web",
                question: "Arrume as tags na ordem ideal de envolvimento padrão de parágrafo no HTML.",
                dragParts: [
                  "<div>",
                  "  <p>Isso é um texto</p>",
                  "</div>"
                ],
                correctAnswer: "0,1,2",
                explanation: "As estruturas de conteúdo como '<p>' vão dentro de contêineres estruturais como '<div>'.",
                points: 15
              }
            ]
          }
        ]
      },
      {
        id: "html_m2",
        title: "Módulo 2: Estilizando seu site com CSS",
        description: "Dê vida ao layout chato com paleta de cores e molduras chamativas.",
        lessons: [
          {
            id: "html_m2_l1",
            title: "Seletores e Cores",
            description: "Controle as cores dos seus links e títulos.",
            exercises: [
              {
                id: "html_e4",
                type: "multiple_choice",
                title: "Cor de Fundo",
                question: "Qual propriedade CSS altera a cor do pano de fundo ou card?",
                options: [
                  "color",
                  "text-color",
                  "background-color",
                  "font-style"
                ],
                correctAnswer: "2",
                explanation: "A propriedade CSS 'background-color' manipula a camada cromática traseira do bloco HTML de destino.",
                points: 15
              },
              {
                id: "html_e5",
                type: "output",
                title: "Diferença das Margens",
                question: "Qual espaçamento atua para o LADO DE FORA do elemento? (Digite: margin ou padding)",
                codeSnippet: "/* Espaço entre um elemento e seus vizinhos lá fora */\n.card {\n  ___: 20px;\n}",
                correctAnswer: "margin",
                explanation: "O 'margin' empurra os outros elementos para longe na parte exterior. O 'padding' dá respiro às coisas do lado de dentro do elemento.",
                points: 15
              }
            ]
          }
        ]
      }
    ]
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach_first_code",
    title: "Primeiro Código Escrito",
    description: "Complete a sua primeira lição de código na plataforma.",
    icon: "Code",
    xpNeeded: 10,
    requirementsMet: (progress) => progress.completedLessonIds.length >= 1
  },
  {
    id: "ach_string_master",
    title: "Mestre das Strings",
    description: "Complete 5 lições focadas em formatação, texto ou saídas.",
    icon: "MessageSquare",
    xpNeeded: 50,
    requirementsMet: (progress) => progress.completedLessonIds.length >= 5
  },
  {
    id: "ach_beginner_challenger",
    title: "Desafiador Iniciante",
    description: "Complete pelo menos 3 desafios práticos de código.",
    icon: "Sparkles",
    xpNeeded: 30,
    requirementsMet: (progress) => progress.completedLessonIds.length >= 3
  },
  {
    id: "ach_perfect",
    title: "Coração de Aço",
    description: "Mantenha o status original de 5 vidas cheias ao desbloquear lições.",
    icon: "Heart",
    xpNeeded: 0,
    requirementsMet: (progress) => progress.hearts === 5 && progress.completedLessonIds.length > 0
  }
];

// Progression system level helper functions
export function getLevelFromXP(xp: number): number {
  if (xp < 50) return 1;
  if (xp < 120) return 2;
  if (xp < 220) return 3;
  if (xp < 350) return 4;
  if (xp < 500) return 5;
  return Math.floor((xp - 500) / 200) + 6;
}

export function getXPForNextLevel(currentLevel: number): number {
  if (currentLevel === 1) return 50;
  if (currentLevel === 2) return 120;
  if (currentLevel === 3) return 220;
  if (currentLevel === 4) return 350;
  if (currentLevel === 5) return 500;
  return 500 + (currentLevel - 5) * 200;
}

export function getXPThresholdForCurrentLevel(currentLevel: number): number {
  if (currentLevel === 1) return 0;
  if (currentLevel === 2) return 50;
  if (currentLevel === 3) return 120;
  if (currentLevel === 4) return 220;
  if (currentLevel === 5) return 350;
  return 500 + (currentLevel - 6) * 200;
}

