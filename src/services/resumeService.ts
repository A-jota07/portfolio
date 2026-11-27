import { getStoredAuthToken } from './authService'
import { supabaseClient } from './supabaseClient'
import { SYSTEM_RESUME_CATEGORY, SYSTEM_RESUME_TITLE } from './projectService'

const BASE_URL = (import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')
const RESUME_ENDPOINT = `${BASE_URL}/api/upload/resume`
const STORAGE_KEY = 'portfolio_resume_config'
const SUPABASE_CONFIG_PATH = 'resumes/resume-config.json'
export const RESUME_UPDATED_EVENT = 'portfolio-resume-updated'

export interface ResumeConfig {
  url: string
  filename: string
  enabled: boolean
  explicitlyDisabled?: boolean
  hasRemotePdf?: boolean
  updatedAt: string
}

interface SentinelMetadata {
  filename?: string
  enabled?: boolean
  explicitlyDisabled?: boolean
  hasRemotePdf?: boolean
  externalUrl?: string
  updatedAt?: string
}

const DEFAULT_CONFIG: ResumeConfig = {
  url: '',
  filename: 'Alexandre_Junior_CV.pdf',
  enabled: true,
  explicitlyDisabled: false,
  hasRemotePdf: false,
  updatedAt: new Date(0).toISOString(),
}

let inMemoryFullPdfUrl = ''

export function getCachedResumeConfig(): ResumeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CONFIG
    const parsed = JSON.parse(raw) as Partial<ResumeConfig>
    const explicitlyDisabled =
      typeof parsed.explicitlyDisabled === 'boolean'
        ? parsed.explicitlyDisabled
        : parsed.enabled === false && Boolean(parsed.url)

    return {
      url: typeof parsed.url === 'string' ? parsed.url : '',
      filename:
        typeof parsed.filename === 'string' && parsed.filename.trim()
          ? parsed.filename
          : DEFAULT_CONFIG.filename,
      enabled: explicitlyDisabled
        ? false
        : typeof parsed.enabled === 'boolean'
          ? parsed.enabled || !parsed.url
          : true,
      explicitlyDisabled,
      hasRemotePdf: Boolean(parsed.hasRemotePdf || parsed.url),
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : DEFAULT_CONFIG.updatedAt,
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

function saveCachedResumeConfig(config: ResumeConfig): void {
  if (config.url) {
    inMemoryFullPdfUrl = config.url
  } else if (config.explicitlyDisabled || config.hasRemotePdf === false) {
    inMemoryFullPdfUrl = ''
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch {
    // Se o Data URL exceder a quota do localStorage, salva apenas metadados leves
    try {
      const lightweight: ResumeConfig = {
        ...config,
        url: config.url.startsWith('data:') ? '' : config.url,
        hasRemotePdf: Boolean(config.url || config.hasRemotePdf),
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight))
    } catch {
      // Ignora erro de quota
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RESUME_UPDATED_EVENT, { detail: config }))
  }
}

async function fetchWithShortTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 3500,
): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

function parseSentinelMetadata(description: unknown): SentinelMetadata {
  if (typeof description !== 'string' || !description.trim()) return {}
  try {
    const parsed = JSON.parse(description) as SentinelMetadata
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function upsertSupabaseSentinel(
  meta: SentinelMetadata,
  payloadUrl?: string,
): Promise<boolean> {
  if (!supabaseClient) return false
  try {
    const { data: existing } = await supabaseClient
      .from('projects')
      .select('id, description, architecture_details')
      .eq('title', SYSTEM_RESUME_TITLE)
      .limit(1)

    const row = Array.isArray(existing) ? existing[0] : undefined
    const prevMeta = parseSentinelMetadata(row?.description)
    const nextPayload =
      payloadUrl !== undefined
        ? payloadUrl
        : typeof row?.architecture_details === 'string'
          ? row.architecture_details
          : ''

    const nextMeta: SentinelMetadata = {
      filename: meta.filename ?? prevMeta.filename ?? DEFAULT_CONFIG.filename,
      enabled: meta.enabled ?? prevMeta.enabled ?? true,
      explicitlyDisabled: meta.explicitlyDisabled ?? prevMeta.explicitlyDisabled ?? false,
      hasRemotePdf:
        meta.hasRemotePdf !== undefined
          ? meta.hasRemotePdf
          : Boolean(nextPayload),
      externalUrl:
        meta.externalUrl !== undefined ? meta.externalUrl : prevMeta.externalUrl,
      updatedAt: meta.updatedAt ?? new Date().toISOString(),
    }

    const dbPayload = {
      title: SYSTEM_RESUME_TITLE,
      description: JSON.stringify(nextMeta),
      category: SYSTEM_RESUME_CATEGORY,
      technologies: ['__system__'],
      architecture_details: nextPayload,
      github_url: null,
      cover_url: '/favicon.svg',
    }

    if (row?.id) {
      const { error } = await supabaseClient
        .from('projects')
        .update(dbPayload)
        .eq('id', row.id)
      return !error
    }

    const { error } = await supabaseClient.from('projects').insert([dbPayload])
    return !error
  } catch {
    return false
  }
}

async function fetchSentinelMetadataFromSupabase(): Promise<ResumeConfig | null> {
  if (!supabaseClient) return null
  try {
    const { data, error } = await supabaseClient
      .from('projects')
      .select('id, title, description, updated_at')
      .eq('title', SYSTEM_RESUME_TITLE)
      .limit(1)

    if (error || !Array.isArray(data) || data.length === 0) {
      return null
    }

    const row = data[0] as { description?: unknown; updated_at?: unknown }
    const meta = parseSentinelMetadata(row.description)
    const explicitlyDisabled = Boolean(meta.explicitlyDisabled)
    const externalUrl =
      typeof meta.externalUrl === 'string' ? meta.externalUrl : ''
    const hasRemotePdf = Boolean(meta.hasRemotePdf || externalUrl)

    return {
      url: externalUrl || inMemoryFullPdfUrl,
      filename: meta.filename || DEFAULT_CONFIG.filename,
      enabled: explicitlyDisabled ? false : meta.enabled ?? true,
      explicitlyDisabled,
      hasRemotePdf,
      updatedAt:
        meta.updatedAt ||
        (typeof row.updated_at === 'string'
          ? row.updated_at
          : new Date().toISOString()),
    }
  } catch {
    return null
  }
}

export async function fetchResumeFullPayload(): Promise<string> {
  if (inMemoryFullPdfUrl) return inMemoryFullPdfUrl

  const localCached = getCachedResumeConfig()
  if (localCached.url) {
    inMemoryFullPdfUrl = localCached.url
    return localCached.url
  }

  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('projects')
        .select('architecture_details, description')
        .eq('title', SYSTEM_RESUME_TITLE)
        .limit(1)

      if (!error && Array.isArray(data) && data[0]) {
        const row = data[0] as {
          architecture_details?: unknown
          description?: unknown
        }
        const details =
          typeof row.architecture_details === 'string'
            ? row.architecture_details.trim()
            : ''
        if (details) {
          inMemoryFullPdfUrl = details
          const meta = parseSentinelMetadata(row.description)
          saveCachedResumeConfig({
            url: details,
            filename: meta.filename || DEFAULT_CONFIG.filename,
            enabled: meta.explicitlyDisabled ? false : meta.enabled ?? true,
            explicitlyDisabled: Boolean(meta.explicitlyDisabled),
            hasRemotePdf: true,
            updatedAt: meta.updatedAt || new Date().toISOString(),
          })
          return details
        }
      }
    } catch {
      // Continua para fallback estático
    }
  }

  // Fallback para /curriculo.pdf estático em public/, se existir
  try {
    const res = await fetchWithShortTimeout('/curriculo.pdf', { method: 'HEAD' }, 2500)
    const contentType = res.headers.get('content-type') || ''
    if (res.ok && contentType.toLowerCase().includes('pdf')) {
      inMemoryFullPdfUrl = '/curriculo.pdf'
      return '/curriculo.pdf'
    }
  } catch {
    // Sem arquivo estático
  }

  return ''
}

export async function fetchResumeConfig(): Promise<ResumeConfig> {
  // 1. Prioridade absoluta: metadados compartilhados na nuvem (Supabase table `projects`)
  const sentinelConfig = await fetchSentinelMetadataFromSupabase()
  if (sentinelConfig) {
    saveCachedResumeConfig(sentinelConfig)
    return sentinelConfig
  }

  // 2. Auto-migração: se um admin já tinha subido PDF no localStorage deste navegador, publica no Supabase
  const localBeforeSync = getCachedResumeConfig()
  if (
    supabaseClient &&
    localBeforeSync.url &&
    (localBeforeSync.url.startsWith('data:application/pdf') ||
      localBeforeSync.url.startsWith('https://'))
  ) {
    const migrated = await upsertSupabaseSentinel(
      {
        filename: localBeforeSync.filename,
        enabled: !localBeforeSync.explicitlyDisabled,
        explicitlyDisabled: Boolean(localBeforeSync.explicitlyDisabled),
        hasRemotePdf: true,
        externalUrl: localBeforeSync.url.startsWith('https://')
          ? localBeforeSync.url
          : undefined,
        updatedAt: localBeforeSync.updatedAt,
      },
      localBeforeSync.url,
    )
    if (migrated) {
      const normalized: ResumeConfig = {
        ...localBeforeSync,
        hasRemotePdf: true,
      }
      saveCachedResumeConfig(normalized)
      return normalized
    }
  }

  // 3. Fallback Supabase Storage (caso o bucket 'portfolio' exista)
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient.storage
        .from('portfolio')
        .download(SUPABASE_CONFIG_PATH)

      if (!error && data) {
        const text = await data.text()
        const parsed = JSON.parse(text) as Partial<ResumeConfig>
        if (typeof parsed.url === 'string' && parsed.url) {
          const remoteConfig: ResumeConfig = {
            url: parsed.url,
            filename:
              typeof parsed.filename === 'string'
                ? parsed.filename
                : DEFAULT_CONFIG.filename,
            enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
            explicitlyDisabled: parsed.enabled === false,
            hasRemotePdf: true,
            updatedAt:
              typeof parsed.updatedAt === 'string'
                ? parsed.updatedAt
                : new Date().toISOString(),
          }
          saveCachedResumeConfig(remoteConfig)
          return remoteConfig
        }
      }
    } catch {
      // Continua para verificações seguintes
    }
  }

  // 4. Fallback estático /curriculo.pdf (validando MIME real para não confundir com rewrite SPA)
  try {
    const staticCheck = await fetchWithShortTimeout(
      '/curriculo.pdf',
      { method: 'HEAD' },
      2000,
    )
    const contentType = staticCheck.headers.get('content-type') || ''
    if (staticCheck.ok && contentType.toLowerCase().includes('pdf')) {
      const staticConfig: ResumeConfig = {
        url: '/curriculo.pdf',
        filename: DEFAULT_CONFIG.filename,
        enabled: true,
        explicitlyDisabled: false,
        hasRemotePdf: true,
        updatedAt: new Date().toISOString(),
      }
      saveCachedResumeConfig(staticConfig)
      return staticConfig
    }
  } catch {
    // Sem arquivo estático
  }

  // 5. Backend Express na Render com timeout curto (evita bloquear em cold start)
  try {
    const response = await fetchWithShortTimeout(RESUME_ENDPOINT, {}, 3500)
    if (response.ok) {
      const data = (await response.json()) as Partial<ResumeConfig>
      if (typeof data.url === 'string' && data.url) {
        const normalized: ResumeConfig = {
          url: data.url,
          filename:
            typeof data.filename === 'string' && data.filename
              ? data.filename
              : DEFAULT_CONFIG.filename,
          enabled: typeof data.enabled === 'boolean' ? data.enabled : true,
          explicitlyDisabled: data.enabled === false,
          hasRemotePdf: true,
          updatedAt:
            typeof data.updatedAt === 'string'
              ? data.updatedAt
              : new Date().toISOString(),
        }
        saveCachedResumeConfig(normalized)
        return normalized
      }
    }
  } catch {
    // Mantém fallback local / web resume ativo
  }

  return getCachedResumeConfig()
}

export async function updateResumeConfig(
  partial: Partial<
    Pick<ResumeConfig, 'url' | 'filename' | 'enabled' | 'explicitlyDisabled' | 'hasRemotePdf'>
  >,
): Promise<ResumeConfig> {
  const current = getCachedResumeConfig()
  const isClearing = partial.url === ''
  const nextExplicitlyDisabled =
    partial.explicitlyDisabled !== undefined
      ? partial.explicitlyDisabled
      : partial.enabled === false
        ? true
        : partial.enabled === true
          ? false
          : Boolean(current.explicitlyDisabled)

  const nextUrl = partial.url !== undefined ? partial.url : current.url
  const nextConfig: ResumeConfig = {
    url: nextUrl,
    filename:
      partial.filename !== undefined
        ? partial.filename || DEFAULT_CONFIG.filename
        : current.filename,
    enabled: nextExplicitlyDisabled ? false : partial.enabled ?? true,
    explicitlyDisabled: nextExplicitlyDisabled,
    hasRemotePdf: isClearing ? false : Boolean(nextUrl || current.hasRemotePdf),
    updatedAt: new Date().toISOString(),
  }

  await upsertSupabaseSentinel(
    {
      filename: nextConfig.filename,
      enabled: nextConfig.enabled,
      explicitlyDisabled: nextConfig.explicitlyDisabled,
      hasRemotePdf: nextConfig.hasRemotePdf,
      externalUrl: nextUrl.startsWith('http') ? nextUrl : isClearing ? '' : undefined,
      updatedAt: nextConfig.updatedAt,
    },
    isClearing ? '' : partial.url !== undefined ? partial.url : undefined,
  )

  const token = getStoredAuthToken()
  const headers: HeadersInit = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  void fetchWithShortTimeout(
    RESUME_ENDPOINT,
    {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        url: nextConfig.url,
        filename: nextConfig.filename,
        enabled: nextConfig.enabled,
      }),
    },
    3500,
  ).catch(() => {})

  saveCachedResumeConfig(nextConfig)
  return nextConfig
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo PDF localmente.'))
    reader.readAsDataURL(file)
  })
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',')
  const mimeMatch = parts[0]?.match(/:(.*?);/)
  const mime = mimeMatch ? mimeMatch[1] : 'application/pdf'
  const bstr = atob(parts[1] || '')
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}

export function createPdfObjectUrl(sourceUrl?: string): {
  objectUrl: string
  revoke: () => void
} {
  if (!sourceUrl) return { objectUrl: '', revoke: () => {} }
  if (sourceUrl.startsWith('data:')) {
    try {
      const blob = dataUrlToBlob(sourceUrl)
      const objectUrl = URL.createObjectURL(blob)
      return {
        objectUrl,
        revoke: () => URL.revokeObjectURL(objectUrl),
      }
    } catch {
      return { objectUrl: sourceUrl, revoke: () => {} }
    }
  }
  if (
    sourceUrl.startsWith('http://') ||
    sourceUrl.startsWith('https://') ||
    sourceUrl.startsWith('blob:') ||
    sourceUrl.startsWith('/')
  ) {
    return { objectUrl: sourceUrl, revoke: () => {} }
  }
  return {
    objectUrl: `${BASE_URL}${sourceUrl}`,
    revoke: () => {},
  }
}

export function resolvePdfViewerUrl(url?: string): string {
  if (!url) return ''
  if (url.startsWith('data:')) {
    try {
      const blob = dataUrlToBlob(url)
      return URL.createObjectURL(blob)
    } catch {
      return url
    }
  }
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('blob:') ||
    url.startsWith('/')
  ) {
    return url
  }
  return `${BASE_URL}${url}`
}

export async function openPdfInNewTab(url?: string): Promise<void> {
  const source = url || (await fetchResumeFullPayload())
  if (!source) return

  if (source.startsWith('data:')) {
    const { objectUrl, revoke } = createPdfObjectUrl(source)
    // Não passar noopener para blob: URLs pois Safari/Firefox/WebViews podem abrir aba em branco
    const opened = window.open(objectUrl, '_blank')
    if (!opened) {
      await downloadPdfFile(source)
    }
    window.setTimeout(revoke, 60_000)
    return
  }

  window.open(resolvePdfViewerUrl(source), '_blank', 'noopener,noreferrer')
}

export async function downloadPdfFile(
  url?: string,
  filename = DEFAULT_CONFIG.filename,
): Promise<void> {
  const source = url || (await fetchResumeFullPayload())
  if (!source) return

  const safeName = filename.toLowerCase().endsWith('.pdf')
    ? filename
    : `${filename}.pdf`

  if (source.startsWith('data:')) {
    const { objectUrl, revoke } = createPdfObjectUrl(source)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = safeName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.setTimeout(revoke, 10_000)
    return
  }

  const targetUrl = resolvePdfViewerUrl(source)
  const a = document.createElement('a')
  a.href = targetUrl
  a.download = safeName
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

export async function saveResumeExternalUrl(
  externalUrl: string,
  filename?: string,
): Promise<ResumeConfig> {
  const trimmed = externalUrl.trim()
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error('Informe uma URL HTTP/HTTPS válida para o currículo em PDF.')
  }

  const resolvedFilename = filename?.trim() || DEFAULT_CONFIG.filename
  const nextConfig: ResumeConfig = {
    url: trimmed,
    filename: resolvedFilename,
    enabled: true,
    explicitlyDisabled: false,
    hasRemotePdf: true,
    updatedAt: new Date().toISOString(),
  }

  const savedInSupabase = await upsertSupabaseSentinel(
    {
      filename: nextConfig.filename,
      enabled: true,
      explicitlyDisabled: false,
      hasRemotePdf: true,
      externalUrl: trimmed,
      updatedAt: nextConfig.updatedAt,
    },
    trimmed,
  )

  if (!savedInSupabase && !supabaseClient) {
    throw new Error('Não foi possível sincronizar o link do currículo na nuvem.')
  }

  saveCachedResumeConfig(nextConfig)
  return nextConfig
}

export async function uploadResumePdf(file: File): Promise<ResumeConfig> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    throw new Error('Por favor, selecione um arquivo de currículo em formato .pdf.')
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('O currículo excede o tamanho máximo permitido de 10MB.')
  }

  // 1. Tenta Supabase Storage caso o bucket 'portfolio' exista
  if (supabaseClient) {
    try {
      const storagePath = `resumes/cv-${Date.now()}.pdf`
      const { error: upErr } = await supabaseClient.storage
        .from('portfolio')
        .upload(storagePath, file, {
          contentType: 'application/pdf',
          upsert: true,
        })

      if (!upErr) {
        const { data: pubData } = supabaseClient.storage
          .from('portfolio')
          .getPublicUrl(storagePath)

        if (pubData?.publicUrl) {
          const supaConfig: ResumeConfig = {
            url: pubData.publicUrl,
            filename: file.name,
            enabled: true,
            explicitlyDisabled: false,
            hasRemotePdf: true,
            updatedAt: new Date().toISOString(),
          }
          await upsertSupabaseSentinel(
            {
              filename: supaConfig.filename,
              enabled: true,
              explicitlyDisabled: false,
              hasRemotePdf: true,
              externalUrl: supaConfig.url,
              updatedAt: supaConfig.updatedAt,
            },
            supaConfig.url,
          )
          saveCachedResumeConfig(supaConfig)
          return supaConfig
        }
      }
    } catch {
      // Bucket inexistente — prossegue para persistência direta na tabela `projects`
    }
  }

  // 2. Persistência universal cross-browser na tabela `projects` do Supabase (até 4.5MB)
  if (supabaseClient && file.size <= 4.5 * 1024 * 1024) {
    const dataUrl = await fileToDataUrl(file)
    const now = new Date().toISOString()
    const saved = await upsertSupabaseSentinel(
      {
        filename: file.name,
        enabled: true,
        explicitlyDisabled: false,
        hasRemotePdf: true,
        externalUrl: '',
        updatedAt: now,
      },
      dataUrl,
    )

    if (saved) {
      const cloudConfig: ResumeConfig = {
        url: dataUrl,
        filename: file.name,
        enabled: true,
        explicitlyDisabled: false,
        hasRemotePdf: true,
        updatedAt: now,
      }
      saveCachedResumeConfig(cloudConfig)
      return cloudConfig
    }
  }

  // 3. Fallback Backend Express na Render
  const formData = new FormData()
  formData.append('file', file)

  const token = getStoredAuthToken()
  const headers: HeadersInit = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  try {
    const response = await fetchWithShortTimeout(
      RESUME_ENDPOINT,
      {
        method: 'POST',
        headers,
        body: formData,
      },
      8000,
    )

    if (response.ok) {
      const payload = (await response.json()) as {
        url: string
        filename: string
        config?: ResumeConfig
      }
      const nextConfig: ResumeConfig = {
        url: payload.config?.url ?? payload.url,
        filename: payload.config?.filename || payload.filename || file.name,
        enabled: true,
        explicitlyDisabled: false,
        hasRemotePdf: true,
        updatedAt: new Date().toISOString(),
      }
      saveCachedResumeConfig(nextConfig)
      return nextConfig
    }
  } catch {
    // Segue para erro claro caso arquivo exceda o limite cloud sem storage
  }

  if (file.size > 4.5 * 1024 * 1024) {
    throw new Error(
      'Arquivo maior que 4.5MB sem bucket Storage configurado. Comprima o PDF abaixo de 4.5MB ou use um link HTTPS direto.',
    )
  }

  throw new Error('Não foi possível concluir o envio do currículo PDF para a nuvem.')
}
