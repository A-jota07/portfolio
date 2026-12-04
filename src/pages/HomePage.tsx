import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { HeroSection } from '@/components/portfolio/HeroSection'
import { AboutSkillsSection } from '@/components/portfolio/AboutSkillsSection'
import { useProjects } from '@/hooks/useProjects'
import { useTheme } from '@/hooks/useTheme'
import { useLanguage } from '@/hooks/useLanguage'

export function HomePage() {
  const { projects } = useProjects()
  const { setActiveSection } = useTheme()
  const { profile, t } = useLanguage()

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

      <AboutSkillsSection publishedProjects={projects} />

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
