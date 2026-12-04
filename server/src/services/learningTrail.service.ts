import fs from 'fs'
import path from 'path'
import {
  supabaseServerClient,
  SYSTEM_TRAIL_CATEGORY,
  SYSTEM_TRAIL_TITLE,
} from './projects.service.js'

export interface LearningTrailItemRecord {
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

const DATA_DIR = path.resolve(process.cwd(), 'data')
const TRAIL_DATA_FILE = path.join(DATA_DIR, 'learning-trail.json')

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function readLocalTrail(): LearningTrailItemRecord[] | null {
  ensureDataDir()
  if (!fs.existsSync(TRAIL_DATA_FILE)) return null
  try {
    const raw = fs.readFileSync(TRAIL_DATA_FILE, 'utf-8')
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as LearningTrailItemRecord[]) : null
  } catch {
    return null
  }
}

function writeLocalTrail(items: LearningTrailItemRecord[]): void {
  ensureDataDir()
  fs.writeFileSync(TRAIL_DATA_FILE, JSON.stringify(items, null, 2), 'utf-8')
}

export async function getLearningTrailService(): Promise<LearningTrailItemRecord[] | null> {
  if (supabaseServerClient) {
    try {
      const { data, error } = await supabaseServerClient
        .from('projects')
        .select('architecture_details')
        .eq('title', SYSTEM_TRAIL_TITLE)
        .limit(1)

      if (!error && Array.isArray(data) && data[0]) {
        const raw = (data[0] as { architecture_details?: unknown }).architecture_details
        if (typeof raw === 'string' && raw.trim()) {
          const parsed = JSON.parse(raw) as unknown
          if (Array.isArray(parsed)) {
            writeLocalTrail(parsed as LearningTrailItemRecord[])
            return parsed as LearningTrailItemRecord[]
          }
        }
      }
    } catch {
      // Fallback para arquivo local
    }
  }

  return readLocalTrail()
}

export async function saveLearningTrailService(
  items: LearningTrailItemRecord[],
): Promise<LearningTrailItemRecord[]> {
  const normalized = items.map((item, idx) => ({
    ...item,
    step: String(idx + 1).padStart(2, '0'),
  }))

  writeLocalTrail(normalized)

  if (supabaseServerClient) {
    try {
      const { data: existing } = await supabaseServerClient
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
        await supabaseServerClient.from('projects').update(dbPayload).eq('id', row.id)
      } else {
        await supabaseServerClient.from('projects').insert([dbPayload])
      }
    } catch {
      // Mantém persistência local se Supabase não estiver configurado
    }
  }

  return normalized
}
