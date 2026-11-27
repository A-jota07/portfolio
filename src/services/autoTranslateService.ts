import { useEffect, useMemo, useState } from 'react'
import type { Language } from '@/data/profile'
import type { Project } from '@/types/project'

const TRANSLATION_CACHE_KEY = 'portfolio_auto_translate_v1'
const memoryCache = new Map<string, string>()

function loadPersistentCache(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(TRANSLATION_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function persistCacheEntry(cacheKey: string, translated: string): void {
  if (typeof window === 'undefined') return
  try {
    const current = loadPersistentCache()
    const keys = Object.keys(current)
    // Limita o cache persistente para evitar estouro de quota do localStorage
    if (keys.length > 150) {
      delete current[keys[0]]
    }
    current[cacheKey] = translated
    localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(current))
  } catch {
    // Ignore quota errors
  }
}

function getCachedTranslation(cacheKey: string): string | undefined {
  const inMemory = memoryCache.get(cacheKey)
  if (inMemory) return inMemory
  const persistent = loadPersistentCache()[cacheKey]
  if (persistent) {
    memoryCache.set(cacheKey, persistent)
    return persistent
  }
  return undefined
}

function hashText(input: string): string {
  let hash = 5381
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i)
  }
  return `${input.length}_${(hash >>> 0).toString(36)}`
}

function splitMarkdownPreservingCode(text: string): {
  masked: string
  placeholders: string[]
} {
  const placeholders: string[] = []
  // Preserva blocos de código cercados (```...```) e inline code (`...`) sem traduzi-los
  const masked = text.replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const token = `__MD_CODE_${placeholders.length}__`
    placeholders.push(match)
    return token
  })
  return { masked, placeholders }
}

function restoreMarkdownCode(text: string, placeholders: string[]): string {
  return text.replace(/__MD_CODE_(\d+)__/g, (_full, idxStr: string) => {
    const idx = Number(idxStr)
    return placeholders[idx] ?? ''
  })
}

function chunkText(text: string, maxLen = 1500): string[] {
  if (text.length <= maxLen) return [text]
  const paragraphs = text.split('\n\n')
  const chunks: string[] = []
  let buffer = ''

  for (const para of paragraphs) {
    if (buffer.length + para.length + 2 <= maxLen) {
      buffer = buffer ? `${buffer}\n\n${para}` : para
    } else {
      if (buffer) chunks.push(buffer)
      if (para.length <= maxLen) {
        buffer = para
      } else {
        // Quebra parágrafo muito extenso em fatias seguras
        for (let i = 0; i < para.length; i += maxLen) {
          chunks.push(para.slice(i, i + maxLen))
        }
        buffer = ''
      }
    }
  }
  if (buffer) chunks.push(buffer)
  return chunks
}

async function translateChunkViaGoogle(chunk: string, targetLang: Language): Promise<string> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 6000)

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(chunk)}`
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error('Google translate HTTP error')
    const data = (await response.json()) as unknown
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const segments = (data[0] as Array<[string, ...unknown[]]>).map((item) =>
        typeof item?.[0] === 'string' ? item[0] : '',
      )
      const joined = segments.join('')
      if (joined.trim()) return joined
    }
    throw new Error('Unexpected translation response format')
  } finally {
    window.clearTimeout(timeoutId)
  }
}

async function translateChunkViaMyMemory(chunk: string, targetLang: Language): Promise<string> {
  if (chunk.length > 480) throw new Error('Chunk exceeds MyMemory free limit')
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 6000)

  try {
    const langPair = targetLang === 'en' ? 'pt|en' : 'en|pt'
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${langPair}`
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error('MyMemory HTTP error')
    const data = (await response.json()) as {
      responseData?: { translatedText?: string }
    }
    const translated = data?.responseData?.translatedText
    if (translated && translated.trim()) return translated
    throw new Error('Empty MyMemory translation')
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export async function translateDynamicText(
  text: string,
  targetLang: Language,
): Promise<string> {
  if (!text || !text.trim() || targetLang === 'pt') {
    return text
  }

  const cacheKey = `${targetLang}:${hashText(text)}`
  const cached = getCachedTranslation(cacheKey)
  if (cached) return cached

  try {
    const { masked, placeholders } = splitMarkdownPreservingCode(text)
    const chunks = chunkText(masked, 1500)
    const translatedChunks = await Promise.all(
      chunks.map(async (chunk) => {
        try {
          return await translateChunkViaGoogle(chunk, targetLang)
        } catch {
          try {
            return await translateChunkViaMyMemory(chunk, targetLang)
          } catch {
            return chunk
          }
        }
      }),
    )

    const result = restoreMarkdownCode(translatedChunks.join('\n\n'), placeholders)
    memoryCache.set(cacheKey, result)
    persistCacheEntry(cacheKey, result)
    return result
  } catch {
    return text
  }
}

export async function translateProjectFields(
  project: Project,
  targetLang: Language,
  includeContent: boolean,
): Promise<Project> {
  if (targetLang === 'pt') return project

  const [title, summary, content] = await Promise.all([
    translateDynamicText(project.title, targetLang),
    translateDynamicText(project.summary, targetLang),
    includeContent
      ? translateDynamicText(project.content, targetLang)
      : Promise.resolve(project.content),
  ])

  return {
    ...project,
    title,
    summary,
    content,
  }
}

export function useAutoTranslatedProjects(
  projects: Project[],
  language: Language,
): { projects: Project[]; isTranslating: boolean } {
  const [translatedByKey, setTranslatedByKey] = useState<Record<string, Project[]>>({})
  const projectsKey = useMemo(
    () =>
      `${language}:${projects.map((p) => `${p.id}-${p.updatedAt}`).join('|')}`,
    [language, projects],
  )

  useEffect(() => {
    if (language === 'pt' || projects.length === 0) return
    if (translatedByKey[projectsKey]) return

    let active = true
    void Promise.all(
      projects.map((project) => translateProjectFields(project, language, false)),
    ).then((translated) => {
      if (!active) return
      setTranslatedByKey((prev) => ({
        ...prev,
        [projectsKey]: translated,
      }))
    })

    return () => {
      active = false
    }
  }, [language, projects, projectsKey, translatedByKey])

  if (language === 'pt') {
    return { projects, isTranslating: false }
  }

  const cached = translatedByKey[projectsKey]
  return {
    projects: cached ?? projects,
    isTranslating: projects.length > 0 && !cached,
  }
}

export function useAutoTranslatedProject(
  project: Project | undefined,
  language: Language,
): { project: Project | undefined; isTranslating: boolean } {
  const [translatedByKey, setTranslatedByKey] = useState<Record<string, Project>>({})
  const projectKey = project ? `${language}:${project.id}-${project.updatedAt}` : ''

  useEffect(() => {
    if (!project || language === 'pt' || !projectKey) return
    if (translatedByKey[projectKey]) return

    let active = true
    void translateProjectFields(project, language, true).then((translated) => {
      if (!active) return
      setTranslatedByKey((prev) => ({
        ...prev,
        [projectKey]: translated,
      }))
    })

    return () => {
      active = false
    }
  }, [language, project, projectKey, translatedByKey])

  if (!project || language === 'pt') {
    return { project, isTranslating: false }
  }

  const cached = translatedByKey[projectKey]
  return {
    project: cached ?? project,
    isTranslating: !cached,
  }
}
