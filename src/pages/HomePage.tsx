import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, FolderGit2, Languages, Send } from 'lucide-react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Button } from '@/components/ui/Button'
import { ProjectCard } from '@/components/portfolio/ProjectCard'
import { HeroSection } from '@/components/portfolio/HeroSection'
import { AboutSkillsSection } from '@/components/portfolio/AboutSkillsSection'
import { useProjects } from '@/hooks/useProjects'
import { useTheme } from '@/hooks/useTheme'
import { useLanguage } from '@/hooks/useLanguage'
import { useAutoTranslatedProjects } from '@/services/autoTranslateService'

export function HomePage() {
  const { projects: rawProjects } = useProjects()
  const { setActiveSection } = useTheme()
  const { language, profile, t } = useLanguage()
  const { projects, isTranslating } = useAutoTranslatedProjects(rawProjects, language)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [selectedTag, setSelectedTag] = useState<string>('ALL')

  const projectTags = useMemo(() => {
    const tagSet = new Set<string>()
    projects.forEach((p) => {
      p.tags.forEach((t) => tagSet.add(t))
    })
    return ['ALL', ...Array.from(tagSet)]
  }, [projects])

  const displayedProjects = useMemo(() => {
    const base =
      selectedTag === 'ALL'
        ? projects
        : projects.filter((p) => p.tags.includes(selectedTag))

    const featuredFirst = [...base].sort(
      (a, b) => Number(b.featured) - Number(a.featured),
    )
    return featuredFirst.slice(0, 6)
  }, [projects, selectedTag])

  // IntersectionObserver para transicionar o matiz de cor conforme a seção visível
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('[data-section]')
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section')
            if (id) setActiveSection(id)
          }
        })
      },
      { threshold: 0.35 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [setActiveSection])

  return (
    <>
      <HeroSection publishedProjectsCount={projects.length} />

      <AboutSkillsSection />

      {/* SEÇÃO DE PROJETOS COM FILTRO DINÂMICO */}
      <section
        id="projetos"
        data-section="projetos"
        className="border-b border-surface-200/60 px-4 py-16 sm:px-6 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              codeComment={t.home.projectsComment}
              title={t.home.projectsTitle}
              subtitle={t.home.projectsSubtitle}
            />

            {projectTags.length > 1 && (
              <div
                role="tablist"
                aria-label={t.home.filterAriaLabel}
                className="mb-10 flex flex-wrap gap-2"
              >
                {projectTags.map((tag) => {
                  const active = selectedTag === tag
                  const label = tag === 'ALL' ? t.home.allFilter : tag
                  return (
                    <button
                      key={tag}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTag(tag)}
                      className={`relative min-h-[38px] rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'border border-surface-200 bg-surface-100/80 text-surface-600 hover:border-accent-400/40 hover:text-surface-900'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-project-filter"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="bg-accent-gradient absolute inset-0 -z-10 rounded-xl shadow-sm"
                        />
                      )}
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {isTranslating && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-xl border border-accent-400/30 bg-accent-500/10 px-3 py-1.5 font-mono text-xs text-accent-400">
              <Languages className="h-3.5 w-3.5 animate-pulse" />
              <span>{t.home.translatingBadge}</span>
            </div>
          )}

          {displayedProjects.length === 0 ? (
            <div className="bento-card rounded-2xl p-12 text-center font-mono text-sm text-surface-500">
              {t.home.emptyFilter} &ldquo;{selectedTag === 'ALL' ? t.home.allFilter : selectedTag}&rdquo;.
            </div>
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {displayedProjects.map((project, index) => (
                  <ProjectCard key={project.id} project={project} index={index} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="mt-12 flex justify-center"
          >
            <Link to="/portfolio">
              <Button variant="secondary">
                <FolderGit2 className="h-4 w-4 text-accent-400" />
                <span>
                  {t.home.viewFullCatalog} ({projects.length})
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* BANNER CTA FINAL PARA CONTRATAÇÃO */}
      <section data-section="contato" className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="bento-card relative overflow-hidden rounded-3xl p-6 sm:p-12">
            <div
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-40 blur-3xl"
              style={{ background: 'var(--accent-glow)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs font-semibold text-accent-400">
                  {t.home.ctaComment}
                </p>
                <h2 className="font-display text-fluid-h2 font-bold tracking-tight text-surface-900">
                  {t.home.ctaTitle}
                </h2>
                <p className="text-sm leading-relaxed text-surface-600 sm:text-base">
                  {t.home.ctaPrefix}{' '}
                  <strong className="font-semibold text-surface-900">
                    {profile.role}
                  </strong>{' '}
                  {t.home.ctaSuffix}
                </p>
              </div>

              <div className="flex flex-wrap gap-3.5">
                <Link to="/contato">
                  <Button variant="primary">
                    <Send className="h-4 w-4" />
                    <span>{t.home.ctaStartChat}</span>
                  </Button>
                </Link>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary">{t.home.ctaLinkedIn}</Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
