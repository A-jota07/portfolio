export type Language = 'pt' | 'en'

export interface CareerTrackItem {
  id: string
  code: string
  title: 'Front-End Developer' | 'Back-End Developer' | 'Full-Stack Developer' | 'AI Engineer'
  summary: string
  stack: string[]
}

export interface LearningTrailItem {
  id: string
  step: string
  period: string
  originType: 'personal' | 'guided'
  originLabel: string
  track: 'Front-End' | 'Back-End' | 'Full-Stack' | 'AI Engineer'
  title: string
  subtitle: string
  story: string
  learnings: string[]
  tags: string[]
  repoUrl: string
  liveUrl?: string
  secondaryRepoUrl?: string
  secondaryRepoLabel?: string
  highlight?: boolean
}

export interface TimelineItem {
  period: string
  role: string
  organization: string
  location: string
  description: string
  highlights: string[]
}

export interface StudyingItem {
  topic: string
  focus: string
  status: string
}

export interface PhilosophyItem {
  code: string
  title: string
  description: string
}

export interface ProfileData {
  fullName: string
  shortName: string
  handle: string
  role: string
  rotatingRoles: string[]
  location: string
  availability: string
  yearsOfExperience: number
  repositoriesCount: number
  email: string
  githubUrl: string
  linkedinUrl: string
  bioShort: string
  bioExtended: string
  careerTracks: CareerTrackItem[]
  philosophy: PhilosophyItem[]
  learningTrail: LearningTrailItem[]
  timeline: TimelineItem[]
  studyingNow: StudyingItem[]
}

export const CAREER_TITLES = [
  'Front-End Developer',
  'Back-End Developer',
  'Full-Stack Developer',
  'AI Engineer',
] as const

export const PROFILE_BY_LANG: Record<Language, ProfileData> = {
  pt: {
    fullName: 'Alexandre Cássio de Souza Junior',
    shortName: 'Alexandre Junior',
    handle: 'A-jota07',
    role: 'Full-Stack Developer & AI Engineer',
    rotatingRoles: [
      'Front-End Developer',
      'Back-End Developer',
      'Full-Stack Developer',
      'AI Engineer',
    ],
    location: 'Rondonópolis - MT',
    availability: 'Disponível para trabalho',
    yearsOfExperience: 2,
    repositoriesCount: 25,
    email: 'alexandrecassiodesouzajunior@gmail.com',
    githubUrl: 'https://github.com/A-jota07',
    linkedinUrl: 'https://linkedin.com/in/alexandre-c-souza-jr',
    bioShort:
      'Atuo como Front-End Developer, Back-End Developer, Full-Stack Developer e AI Engineer — unindo interfaces reativas de alta performance, APIs escaláveis e inteligência artificial aplicada.',
    bioExtended:
      'Estudante de Ciência da Computação que evoluiu de fundamentos em Python, C e Web para sistemas completos em produção com React, TypeScript, Vue, Node.js, Go, bancos SQL/NoSQL e integração prática com LLMs e Google Gemini.',
    careerTracks: [
      {
        id: 'frontend',
        code: '// 01. front_end',
        title: 'Front-End Developer',
        summary:
          'SPAs acessíveis e responsivas em React 19, TypeScript, Vue.js, Tailwind CSS v4, Leaflet e animações fluidas a 60fps.',
        stack: ['React', 'TypeScript', 'Vue.js', 'Tailwind CSS'],
      },
      {
        id: 'backend',
        code: '// 02. back_end',
        title: 'Back-End Developer',
        summary:
          'APIs REST seguras, autenticação JWT/Passport, Go serverless, Node.js/Express, Python e modelagem PostgreSQL, MongoDB e Redis.',
        stack: ['Node.js', 'Go', 'Python', 'PostgreSQL'],
      },
      {
        id: 'fullstack',
        code: '// 03. full_stack',
        title: 'Full-Stack Developer',
        summary:
          'Arquitetura ponta a ponta do banco de dados ao deploy em nuvem (Vercel, Render, Supabase) com foco em produto real e resiliência.',
        stack: ['TypeScript', 'Supabase', 'Docker', 'Vercel'],
      },
      {
        id: 'ai-engineer',
        code: '// 04. ai_engineer',
        title: 'AI Engineer',
        summary:
          'Integração de LLMs (Google Gemini API), automação inteligente de diagnósticos técnicos, pipelines de dados e sistemas assistidos por IA.',
        stack: ['Gemini AI', 'Python', 'LLM', 'SQLite'],
      },
    ],
    philosophy: [
      {
        code: '// 01. interface_como_engenharia',
        title: 'Capricho Visual & Responsividade',
        description:
          'Interfaces rápidas, acessíveis (WCAG AA), 100% responsivas do mobile ao desktop e com zero layout shift.',
      },
      {
        code: '// 02. arquitetura_ponta_a_ponta',
        title: 'Sistemas Resilientes & Seguros',
        description:
          'Circuit-breakers, cache em camadas, autenticação JWT, validação estrita e proteção contra falhas em produção.',
      },
      {
        code: '// 03. ia_e_aprendizado_continuo',
        title: 'Engenharia Aplicada & IA',
        description:
          'Cada projeto resolve um problema real — da programação de hardware em C/Linux até laudos automatizados com Gemini AI.',
      },
    ],
    learningTrail: [
      {
        id: 'foundations-python-django',
        step: '01',
        period: '2025',
        originType: 'guided',
        originLabel: 'Trilha Formativa · Base Web & Python',
        track: 'Back-End',
        title: 'Primeiros Passos: Python, Django & Fundamentos Web',
        subtitle: 'Onde a base de lógica, POO e desenvolvimento web tomou forma',
        story:
          'Tudo começou consolidando lógica de programação, orientação a objetos em Python e construção de aplicações servidoras com Django, HTML5, CSS3 e JavaScript. Foi o alicerce para entender rotas, templates, ORM e ciclo HTTP antes de partir para arquiteturas desacopladas.',
        learnings: [
          'Modelagem MVC/MVT com Django e persistência relacional',
          'POO em Python e estruturação limpa de módulos',
          'Base sólida de HTML semântico, CSS responsivo e JavaScript',
        ],
        tags: ['Python', 'Django', 'HTML5', 'CSS3', 'JavaScript'],
        repoUrl: 'https://github.com/A-jota07/agendas-django',
        secondaryRepoUrl: 'https://github.com/A-jota07/fundamentos',
        secondaryRepoLabel: 'fundamentos (Web)',
      },
      {
        id: 'knowledge-master',
        step: '02',
        period: 'Dez 2025',
        originType: 'guided',
        originLabel: 'Projeto Guiado · Arquitetura Full-Stack',
        track: 'Full-Stack',
        title: 'Knowledge — Plataforma Full-Stack de Base de Conhecimento',
        subtitle: 'Minha virada de chave unindo Vue.js, Node.js, PostgreSQL e MongoDB',
        story:
          'No Knowledge (knowledge-master), construí uma plataforma completa de gestão de conhecimento e artigos técnicos. No backend em Node.js/Express com Consign, implementei autenticação via Passport + JWT, persistência relacional no PostgreSQL com Knex para usuários/categorias/artigos, e um job agendado com node-schedule gravando estatísticas no MongoDB via Mongoose. No frontend em Vue.js + Vuex, estruturei árvore hierárquica de categorias, editor rico e controle de acesso admin.',
        learnings: [
          'Persistência poliglota integrando PostgreSQL (Knex) e MongoDB (Mongoose)',
          'Autenticação stateless com Passport JWT e proteção de rotas administrativas',
          'Frontend reativo em Vue.js com Vuex, Vue Router e árvore de categorias',
        ],
        tags: ['Vue.js', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB'],
        repoUrl: 'https://github.com/A-jota07/knowledge-master',
        highlight: true,
      },
      {
        id: 'chronos-pomodoro',
        step: '03',
        period: 'Jan 2026',
        originType: 'personal',
        originLabel: 'Projeto Pessoal · Publicado',
        track: 'Front-End',
        title: 'Chronos Pomodoro — Gestão de Foco & React/TypeScript',
        subtitle: 'Evoluindo para tipagem estrita e experiência de interface moderna',
        story:
          'Após dominar o fluxo Full-Stack, mergulhei em React com TypeScript e Vite para criar o Chronos Pomodoro — uma aplicação leve e responsiva publicada na Vercel, aplicando ciclos de foco configuráveis, estado previsível e componentização moderna.',
        learnings: [
          'Gerenciamento de ciclos temporais e estado reativo em React + TypeScript',
          'Build rápido com Vite e deploy contínuo na Vercel',
          'Foco em usabilidade e interface minimalista sem distrações',
        ],
        tags: ['React', 'TypeScript', 'Vite', 'CSS3', 'Vercel'],
        repoUrl: 'https://github.com/A-jota07/chronos-pomodoro',
        liveUrl: 'https://chronos-pomodoro-tawny.vercel.app',
      },
      {
        id: 'hd-control-ai-and-c',
        step: '04',
        period: 'Out – Nov 2026',
        originType: 'personal',
        originLabel: 'Projetos Pessoais · IA & Sistemas',
        track: 'AI Engineer',
        title: 'HD Control Studio (Gemini AI) & MCHOSE Control (C / Linux)',
        subtitle: 'Da engenharia de baixo nível em C/USB até diagnósticos inteligentes com IA',
        story:
          'Para resolver demandas reais de bancada e hardware no Linux, criei dois projetos autorais complementares: o MCHOSE A7 Linux em C + GTK3 (comunicando direto via USB/HID com sensor PAW3950 a 8000Hz) e o HD Control Studio em Python + GTK3 + SQLite, integrando a API do Google Gemini AI para interpretar atributos críticos S.M.A.R.T. e I/O em tempo real e emitir laudos técnicos automatizados.',
        learnings: [
          'Engenharia de IA aplicada: prompts técnicos e análise de telemetria S.M.A.R.T. com Google Gemini',
          'Programação de sistemas em C/GTK3 com comunicação HID/udev no Linux',
          'Automação multiplataforma (Linux UDisks2/smartctl e Windows PowerShell WMI) com SQLite',
        ],
        tags: ['Python', 'Gemini AI', 'C', 'Linux', 'SQLite'],
        repoUrl: 'https://github.com/A-jota07/hd-control',
        secondaryRepoUrl: 'https://github.com/A-jota07/mchose-a7-linux',
        secondaryRepoLabel: 'mchose-a7-linux (C/GTK3)',
        highlight: true,
      },
      {
        id: 'portfolio-ide-cms',
        step: '05',
        period: 'Jul – Nov 2026',
        originType: 'personal',
        originLabel: 'Projeto Pessoal · Produção',
        track: 'Full-Stack',
        title: 'Portfólio IDE & CMS Headless Próprio',
        subtitle: 'Design System em OKLCH, painel administrativo e sincronização em nuvem',
        story:
          'Construí este próprio ecossistema com estética Dev Terminal/IDE em React 19, Tailwind CSS v4 e Framer Motion, conectado a um backend Express + TypeScript e Supabase para gerenciar cases técnicos em Markdown, temas dinâmicos, tradução automática e currículo em nuvem.',
        learnings: [
          'Design System em OKLCH com múltiplos temas, Command Palette (Ctrl+K) e i18n PT/EN',
          'CMS administrativo com editor Markdown, JWT, Zod e Supabase Realtime',
          'Hardening de segurança (CSP, rate limiting, validação de uploads e URLs)',
        ],
        tags: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Supabase'],
        repoUrl: 'https://github.com/A-jota07/portfolio',
        liveUrl: 'https://alexandrejunior.com.br',
      },
      {
        id: 'rapid-screening-tracker',
        step: '06',
        period: 'Nov 2026',
        originType: 'personal',
        originLabel: 'Projeto Pessoal · Em Produção',
        track: 'Full-Stack',
        title: 'Rapid Screening — Rastreamento Multi-Transportadoras com Mapa & GPS',
        subtitle: 'Projeto de rastreio de encomendas em Go Serverless + React + Leaflet',
        story:
          'Meu projeto de rastreio nasceu para resolver a fragmentação entre transportadoras (Correios, Azul Cargo, Loggi, Jadlog, Total Express e outras) com custo zero em produção. Projetei o backend em Go puro (net/http adaptado para Vercel Serverless) com detecção automática via Regex, cadeia multi-provedor com Circuit-Breaker (Site Rastreio, 17TRACK, TrackingMore e fallback inteligente), webhooks, cache L1/Edge/Upstash Redis e um frontend React + Leaflet com cálculo GPS Haversine até o CDD mais próximo.',
        learnings: [
          'Backend Go de alta performance com Serverless Functions, Circuit-Breaker e Webhooks',
          'Cache multi-camada (Memória L1 + Vercel Edge CDN + Upstash Redis REST)',
          'Mapa interativo Leaflet com rotas geográficas, CDDs brasileiros e navegação GPS',
        ],
        tags: ['Go', 'React', 'TypeScript', 'Leaflet', 'Redis', 'Vercel'],
        repoUrl: 'https://github.com/A-jota07/rapid-screening',
        liveUrl: 'https://rapid-screening.vercel.app',
        highlight: true,
      },
    ],
    timeline: [
      {
        period: '2024 — Presente',
        role: 'Full-Stack Developer & AI Engineer (Projetos em Produção)',
        organization: 'Atuação Independente & Open Source',
        location: 'Rondonópolis - MT',
        description:
          'Desenvolvimento completo de aplicações web, sistemas em Go/Python/C e integração com modelos de Inteligência Artificial, da concepção de interface ao deploy em nuvem.',
        highlights: [
          'Sistema de rastreamento multi-transportadoras em Go Serverless + React/Leaflet (Rapid Screening)',
          'Integração de Google Gemini AI para análise automatizada de hardware e laudos técnicos (HD Control Studio)',
          'Arquitetura de CMS próprio com React 19, TypeScript, Express, Supabase e deploy na Vercel/Render',
        ],
      },
      {
        period: 'Em andamento',
        role: 'Bacharelado em Ciência da Computação',
        organization: 'Formação Acadêmica Superior',
        location: 'Rondonópolis - MT',
        description:
          'Base sólida em estruturas de dados, complexidade de algoritmos, engenharia de software, bancos de dados relacionais/NoSQL e arquitetura de sistemas.',
        highlights: [
          'Desenvolvimento de projetos práticos em Python, Go, Node.js, TypeScript e bancos SQL/NoSQL',
          'Programação de baixo nível em C com foco em memória, ponteiros e protocolos USB/HID no Linux',
          'Foco em boas práticas de engenharia de software, segurança, testes automatizados e IA aplicada',
        ],
      },
    ],
    studyingNow: [
      {
        topic: 'AI Engineering & Agentes LLM',
        focus: 'Pipelines estruturados com Gemini/OpenAI, RAG, avaliação e automação assistida por IA',
        status: 'aplicando',
      },
      {
        topic: 'Go Serverless & Sistemas Distribuídos',
        focus: 'Concorrência em Go, cache distribuído em borda, circuit-breakers e resiliência de APIs',
        status: 'aprofundando',
      },
      {
        topic: 'Sistemas em C, Java & Arquitetura',
        focus: 'Gerenciamento de memória em C no Linux, fundamentos POO em Java e padrões de projeto',
        status: 'evoluindo',
      },
    ],
  },
  en: {
    fullName: 'Alexandre Cássio de Souza Junior',
    shortName: 'Alexandre Junior',
    handle: 'A-jota07',
    role: 'Full-Stack Developer & AI Engineer',
    rotatingRoles: [
      'Front-End Developer',
      'Back-End Developer',
      'Full-Stack Developer',
      'AI Engineer',
    ],
    location: 'Rondonópolis - MT, Brazil',
    availability: 'Available for work',
    yearsOfExperience: 2,
    repositoriesCount: 25,
    email: 'alexandrecassiodesouzajunior@gmail.com',
    githubUrl: 'https://github.com/A-jota07',
    linkedinUrl: 'https://linkedin.com/in/alexandre-c-souza-jr',
    bioShort:
      'I work as a Front-End Developer, Back-End Developer, Full-Stack Developer, and AI Engineer — combining high-performance reactive interfaces, scalable APIs, and applied artificial intelligence.',
    bioExtended:
      'Computer Science student who progressed from Python, C, and Web fundamentals to production systems built with React, TypeScript, Vue, Node.js, Go, SQL/NoSQL databases, and practical LLM / Google Gemini integrations.',
    careerTracks: [
      {
        id: 'frontend',
        code: '// 01. front_end',
        title: 'Front-End Developer',
        summary:
          'Accessible, mobile-first SPAs built with React 19, TypeScript, Vue.js, Tailwind CSS v4, Leaflet maps, and fluid 60fps animations.',
        stack: ['React', 'TypeScript', 'Vue.js', 'Tailwind CSS'],
      },
      {
        id: 'backend',
        code: '// 02. back_end',
        title: 'Back-End Developer',
        summary:
          'Secure REST APIs, JWT/Passport auth, Go serverless backends, Node.js/Express, Python, and PostgreSQL, MongoDB, and Redis data modeling.',
        stack: ['Node.js', 'Go', 'Python', 'PostgreSQL'],
      },
      {
        id: 'fullstack',
        code: '// 03. full_stack',
        title: 'Full-Stack Developer',
        summary:
          'End-to-end architecture from database schema to cloud deployment (Vercel, Render, Supabase) focused on reliability and real product delivery.',
        stack: ['TypeScript', 'Supabase', 'Docker', 'Vercel'],
      },
      {
        id: 'ai-engineer',
        code: '// 04. ai_engineer',
        title: 'AI Engineer',
        summary:
          'LLM integrations (Google Gemini API), intelligent technical diagnostics, data pipelines, and AI-assisted automation workflows.',
        stack: ['Gemini AI', 'Python', 'LLM', 'SQLite'],
      },
    ],
    philosophy: [
      {
        code: '// 01. interface_as_engineering',
        title: 'Visual Craft & Responsiveness',
        description:
          'Fast, accessible (WCAG AA), 100% responsive interfaces across mobile, tablet, and desktop with zero layout shift.',
      },
      {
        code: '// 02. end_to_end_architecture',
        title: 'Resilient & Secure Systems',
        description:
          'Circuit-breakers, layered caching, JWT authentication, strict schema validation, and production hardening.',
      },
      {
        code: '// 03. applied_ai_and_growth',
        title: 'Applied Engineering & AI',
        description:
          'Every project solves a real problem — from low-level C/Linux hardware utilities to automated Gemini AI diagnostics.',
      },
    ],
    learningTrail: [
      {
        id: 'foundations-python-django',
        step: '01',
        period: '2025',
        originType: 'guided',
        originLabel: 'Learning Track · Web & Python Foundations',
        track: 'Back-End',
        title: 'First Steps: Python, Django & Web Fundamentals',
        subtitle: 'Where core logic, OOP, and server-side web engineering took shape',
        story:
          'My journey started by mastering programming logic, object-oriented Python, and building server-rendered web apps with Django, HTML5, CSS3, and JavaScript. That foundation taught me routing, ORM patterns, and the HTTP lifecycle before moving into decoupled architectures.',
        learnings: [
          'MVC/MVT modeling with Django and relational persistence',
          'Python OOP and clean modular project structure',
          'Solid semantic HTML, responsive CSS, and JavaScript fundamentals',
        ],
        tags: ['Python', 'Django', 'HTML5', 'CSS3', 'JavaScript'],
        repoUrl: 'https://github.com/A-jota07/agendas-django',
        secondaryRepoUrl: 'https://github.com/A-jota07/fundamentos',
        secondaryRepoLabel: 'fundamentos (Web)',
      },
      {
        id: 'knowledge-master',
        step: '02',
        period: 'Dec 2025',
        originType: 'guided',
        originLabel: 'Guided Project · Full-Stack Architecture',
        track: 'Full-Stack',
        title: 'Knowledge — Full-Stack Knowledge Base Platform',
        subtitle: 'My turning point uniting Vue.js, Node.js, PostgreSQL, and MongoDB',
        story:
          'In Knowledge (knowledge-master), I built a full-featured knowledge base and technical publishing platform. On the Node.js/Express backend with Consign, I implemented Passport + JWT authentication, relational storage in PostgreSQL via Knex for users/categories/articles, and a node-schedule cron job persisting stats in MongoDB via Mongoose. On the Vue.js + Vuex frontend, I structured a hierarchical category tree, rich text editor, and admin access control.',
        learnings: [
          'Polyglot persistence combining PostgreSQL (Knex) and MongoDB (Mongoose)',
          'Stateless authentication with Passport JWT and admin route guards',
          'Reactive Vue.js frontend with Vuex state, Vue Router, and nested category trees',
        ],
        tags: ['Vue.js', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB'],
        repoUrl: 'https://github.com/A-jota07/knowledge-master',
        highlight: true,
      },
      {
        id: 'chronos-pomodoro',
        step: '03',
        period: 'Jan 2026',
        originType: 'personal',
        originLabel: 'Personal Project · Live on Vercel',
        track: 'Front-End',
        title: 'Chronos Pomodoro — Focus Timer with React & TypeScript',
        subtitle: 'Advancing into strict typing and modern reactive UI patterns',
        story:
          'After mastering full-stack workflows, I focused on React with TypeScript and Vite to ship Chronos Pomodoro — a fast, responsive productivity timer deployed on Vercel with configurable focus intervals and clean state management.',
        learnings: [
          'Predictable timer state and cycle orchestration in React + TypeScript',
          'Fast Vite bundling and continuous deployment on Vercel',
          'Minimalist distraction-free UX across viewports',
        ],
        tags: ['React', 'TypeScript', 'Vite', 'CSS3', 'Vercel'],
        repoUrl: 'https://github.com/A-jota07/chronos-pomodoro',
        liveUrl: 'https://chronos-pomodoro-tawny.vercel.app',
      },
      {
        id: 'hd-control-ai-and-c',
        step: '04',
        period: 'Oct – Nov 2026',
        originType: 'personal',
        originLabel: 'Personal Projects · AI & Systems',
        track: 'AI Engineer',
        title: 'HD Control Studio (Gemini AI) & MCHOSE Control (C / Linux)',
        subtitle: 'From low-level C/USB hardware control to AI-powered S.M.A.R.T. diagnostics',
        story:
          'To solve real workbench and Linux hardware needs, I built two original tools: MCHOSE A7 Linux in C + GTK3 (communicating over USB/HID with the PAW3950 8000Hz sensor) and HD Control Studio in Python + GTK3 + SQLite, integrating the Google Gemini AI API to analyze S.M.A.R.T. attributes and I/O benchmarks in real time and generate automated technical verdicts.',
        learnings: [
          'Applied AI Engineering: structured technical prompting and S.M.A.R.T. telemetry interpretation with Google Gemini',
          'Systems programming in C/GTK3 with Linux HID/udev device communication',
          'Cross-platform automation (Linux UDisks2/smartctl and Windows PowerShell WMI) with SQLite',
        ],
        tags: ['Python', 'Gemini AI', 'C', 'Linux', 'SQLite'],
        repoUrl: 'https://github.com/A-jota07/hd-control',
        secondaryRepoUrl: 'https://github.com/A-jota07/mchose-a7-linux',
        secondaryRepoLabel: 'mchose-a7-linux (C/GTK3)',
        highlight: true,
      },
      {
        id: 'portfolio-ide-cms',
        step: '05',
        period: 'Jul – Nov 2026',
        originType: 'personal',
        originLabel: 'Personal Project · Production',
        track: 'Full-Stack',
        title: 'IDE Portfolio & Custom Headless CMS',
        subtitle: 'OKLCH Design System, admin dashboard, and cloud synchronization',
        story:
          'I architected this Dev Terminal/IDE portfolio ecosystem using React 19, Tailwind CSS v4, and Framer Motion, backed by an Express + TypeScript API and Supabase to manage Markdown case studies, dynamic themes, automatic translation, and cloud-synced resumes.',
        learnings: [
          'OKLCH Design System with live theme switching, Command Palette (Ctrl+K), and PT/EN i18n',
          'Admin CMS with rich Markdown editing, JWT, Zod validation, and Supabase Realtime',
          'Security hardening (CSP headers, rate limiting, MIME upload checks, and URL validation)',
        ],
        tags: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Supabase'],
        repoUrl: 'https://github.com/A-jota07/portfolio',
        liveUrl: 'https://alexandrejunior.com.br',
      },
      {
        id: 'rapid-screening-tracker',
        step: '06',
        period: 'Nov 2026',
        originType: 'personal',
        originLabel: 'Personal Project · In Production',
        track: 'Full-Stack',
        title: 'Rapid Screening — Multi-Carrier Parcel Tracking with Map & GPS',
        subtitle: 'Parcel tracking platform powered by Go Serverless + React + Leaflet',
        story:
          'My parcel tracking system was built to unify fragmented Brazilian logistics carriers (Correios, Azul Cargo, Loggi, Jadlog, Total Express, and others) at zero operating cost. I engineered a pure Go backend (net/http adapted to Vercel Serverless) featuring Regex carrier auto-detection, a multi-provider chain with Circuit-Breaker failover (Site Rastreio, 17TRACK, TrackingMore, and smart fallback), webhooks, L1/Edge/Upstash Redis caching, and a React + Leaflet map with Haversine GPS routing to the nearest distribution center (CDD).',
        learnings: [
          'High-performance Go Serverless API with Circuit-Breaker resilience and Webhooks',
          'Multi-layer caching (In-Memory L1 + Vercel Edge CDN + Upstash Redis REST)',
          'Interactive Leaflet mapping with Brazilian logistics hubs and live GPS navigation',
        ],
        tags: ['Go', 'React', 'TypeScript', 'Leaflet', 'Redis', 'Vercel'],
        repoUrl: 'https://github.com/A-jota07/rapid-screening',
        liveUrl: 'https://rapid-screening.vercel.app',
        highlight: true,
      },
    ],
    timeline: [
      {
        period: '2024 — Present',
        role: 'Full-Stack Developer & AI Engineer (Production Projects)',
        organization: 'Independent Engineering & Open Source',
        location: 'Rondonópolis - MT, Brazil',
        description:
          'End-to-end delivery of web applications, Go/Python/C systems, and AI-powered diagnostics from interface design to cloud deployment.',
        highlights: [
          'Multi-carrier parcel tracking system built in Go Serverless + React/Leaflet (Rapid Screening)',
          'Google Gemini AI integration for automated disk health diagnostics and technical reports (HD Control Studio)',
          'Custom headless CMS with React 19, TypeScript, Express, Supabase, and Vercel/Render deployment',
        ],
      },
      {
        period: 'In progress',
        role: 'B.Sc. in Computer Science',
        organization: 'Undergraduate Degree',
        location: 'Rondonópolis - MT, Brazil',
        description:
          'Strong foundation in data structures, algorithms, software engineering, relational/NoSQL databases, and systems architecture.',
        highlights: [
          'Hands-on software engineering across Python, Go, Node.js, TypeScript, and SQL/NoSQL',
          'Low-level systems programming in C covering memory, pointers, and Linux USB/HID protocols',
          'Emphasis on software quality, application security, automated tests, and applied AI',
        ],
      },
    ],
    studyingNow: [
      {
        topic: 'AI Engineering & LLM Agents',
        focus: 'Structured pipelines with Gemini/OpenAI, RAG architectures, evals, and intelligent automation',
        status: 'applying',
      },
      {
        topic: 'Go Serverless & Distributed Systems',
        focus: 'Go concurrency, edge caching, circuit-breakers, and resilient multi-provider APIs',
        status: 'deepening',
      },
      {
        topic: 'Systems in C, Java & Architecture',
        focus: 'Memory management in C on Linux, Java OOP fundamentals, and software design patterns',
        status: 'growing',
      },
    ],
  },
}

export const PROFILE_DATA = PROFILE_BY_LANG.pt

export function getProfileData(language: Language): ProfileData {
  return PROFILE_BY_LANG[language]
}
