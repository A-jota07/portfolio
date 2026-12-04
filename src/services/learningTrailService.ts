import {
  PROFILE_BY_LANG,
  type Language,
  type LearningTrailItem,
} from '@/data/profile'
import { getStoredAuthToken } from './authService'
import { supabaseClient } from './supabaseClient'
import { SYSTEM_TRAIL_CATEGORY, SYSTEM_TRAIL_TITLE } from './projectService'

const BASE_URL = (import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')
const TRAIL_ENDPOINT = `${BASE_URL}/api/learning-trail`
const STORAGE_KEY = 'portfolio_learning_trail_v1'
export const LEARNING_TRAIL_UPDATED_EVENT = 'portfolio-learning-trail-updated'

export function getDefaultLearningTrail(lang: Language = 'pt'): LearningTrailItem[] {
  return PROFILE_BY_LANG[lang].learningTrail.map((item) => ({ ...item }))
}

export function getCachedLearningTrail(): LearningTrailItem[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length === 0) return null
    return parsed as LearningTrailItem[]
  } catch {
    return null
  }
}

function saveCachedLearningTrail(items: LearningTrailItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(LEARNING_TRAIL_UPDATED_EVENT, { detail: items }),
    )
  }
}

async function fetchWithShortTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 4000,
): Promise<Response> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

export async function fetchLearningTrail(): Promise<LearningTrailItem[] | null> {
  // 1. Prioridade máxima: tabela `projects` do Supabase (registro sentinela)
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('projects')
        .select('architecture_details')
        .eq('title', SYSTEM_TRAIL_TITLE)
        .limit(1)

      if (!error && Array.isArray(data) && data[0]) {
        const raw = (data[0] as { architecture_details?: unknown })
          .architecture_details
        if (typeof raw === 'string' && raw.trim()) {
          const parsed = JSON.parse(raw) as unknown
          if (Array.isArray(parsed) && parsed.length > 0) {
            saveCachedLearningTrail(parsed as LearningTrailItem[])
            return parsed as LearningTrailItem[]
          }
        }
      }
    } catch {
      // Prossegue para API Backend
    }
  }

  // 2. Fallback Backend Express (/api/learning-trail)
  try {
    const response = await fetchWithShortTimeout(TRAIL_ENDPOINT, {}, 4000)
    if (response.ok) {
      const payload = (await response.json()) as { data?: LearningTrailItem[] | null }
      if (Array.isArray(payload.data) && payload.data.length > 0) {
        saveCachedLearningTrail(payload.data)
        return payload.data
      }
    }
  } catch {
    // Continua para cache local
  }

  return getCachedLearningTrail()
}

export async function saveLearningTrail(
  items: LearningTrailItem[],
): Promise<LearningTrailItem[]> {
  const normalized: LearningTrailItem[] = items.map((item, idx) => ({
    ...item,
    step: String(idx + 1).padStart(2, '0'),
  }))

  let savedRemote = false

  // 1. Grava diretamente no Supabase para sincronização instantânea entre navegadores
  if (supabaseClient) {
    try {
      const { data: existing } = await supabaseClient
        .from('projects')
        .select('id')
        .eq('title', SYSTEM_TRAIL_TITLE)
        .limit(1)

      const row = Array.isArray(existing) ? existing[0] : undefined
      const dbPayload = {
        title: SYSTEM_TRAIL_TITLE,
        description: JSON.stringify({
          count: normalized.length,
          updatedAt: new Date().toISOString(),
        }),
        category: SYSTEM_TRAIL_CATEGORY,
        technologies: ['__system__'],
        architecture_details: JSON.stringify(normalized),
        github_url: null,
        cover_url: '/favicon.svg',
      }

      if (row?.id) {
        const { error } = await supabaseClient
          .from('projects')
          .update(dbPayload)
          .eq('id', row.id)
        if (!error) savedRemote = true
      } else {
        const { error } = await supabaseClient.from('projects').insert([dbPayload])
        if (!error) savedRemote = true
      }
    } catch {
      // Continua para backend
    }
  }

  // 2. Sincroniza com a API Express do Backend (/api/learning-trail)
  const token = getStoredAuthToken()
  const headers: HeadersInit = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  try {
    const response = await fetchWithShortTimeout(
      TRAIL_ENDPOINT,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({ items: normalized }),
      },
      5500,
    )
    if (response.ok) {
      savedRemote = true
    }
  } catch {
    // Se Supabase já salvou, segue normalmente; caso contrário, mantém cache local
  }

  saveCachedLearningTrail(normalized)

  if (!savedRemote && !supabaseClient) {
    // Ambiente totalmente offline sem Supabase: ainda persiste no localStorage
    return normalized
  }

  return normalized
}
