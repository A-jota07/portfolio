import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Cpu,
  ExternalLink,
  FileCode2,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
  Terminal,
} from 'lucide-react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { getTechIcon } from '@/utils/techIcons'
import { useLanguage } from '@/hooks/useLanguage'
import type { LearningTrailItem } from '@/data/profile'
import type { Project } from '@/types/project'
import {
  fetchLearningTrail,
  LEARNING_TRAIL_UPDATED_EVENT,
} from '@/services/learningTrailService'
import { translateDynamicText } from '@/services/autoTranslateService'

function normalizeRepoUrl(url?: string): string {
  return (url || '')
    .trim()
    .toLowerCase()
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '')
}

function findMatchingCaseSlug(
  item: LearningTrailItem,
  projects: Project[],
): string | undefined {
  if (projects.length === 0) return undefined
  const itemRepo = normalizeRepoUrl(item.repoUrl)
  const itemSecondary = normalizeRepoUrl(item.secondaryRepoUrl)
  const repoName = itemRepo.split('/').pop() || ''

  const found = projects.find((p) => {
    const pRepo = normalizeRepoUrl(p.repositoryUrl)
    if (pRepo && (pRepo === itemRepo || (itemSecondary && pRepo === itemSecondary))) {
      return true
    }
    return p.slug === item.id || (repoName !== '' && p.slug === repoName)
  })

  return found?.slug
}

function GithubMiniIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function LearningTrailCard({
  item,
  index,
  prefersReducedMotion,
  learningsLabel,
  viewRepoLabel,
  viewLiveLabel,
  caseSlug,
  readCaseLabel,
}: {
  item: LearningTrailItem
  index: number
  prefersReducedMotion: boolean
  learningsLabel: string
  viewRepoLabel: string
  viewLiveLabel: string
  caseSlug?: string
  readCaseLabel: string
}) {
  return (
    <motion.div
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className="relative pl-8 sm:pl-12"
    >
      {/* Marcador numérico na linha do tempo */}
      <div
        className={`absolute top-6 left-0 flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px] font-bold shadow-sm sm:h-8 sm:w-8 sm:text-xs ${
          item.highlight
            ? 'border-accent-400 bg-accent-500 text-white border-glow'
            : 'border-accent-400/50 bg-surface-100 text-accent-400'
        }`}
        aria-hidden="true"
      >
        {item.step}
      </div>

      <Card
        className={`p-5 sm:p-7 ${
          item.highlight ? 'border-accent-400/40 ring-1 ring-accent-400/15' : ''
        }`}
      >
        {/* Cabeçalho do marco */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-400/30 bg-accent-500/10 px-3 py-0.5 font-mono text-[11px] font-semibold text-accent-400">
              <GitBranch className="h-3 w-3" />
              <span>{item.period}</span>
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                item.originType === 'personal'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-surface-300 bg-surface-100 text-surface-600'
              }`}
            >
              {item.originLabel}
            </span>
          </div>

          <span className="rounded-lg border border-surface-200 bg-surface-100/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-surface-700">
            {item.track}
          </span>
        </div>

        {/* Título e Subtítulo */}
        <h3 className="font-display text-lg font-bold tracking-tight text-surface-900 sm:text-xl">
          {item.title}
        </h3>
        <p className="mt-1 font-mono text-xs font-medium text-accent-400">
          {item.subtitle}
        </p>

        {/* História do projeto */}
        <p className="mt-3 text-sm leading-relaxed text-surface-600">
          {item.story}
        </p>

        {/* Principais aprendizados */}
        <div className="mt-4 rounded-xl border border-surface-200/70 bg-surface-100/40 p-3.5 sm:p-4">
          <p className="mb-2 font-mono text-[11px] font-semibold text-accent-400">
            // {learningsLabel}
          </p>
          <ul className="space-y-1.5">
            {item.learnings.map((learning) => (
              <li
                key={learning}
                className="flex items-start gap-2 text-xs leading-relaxed text-surface-600 sm:text-sm"
              >
                <Sparkles className="mt-1 h-3 w-3 shrink-0 text-accent-400" />
                <span>{learning}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Rodapé: Stack & Links GitHub / Demo / Case */}
        <div className="mt-5 flex flex-col justify-between gap-4 border-t border-surface-200/70 pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-lg border border-surface-200 bg-surface-100/80 px-2.5 py-1 font-mono text-[11px] font-medium text-surface-700"
              >
                {getTechIcon(tag)}
                <span>{tag}</span>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {caseSlug && (
              <Link
                to={`/portfolio/${caseSlug}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-accent-400/40 bg-accent-500/10 px-3 py-1.5 font-mono text-xs font-medium text-accent-400 transition-colors hover:border-accent-400 hover:bg-accent-500/20"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>{readCaseLabel}</span>
              </Link>
            )}

            <a
              href={item.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-100/90 px-3 py-1.5 font-mono text-xs font-medium text-surface-800 transition-colors hover:border-accent-400/50 hover:text-accent-400"
            >
              <GithubMiniIcon />
              <span>{viewRepoLabel}</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            {item.secondaryRepoUrl && (
              <a
                href={item.secondaryRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-100/90 px-3 py-1.5 font-mono text-xs font-medium text-surface-700 transition-colors hover:border-accent-400/50 hover:text-accent-400"
              >
                <GithubMiniIcon />
                <span>{item.secondaryRepoLabel || 'GitHub'}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-accent-gradient inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold text-white shadow-sm transition-all hover:brightness-110"
              >
                <span>{viewLiveLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

interface AboutSkillsSectionProps {
  publishedProjects?: Project[]
}

export function AboutSkillsSection({
  publishedProjects = [],
}: AboutSkillsSectionProps) {
  const { language, profile, t } = useLanguage()
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [selectedTrack, setSelectedTrack] = useState<string>('ALL')
  const [customTrail, setCustomTrail] = useState<LearningTrailItem[] | null>(null)
  const [translatedCustomTrail, setTranslatedCustomTrail] = useState<
    LearningTrailItem[] | null
  >(null)

  useEffect(() => {
    let active = true
    void fetchLearningTrail().then((remote) => {
      if (active && remote && remote.length > 0) {
        setCustomTrail(remote)
      }
    })

    const handleTrailUpdate = (event: Event) => {
      const custom = event as CustomEvent<LearningTrailItem[]>
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setCustomTrail(custom.detail)
      }
    }
    window.addEventListener(LEARNING_TRAIL_UPDATED_EVENT, handleTrailUpdate)
    return () => {
      active = false
      window.removeEventListener(LEARNING_TRAIL_UPDATED_EVENT, handleTrailUpdate)
    }
  }, [])

  useEffect(() => {
    if (!customTrail || language === 'pt') {
      setTranslatedCustomTrail(null)
      return
    }

    let active = true
    void Promise.all(
      customTrail.map(async (item) => {
        const [title, subtitle, story, originLabel, learnings] = await Promise.all([
          translateDynamicText(item.title, language),
          translateDynamicText(item.subtitle, language),
          translateDynamicText(item.story, language),
          translateDynamicText(item.originLabel, language),
          Promise.all(item.learnings.map((l) => translateDynamicText(l, language))),
        ])
        return { ...item, title, subtitle, story, originLabel, learnings }
      }),
    ).then((translated) => {
      if (active) setTranslatedCustomTrail(translated)
    })

    return () => {
      active = false
    }
  }, [customTrail, language])

  const effectiveTrail = useMemo(() => {
    if (customTrail && customTrail.length > 0) {
      return language === 'en' && translatedCustomTrail
        ? translatedCustomTrail
        : customTrail
    }
    return profile.learningTrail
  }, [customTrail, translatedCustomTrail, language, profile.learningTrail])

  const trackFilters = useMemo(() => {
    const uniqueTracks = Array.from(
      new Set(effectiveTrail.map((item) => item.track)),
    )
    return ['ALL', ...uniqueTracks]
  }, [effectiveTrail])

  const filteredTrail = useMemo(() => {
    if (selectedTrack === 'ALL') return effectiveTrail
    return effectiveTrail.filter((item) => item.track === selectedTrack)
  }, [effectiveTrail, selectedTrack])

  return (
    <>
      {/* SEÇÃO 1: SOBRE, CARREIRA (EM INGLÊS) & FILOSOFIA */}
      <section
        id="sobre"
        data-section="sobre"
        className="border-b border-surface-200/60 px-4 py-16 sm:px-6 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            codeComment={t.about.sectionComment}
            title={t.about.sectionTitle}
            subtitle={t.about.sectionSubtitle}
          />

          {/* Bento Grid: Bio + Estudando Agora */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Card className="p-6 sm:p-8 lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-accent-400">
                  <Terminal className="h-4 w-4" />
                  <span>{t.about.aboutFile}</span>
                </span>
                <span className="rounded-full border border-surface-200 bg-surface-100 px-3 py-0.5 font-mono text-[11px] text-surface-500">
                  {profile.yearsOfExperience}+ {t.about.yearsBadge}
                </span>
              </div>

              <h3 className="font-display text-fluid-h3 mb-3 font-bold text-surface-900">
                {t.about.fromLocationPrefix} {profile.location}{' '}
                {t.about.fromLocationSuffix}
              </h3>

              <p className="mb-4 text-sm leading-relaxed text-surface-600 sm:text-base">
                {profile.bioShort}
              </p>
              <p className="text-sm leading-relaxed text-surface-500 sm:text-base">
                {profile.bioExtended}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-surface-200/70 pt-5 font-mono text-xs text-surface-500">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent-400" />
                  <span>{profile.location}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-3 py-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-accent-400" />
                  <span>{t.about.csTag}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-3 py-1.5">
                  <Layers className="h-3.5 w-3.5 text-accent-400" />
                  <span>{t.about.careersTag}</span>
                </span>
              </div>
            </Card>

            {/* Card O que estou estudando agora */}
            <Card className="p-6 sm:p-8">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-accent-400">
                <BookOpen className="h-4 w-4" />
                <span>{t.about.studyingComment}</span>
              </div>

              <h3 className="font-display mb-4 text-lg font-bold text-surface-900">
                {t.about.studyingTitle}
              </h3>

              <div className="space-y-3.5">
                {profile.studyingNow.map((item) => (
                  <div
                    key={item.topic}
                    className="rounded-xl border border-surface-200/80 bg-surface-100/50 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xs font-bold text-surface-900 sm:text-sm">
                        {item.topic}
                      </p>
                      <span className="rounded bg-accent-500/15 px-2 py-0.5 font-mono text-[10px] text-accent-400">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-surface-500">
                      {item.focus}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Carreira & Especialidades (Títulos sempre em inglês: Front-End, Back-End, Full-Stack, AI Engineer) */}
          <div className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-semibold text-accent-400">
                {t.about.careersHeadingComment}
              </p>
              <h3 className="font-display text-lg font-bold text-surface-900">
                {t.about.careersHeadingTitle}
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {profile.careerTracks.map((career) => (
                <Card key={career.id} className="flex flex-col justify-between p-5">
                  <div>
                    <p className="mb-1.5 font-mono text-[11px] font-semibold text-accent-400">
                      {career.code}
                    </p>
                    <h4 className="font-display text-base font-bold text-surface-900 sm:text-lg">
                      {career.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-surface-500">
                      {career.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-surface-200/60 pt-3">
                    {career.stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-md border border-surface-200 bg-surface-100/80 px-2 py-0.5 font-mono text-[10px] text-surface-700"
                      >
                        {getTechIcon(tech)}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* 3 Cards de Pilares / Filosofia */}
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {profile.philosophy.map((pillar) => (
              <Card key={pillar.code} className="p-6">
                <p className="mb-2 font-mono text-xs font-semibold text-accent-400">
                  {pillar.code}
                </p>
                <h3 className="font-display mb-2 text-lg font-bold text-surface-900">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-surface-500">
                  {pillar.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: TRAJETÓRIA & FORMAÇÃO (ACIMA DA TRILHA DE APRENDIZADO) */}
      <section
        id="trajetoria"
        data-section="trajetoria"
        className="border-b border-surface-200/60 px-4 py-16 sm:px-6 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            codeComment={t.about.trajectoryComment}
            title={t.about.trajectoryTitle}
            subtitle={t.about.trajectorySubtitle}
          />

          <div className="grid gap-6 md:grid-cols-2">
            {profile.timeline.map((item, index) => (
              <Card key={item.role} className="p-6 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-400/30 bg-accent-500/10 px-3 py-1 font-mono text-xs font-semibold text-accent-400">
                    {index === 0 ? (
                      <Briefcase className="h-3.5 w-3.5" />
                    ) : (
                      <Cpu className="h-3.5 w-3.5" />
                    )}
                    <span>{item.period}</span>
                  </span>
                  <span className="font-mono text-xs text-surface-400">
                    {item.location}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-surface-900 sm:text-xl">
                  {item.role}
                </h3>
                <p className="mt-1 font-mono text-xs font-medium text-accent-400">
                  {item.organization}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-surface-600">
                  {item.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-surface-200/70 pt-4">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2 text-xs leading-relaxed text-surface-500 sm:text-sm"
                    >
                      <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-400" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: TRILHA DE APRENDIZADO & HISTÓRIA EM PROJETOS (UNIFICADA) */}
      <section
        id="trilha"
        data-section="trilha"
        className="border-b border-surface-200/60 px-4 py-16 sm:px-6 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              codeComment={t.about.trailComment}
              title={t.about.trailTitle}
              subtitle={t.about.trailSubtitle}
            />

            {/* Filtros da Trilha por Frente de Atuação */}
            <div
              role="tablist"
              aria-label={t.about.filterAriaLabel}
              className="mb-10 flex flex-wrap gap-2"
            >
              {trackFilters.map((track) => {
                const active = selectedTrack === track
                const label = track === 'ALL' ? t.about.filterAll : track
                return (
                  <button
                    key={track}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTrack(track)}
                    className={`relative min-h-[40px] rounded-xl px-3.5 py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'border border-surface-200 bg-surface-100/80 text-surface-600 hover:border-accent-400/40 hover:text-surface-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-trail-filter"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="bg-accent-gradient absolute inset-0 -z-10 rounded-xl shadow-sm"
                      />
                    )}
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Linha do Tempo Vertical da Trilha de Projetos */}
          <div className="relative space-y-6">
            <div
              className="absolute top-6 bottom-6 left-3 w-px bg-gradient-to-b from-accent-400/60 via-surface-300 to-transparent sm:left-4"
              aria-hidden="true"
            />
            <AnimatePresence mode="popLayout">
              {filteredTrail.map((item, index) => (
                <LearningTrailCard
                  key={item.id}
                  item={item}
                  index={index}
                  prefersReducedMotion={prefersReducedMotion}
                  learningsLabel={t.about.learningsLabel}
                  viewRepoLabel={t.about.viewRepo}
                  viewLiveLabel={t.about.viewLive}
                  caseSlug={findMatchingCaseSlug(item, publishedProjects)}
                  readCaseLabel={t.projectCard.readCase}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Acesso ao catálogo completo de cases técnicos em Markdown */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45 }}
            className="mt-12 flex justify-center"
          >
            <Link to="/portfolio">
              <Button variant="secondary">
                <FolderGit2 className="h-4 w-4 text-accent-400" />
                <span>
                  {t.home.viewFullCatalog}
                  {publishedProjects.length > 0 ? ` (${publishedProjects.length})` : ''}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
