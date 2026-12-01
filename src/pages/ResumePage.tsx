import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Printer,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { useLanguage } from '@/hooks/useLanguage'
import { getTechIcon } from '@/utils/techIcons'
import {
  createPdfObjectUrl,
  downloadPdfFile,
  fetchResumeConfig,
  fetchResumeFullPayload,
  getCachedResumeConfig,
  openPdfInNewTab,
  type ResumeConfig,
} from '@/services/resumeService'

export function ResumePage() {
  const { language, profile, t } = useLanguage()
  const [config, setConfig] = useState<ResumeConfig>(() => getCachedResumeConfig())
  const [rawPdfUrl, setRawPdfUrl] = useState<string>('')
  const [viewerObjectUrl, setViewerObjectUrl] = useState<string>('')
  const [loadingPdf, setLoadingPdf] = useState<boolean>(true)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const remote = await fetchResumeConfig()
        if (!active) return
        setConfig(remote)
        if (remote.url) {
          setRawPdfUrl(remote.url)
        } else {
          const payload = await fetchResumeFullPayload()
          if (active && payload) {
            setRawPdfUrl(payload)
          }
        }
      } finally {
        if (active) setLoadingPdf(false)
      }
    })()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const source = rawPdfUrl || config.url
    if (!source) {
      setViewerObjectUrl('')
      return
    }
    const { objectUrl, revoke } = createPdfObjectUrl(source)
    setViewerObjectUrl(objectUrl)
    return () => {
      revoke()
    }
  }, [rawPdfUrl, config.url])

  const effectivePdfSource = rawPdfUrl || config.url
  const hasUploadedPdf = Boolean(effectivePdfSource && !config.explicitlyDisabled)
  const highlightedProjects = profile.learningTrail.filter((item) => item.highlight)

  return (
    <section className="px-4 py-12 sm:px-6 md:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Barra de ações (oculta na impressão) */}
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-surface-200 bg-surface-100/80 px-3.5 py-2 font-mono text-xs font-medium text-surface-600 transition-colors hover:border-accent-400/50 hover:text-surface-900"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-accent-400" />
            <span>{t.resume.backHome}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasUploadedPdf && (
              <>
                <Button
                  type="button"
                  variant="primary"
                  magnetic={false}
                  onClick={() =>
                    void downloadPdfFile(effectivePdfSource, config.filename)
                  }
                >
                  <Download className="h-4 w-4" />
                  <span>{t.resume.downloadPdfBtn}</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  magnetic={false}
                  onClick={() => void openPdfInNewTab(effectivePdfSource)}
                >
                  <ExternalLink className="h-4 w-4 text-accent-400" />
                  <span>{t.resume.openPdfNewTab}</span>
                </Button>
              </>
            )}

            <Button
              type="button"
              variant={hasUploadedPdf ? 'secondary' : 'primary'}
              magnetic={false}
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              <span>{t.resume.printBtn}</span>
            </Button>
          </div>
        </div>

        <div className="no-print">
          <SectionHeading
            codeComment={t.resume.comment}
            title={t.resume.title}
            subtitle={t.resume.subtitle}
          />
        </div>

        {/* Estado de carregamento ou Visualizador do PDF anexado */}
        {loadingPdf ? (
          <div className="no-print bento-card mb-8 flex items-center gap-3 rounded-2xl p-5 font-mono text-xs text-surface-500">
            <Loader2 className="h-4 w-4 animate-spin text-accent-400" />
            <span>{t.resume.loadingPdf}</span>
          </div>
        ) : (
          hasUploadedPdf &&
          viewerObjectUrl && (
            <div className="no-print bento-card mb-10 overflow-hidden rounded-3xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-200/80 bg-surface-100/80 px-4 py-3 font-mono text-xs text-surface-600">
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4 text-accent-400" />
                  <span>
                    {t.resume.pdfViewerTitle}:{' '}
                    <strong className="text-surface-900">
                      {config.filename || 'curriculo.pdf'}
                    </strong>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => void openPdfInNewTab(effectivePdfSource)}
                  className="font-semibold text-accent-400 hover:underline cursor-pointer"
                >
                  {t.resume.openPdfNewTab} ↗
                </button>
              </div>

              {/* Em desktop/tablet exibe o objeto PDF; em mobile exibe nota amigável + botões nativos */}
              <div className="hidden sm:block">
                <object
                  data={viewerObjectUrl}
                  type="application/pdf"
                  aria-label={t.resume.pdfViewerTitle}
                  className="h-[680px] w-full bg-surface-50"
                >
                  <div className="p-8 text-center font-mono text-xs text-surface-500">
                    {t.resume.mobilePdfNote}
                  </div>
                </object>
              </div>
              <div className="p-5 text-center sm:hidden">
                <p className="mb-4 text-xs leading-relaxed text-surface-600">
                  {t.resume.mobilePdfNote}
                </p>
                <div className="flex flex-col gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    magnetic={false}
                    className="w-full"
                    onClick={() => void openPdfInNewTab(effectivePdfSource)}
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{t.resume.openPdfNewTab}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    magnetic={false}
                    className="w-full"
                    onClick={() =>
                      void downloadPdfFile(effectivePdfSource, config.filename)
                    }
                  >
                    <Download className="h-4 w-4 text-accent-400" />
                    <span>{t.resume.downloadPdfBtn}</span>
                  </Button>
                </div>
              </div>
            </div>
          )
        )}

        {/* Currículo Web Estruturado (100% responsivo em qualquer navegador e pronto para impressão A4) */}
        <article className="bento-card print-resume-sheet overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="no-print mb-6 flex items-center justify-between border-b border-surface-200/70 pb-4 font-mono text-[11px] text-accent-400">
            <span>// {t.resume.webCvBadge}</span>
            <span>{language.toUpperCase()}</span>
          </div>

          {/* Cabeçalho do CV */}
          <header className="border-b border-surface-200/80 pb-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-surface-900 sm:text-3xl">
              {profile.fullName}
            </h2>
            <p className="mt-1.5 font-mono text-xs font-semibold text-accent-400 sm:text-sm">
              Front-End Developer · Back-End Developer · Full-Stack Developer · AI Engineer
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-surface-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-accent-400" />
                <span>{profile.location}</span>
              </span>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 hover:text-accent-400"
              >
                <Mail className="h-3.5 w-3.5 text-accent-400" />
                <span>{profile.email}</span>
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-accent-400"
              >
                <span>GitHub: @{profile.handle}</span>
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-accent-400"
              >
                <span>LinkedIn</span>
              </a>
            </div>
          </header>

          {/* Resumo */}
          <section className="border-b border-surface-200/70 py-6">
            <h3 className="font-display mb-2.5 text-base font-bold text-surface-900 sm:text-lg">
              {t.resume.summaryHeading}
            </h3>
            <p className="text-sm leading-relaxed text-surface-600">
              {profile.bioShort} {profile.bioExtended}
            </p>
          </section>

          {/* Áreas de Atuação / Carreira em Inglês */}
          <section className="border-b border-surface-200/70 py-6">
            <h3 className="font-display mb-4 text-base font-bold text-surface-900 sm:text-lg">
              {t.resume.careersHeading}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.careerTracks.map((track) => (
                <div
                  key={track.id}
                  className="rounded-2xl border border-surface-200/80 bg-surface-100/50 p-4"
                >
                  <p className="font-display text-sm font-bold text-surface-900">
                    {track.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-surface-600">
                    {track.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {track.stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-md border border-surface-200 bg-surface-50/80 px-2 py-0.5 font-mono text-[10px] text-surface-700"
                      >
                        {getTechIcon(tech)}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Projetos Principais */}
          <section className="border-b border-surface-200/70 py-6">
            <h3 className="font-display mb-4 text-base font-bold text-surface-900 sm:text-lg">
              {t.resume.featuredProjectsHeading}
            </h3>
            <div className="space-y-4">
              {highlightedProjects.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-surface-200/80 bg-surface-100/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-surface-900 sm:text-base">
                      {item.title}
                    </h4>
                    <span className="font-mono text-xs text-accent-400">
                      {item.period} · {item.track}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-surface-600 sm:text-sm">
                    {item.story}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-md border border-surface-200 bg-surface-50/80 px-2 py-0.5 text-[10px] text-surface-700"
                        >
                          {getTechIcon(tag)}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-400 hover:underline"
                    >
                      GitHub ↗
                    </a>
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent-400 hover:underline"
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Formação & Experiência */}
          <section className="pt-6">
            <h3 className="font-display mb-4 flex items-center gap-2 text-base font-bold text-surface-900 sm:text-lg">
              <GraduationCap className="h-4 w-4 text-accent-400" />
              <span>{t.resume.educationHeading}</span>
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {profile.timeline.map((item) => (
                <div
                  key={item.role}
                  className="rounded-2xl border border-surface-200/80 bg-surface-100/40 p-4"
                >
                  <span className="font-mono text-[11px] font-semibold text-accent-400">
                    {item.period}
                  </span>
                  <h4 className="font-display mt-1 text-sm font-bold text-surface-900">
                    {item.role}
                  </h4>
                  <p className="font-mono text-xs text-surface-500">
                    {item.organization} · {item.location}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {item.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-1.5 text-xs leading-relaxed text-surface-600"
                      >
                        <Sparkles className="mt-1 h-3 w-3 shrink-0 text-accent-400" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </section>
  )
}
