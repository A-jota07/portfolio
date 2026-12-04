import type { Request, Response } from 'express'
import { z } from 'zod'
import {
  getLearningTrailService,
  saveLearningTrailService,
} from '../services/learningTrail.service.js'

const safeHttpUrl = z
  .string()
  .trim()
  .regex(/^https?:\/\/.+/i, 'URL deve começar com http:// ou https://')

const optionalSafeHttpUrl = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    'URL opcional deve começar com http:// ou https://',
  )

const learningTrailItemSchema = z.object({
  id: z.string().min(1),
  step: z.string().min(1),
  period: z.string().min(1),
  originType: z.enum(['personal', 'guided']),
  originLabel: z.string().min(1),
  track: z.enum(['Front-End', 'Back-End', 'Full-Stack', 'AI Engineer']),
  title: z.string().min(2),
  subtitle: z.string().min(2),
  story: z.string().min(10),
  learnings: z.array(z.string().min(1)).min(1),
  tags: z.array(z.string().min(1)).min(1),
  repoUrl: safeHttpUrl,
  liveUrl: optionalSafeHttpUrl,
  secondaryRepoUrl: optionalSafeHttpUrl,
  secondaryRepoLabel: z.string().trim().optional(),
  highlight: z.boolean().optional(),
})

const learningTrailPayloadSchema = z.object({
  items: z.array(learningTrailItemSchema),
})

export async function getLearningTrailHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const items = await getLearningTrailService()
    res.status(200).json({ data: items })
  } catch {
    res.status(500).json({ error: 'Erro ao carregar trilha de aprendizado.' })
  }
}

export async function saveLearningTrailHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = learningTrailPayloadSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      error: 'Dados inválidos para a trilha de aprendizado.',
      details: parsed.error.flatten().fieldErrors,
    })
    return
  }

  try {
    const saved = await saveLearningTrailService(parsed.data.items)
    res.status(200).json({ data: saved })
  } catch {
    res.status(500).json({ error: 'Erro ao salvar trilha de aprendizado.' })
  }
}
