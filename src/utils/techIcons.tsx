import React from 'react'
import { Code } from 'lucide-react'

function svgAsset(slug: string, className = 'h-4 w-4'): React.ReactNode {
  return (
    <img
      src={`/icons/tech/${slug}.svg`}
      alt=""
      aria-hidden="true"
      width={16}
      height={16}
      loading="lazy"
      decoding="async"
      className={`${className} shrink-0 object-contain select-none`}
    />
  )
}

type IconBuilder = (className: string) => React.ReactNode

const techIconBuilders: Record<string, IconBuilder> = {
  // Logotipos oficiais locais (public/icons/tech/*.svg)
  react: (cls) => svgAsset('react', cls),
  typescript: (cls) => svgAsset('typescript', cls),
  javascript: (cls) => svgAsset('javascript', cls),
  nextjs: (cls) => svgAsset('nextjs', cls),
  vite: (cls) => svgAsset('vite', cls),
  nodejs: (cls) => svgAsset('nodejs', cls),
  tailwind: (cls) => svgAsset('tailwind', cls),
  d3: (cls) => svgAsset('d3', cls),
  python: (cls) => svgAsset('python', cls),
  postgresql: (cls) => svgAsset('postgresql', cls),
  mongodb: (cls) => svgAsset('mongodb', cls),
  docker: (cls) => svgAsset('docker', cls),
  git: (cls) => svgAsset('git', cls),
  figma: (cls) => svgAsset('figma', cls),
  html: (cls) => svgAsset('html', cls),
  css: (cls) => svgAsset('css', cls),
  sass: (cls) => svgAsset('sass', cls),
  firebase: (cls) => svgAsset('firebase', cls),
  graphql: (cls) => svgAsset('graphql', cls),
  redux: (cls) => svgAsset('redux', cls),
  java: (cls) => svgAsset('java', cls),
  go: (cls) => svgAsset('go', cls),
  cpp: (cls) => svgAsset('cpp', cls),
  csharp: (cls) => svgAsset('csharp', cls),
  c: (cls) => svgAsset('c', cls),
  ruby: (cls) => svgAsset('ruby', cls),
  php: (cls) => svgAsset('php', cls),
  laravel: (cls) => svgAsset('laravel', cls),
  vue: (cls) => svgAsset('vue', cls),
  angular: (cls) => svgAsset('angular', cls),
  svelte: (cls) => svgAsset('svelte', cls),
  nestjs: (cls) => svgAsset('nestjs', cls),
  mysql: (cls) => svgAsset('mysql', cls),
  redis: (cls) => svgAsset('redis', cls),
  sqlite: (cls) => svgAsset('sqlite', cls),
  gcp: (cls) => svgAsset('gcp', cls),
  netlify: (cls) => svgAsset('netlify', cls),
  kubernetes: (cls) => svgAsset('kubernetes', cls),
  jest: (cls) => svgAsset('jest', cls),
  cypress: (cls) => svgAsset('cypress', cls),
  storybook: (cls) => svgAsset('storybook', cls),
  springboot: (cls) => svgAsset('springboot', cls),
  supabase: (cls) => svgAsset('supabase', cls),
  linux: (cls) => svgAsset('linux', cls),

  // Logotipos vetoriais fiéis com suporte a tema escuro e claro
  vercel: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0 text-surface-900`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.5L22.5 20.5H1.5L12 2.5Z" />
    </svg>
  ),
  express: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0 text-surface-900`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 12h8.5c0-2.7-1.9-4.5-4.25-4.5S2.5 9.3 2.5 12s1.9 4.5 4.25 4.5c1.55 0 2.9-.7 3.65-1.75" />
      <path d="M13.5 7.5L21 16.5" />
      <path d="M21 7.5L13.5 16.5" />
    </svg>
  ),
  prisma: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0 text-surface-900`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11.6 2.3L3.7 15.6a1.4 1.4 0 0 0 .5 1.9l6.7 3.9a1.4 1.4 0 0 0 1.3.1l7.6-2.9a1.4 1.4 0 0 0 .8-1.9L13.9 2.3a1.3 1.3 0 0 0-2.3 0Z" />
      <path d="M12.2 2.5v18.7" />
    </svg>
  ),
  rust: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="#F74C00"
        strokeWidth="2.4"
        strokeDasharray="2.3 1.5"
      />
      <circle cx="12" cy="12" r="5.6" fill="currentColor" className="text-surface-100" />
      <path
        d="M9.4 15.2V8.8h3.3c1.25 0 2.1.72 2.1 1.85 0 .88-.52 1.5-1.35 1.75l1.55 2.8h-1.6l-1.35-2.55h-1.25v2.55H9.4Zm1.4-3.75h1.7c.58 0 .92-.3.92-.78 0-.5-.34-.78-.92-.78h-1.7v1.56Z"
        fill="#F74C00"
      />
    </svg>
  ),
  django: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#092E20" />
      <path
        d="M11 6.2v8.4c0 1.45-.85 2.35-2.45 2.35-1.5 0-2.55-.95-2.55-2.45 0-1.5 1.05-2.48 2.55-2.48.4 0 .75.08 1.05.24V6.2H11Zm-1.4 7.35a1.2 1.2 0 0 0-.95-.42c-.74 0-1.22.52-1.22 1.35 0 .82.48 1.35 1.22 1.35.62 0 .95-.38.95-1.1v-1.18Z"
        fill="#44B78B"
      />
      <path
        d="M15.8 9.9v5.45c0 1.85-.85 2.95-2.65 3.45l-1.05-1.15c1.35-.4 1.95-1.15 1.95-2.3V9.9h1.75Zm0-3.3v1.65h-1.75V6.6h1.75Z"
        fill="#44B78B"
      />
    </svg>
  ),
  aws: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0 text-surface-900`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 12.2l1.2-4.7h1.4l1.2 4.7h-1.1l-.25-1.05H4.75l-.25 1.05H3.5Zm1.45-2.05h.9l-.45-1.75-.45 1.75Zm4.2 2.05L8.05 7.5h1.2l.65 3.1.75-3.1h1l.75 3.1.65-3.1h1.15l-1.1 4.7h-1.15l-.75-3-.75 3H9.15Zm6.25.15c-.8 0-1.45-.25-1.95-.65l.45-.9c.42.32.92.52 1.45.52.52 0 .82-.2.82-.52 0-.35-.38-.48-1.02-.68-.88-.28-1.52-.66-1.52-1.5 0-.9.75-1.55 1.88-1.55.68 0 1.3.2 1.72.52l-.42.88c-.38-.25-.82-.4-1.25-.4-.48 0-.75.2-.75.48 0 .32.35.46 1.02.68.9.28 1.52.66 1.52 1.52 0 .95-.78 1.6-1.95 1.6Z"
        fill="currentColor"
      />
      <path
        d="M4.2 15.3c4.6 3.1 10.7 3.25 15.2.5"
        stroke="#FF9900"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M17.5 14.9l2.4.55-.65 2.25"
        stroke="#FF9900"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  stripe: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF" />
      <path
        d="M11.35 9.75c0-.66.54-.92 1.44-.92 1.29 0 2.92.39 4.21 1.09V6.17a11.1 11.1 0 0 0-4.21-.78c-3.44 0-5.73 1.8-5.73 4.81 0 4.69 6.46 3.94 6.46 5.96 0 .78-.68 1.03-1.63 1.03-1.41 0-3.22-.58-4.65-1.36v3.8c1.58.68 3.18.97 4.65.97 3.53 0 5.95-1.74 5.95-4.79-.02-5.06-6.49-4.16-6.49-6.06Z"
        fill="#FFFFFF"
      />
    </svg>
  ),
  leaflet: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M19.5 3.5C12.2 3.8 6.4 8.2 5.3 15.8c-.2 1.3-.1 2.6.2 3.8 1.2.3 2.5.4 3.8.2 7.6-1.1 11.9-6.9 12.2-14.2 0-.7-.1-1.4-.2-2.1-.6-.1-1.2-.1-1.8 0Z"
        fill="#199900"
      />
      <path
        d="M19.5 3.5C14.8 8.3 10.1 13.5 5.5 19.6c1.2.3 2.5.4 3.8.2 7.6-1.1 11.9-6.9 12.2-14.2 0-.7-.1-1.4-.2-2.1-.6-.1-1.2-.1-1.8 0Z"
        fill="#78C800"
      />
      <path
        d="M4.2 20.8c4.4-4.7 9.6-10 15.2-15.4"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  ),
  gemini: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gemini-sparkle-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="50%" stopColor="#9B72CB" />
          <stop offset="100%" stopColor="#D96570" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"
        fill="url(#gemini-sparkle-grad)"
      />
    </svg>
  ),
  llm: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 6.5L12 4l6 2.5M6 17.5L12 20l6-2.5M6 6.5v11M18 6.5v11M6 12l6-3 6 3-6 3-6-3Z" className="text-accent-400" />
      <circle cx="12" cy="4" r="1.6" fill="#38BDF8" stroke="none" />
      <circle cx="6" cy="6.5" r="1.6" fill="#818CF8" stroke="none" />
      <circle cx="18" cy="6.5" r="1.6" fill="#C084FC" stroke="none" />
      <circle cx="6" cy="17.5" r="1.6" fill="#38BDF8" stroke="none" />
      <circle cx="18" cy="17.5" r="1.6" fill="#818CF8" stroke="none" />
      <circle cx="12" cy="20" r="1.6" fill="#C084FC" stroke="none" />
    </svg>
  ),
  gtk: (cls) => (
    <svg
      viewBox="0 0 24 24"
      className={`${cls} shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <polygon points="12,2.5 21,7.5 12,12.5 3,7.5" fill="#E63946" />
      <polygon points="3,7.5 12,12.5 12,21.5 3,16.5" fill="#2A9D8F" />
      <polygon points="21,7.5 12,12.5 12,21.5 21,16.5" fill="#3B82F6" />
    </svg>
  ),
}

const normalizedKeys: Record<string, string> = {
  react: 'react',
  reactjs: 'react',
  typescript: 'typescript',
  ts: 'typescript',
  javascript: 'javascript',
  js: 'javascript',
  nextjs: 'nextjs',
  next: 'nextjs',
  vite: 'vite',
  vitejs: 'vite',
  nodejs: 'nodejs',
  node: 'nodejs',
  tailwind: 'tailwind',
  tailwindcss: 'tailwind',
  d3: 'd3',
  d3js: 'd3',
  python: 'python',
  py: 'python',
  postgresql: 'postgresql',
  postgres: 'postgresql',
  mongodb: 'mongodb',
  mongo: 'mongodb',
  docker: 'docker',
  git: 'git',
  figma: 'figma',
  html: 'html',
  html5: 'html',
  css: 'css',
  css3: 'css',
  sass: 'sass',
  scss: 'sass',
  firebase: 'firebase',
  graphql: 'graphql',
  gql: 'graphql',
  redux: 'redux',
  java: 'java',
  go: 'go',
  golang: 'go',
  rust: 'rust',
  cpp: 'cpp',
  'c++': 'cpp',
  cplusplus: 'cpp',
  csharp: 'csharp',
  'c#': 'csharp',
  ruby: 'ruby',
  rails: 'ruby',
  php: 'php',
  laravel: 'laravel',
  vue: 'vue',
  vuejs: 'vue',
  angular: 'angular',
  svelte: 'svelte',
  nestjs: 'nestjs',
  mysql: 'mysql',
  redis: 'redis',
  sqlite: 'sqlite',
  prisma: 'prisma',
  aws: 'aws',
  gcp: 'gcp',
  googlecloud: 'gcp',
  vercel: 'vercel',
  netlify: 'netlify',
  kubernetes: 'kubernetes',
  k8s: 'kubernetes',
  jest: 'jest',
  cypress: 'cypress',
  storybook: 'storybook',
  stripe: 'stripe',
  springboot: 'springboot',
  spring: 'springboot',
  django: 'django',
  c: 'c',
  clang: 'c',
  supabase: 'supabase',
  leaflet: 'leaflet',
  express: 'express',
  expressjs: 'express',
  ai: 'gemini',
  gemini: 'gemini',
  geminiai: 'gemini',
  aiengineer: 'gemini',
  llm: 'llm',
  llms: 'llm',
  linux: 'linux',
  gtk: 'gtk',
  gtk3: 'gtk',
}

export function normalizeTechKey(techName: string): string {
  const raw = techName.toLowerCase().trim()
  const compact = raw.replace(/[.\s-]/g, '')
  if (normalizedKeys[compact]) {
    return normalizedKeys[compact]
  }

  // Remove sufixos de versão como "React 19", "Tailwind CSS v4", "Express 5"
  const withoutVersion = raw
    .replace(/\bv?\d+(?:\.\d+)*\b/g, '')
    .trim()
    .replace(/[.\s-]/g, '')
  if (withoutVersion && normalizedKeys[withoutVersion]) {
    return normalizedKeys[withoutVersion]
  }

  // Correspondência para nomes compostos (ex.: "Upstash Redis", "Google Gemini")
  if (compact.includes('redis')) return 'redis'
  if (compact.includes('gemini')) return 'gemini'
  if (compact.includes('postgres')) return 'postgresql'
  if (compact.includes('tailwind')) return 'tailwind'

  return withoutVersion || compact
}

export function getTechIcon(
  techName: string,
  className = 'h-4 w-4',
): React.ReactNode {
  const resolvedKey = normalizeTechKey(techName)
  const builder = techIconBuilders[resolvedKey]
  if (builder) return builder(className)

  return <Code className={`${className} shrink-0 text-surface-400`} />
}
