import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Link2,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/hooks/useToast'
import {
  createPdfObjectUrl,
  downloadPdfFile,
  fetchResumeConfig,
  fetchResumeFullPayload,
  getCachedResumeConfig,
  openPdfInNewTab,
  RESUME_UPDATED_EVENT,
  saveResumeExternalUrl,
  updateResumeConfig,
  uploadResumePdf,
  type ResumeConfig,
} from '@/services/resumeService'

export function ResumeManagerCard() {
  const [config, setConfig] = useState<ResumeConfig>(() => getCachedResumeConfig())
  const [fullPdfUrl, setFullPdfUrl] = useState<string>('')
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [showEmbeddedPreview, setShowEmbeddedPreview] = useState(false)
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [externalLink, setExternalLink] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  useEffect(() => {
    let active = true
    void fetchResumeConfig().then((remote) => {
      if (!active) return
      setConfig(remote)
      if (remote.url) {
        setFullPdfUrl(remote.url)
      } else if (remote.hasRemotePdf) {
        void fetchResumeFullPayload().then((resolved) => {
          if (active && resolved) setFullPdfUrl(resolved)
        })
      }
    })

    const handleUpdated = (event: Event) => {
      const custom = event as CustomEvent<ResumeConfig>
      if (custom.detail) {
        setConfig(custom.detail)
        if (custom.detail.url) setFullPdfUrl(custom.detail.url)
      } else {
        setConfig(getCachedResumeConfig())
      }
    }

    window.addEventListener(RESUME_UPDATED_EVENT, handleUpdated)
    return () => {
      active = false
      window.removeEventListener(RESUME_UPDATED_EVENT, handleUpdated)
    }
  }, [])

  useEffect(() => {
    const source = fullPdfUrl || config.url
    if (!source) {
      setPreviewObjectUrl('')
      return
    }
    const { objectUrl, revoke } = createPdfObjectUrl(source)
    setPreviewObjectUrl(objectUrl)
    return () => {
      revoke()
    }
  }, [fullPdfUrl, config.url])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const next = await uploadResumePdf(file)
      setConfig(next)
      setFullPdfUrl(next.url)
      toast.success('Currículo em PDF sincronizado na nuvem e visível em todos os navegadores!')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Erro ao fazer upload do currículo PDF.',
      )
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleSaveExternalLink = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!externalLink.trim()) return
    setIsUpdating(true)
    try {
      const next = await saveResumeExternalUrl(externalLink, config.filename)
      setConfig(next)
      setFullPdfUrl(next.url)
      setShowLinkInput(false)
      setExternalLink('')
      toast.success('Link público do currículo salvo na nuvem!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao salvar link do PDF.')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleToggleEnabled = async () => {
    setIsUpdating(true)
    try {
      const nextDisabled = !config.explicitlyDisabled
      const next = await updateResumeConfig({
        enabled: !nextDisabled,
        explicitlyDisabled: nextDisabled,
      })
      setConfig(next)
      toast.success(
        next.enabled
          ? 'Botão e página de currículo ativados no site público!'
          : 'Botão de currículo ocultado do site público.',
      )
    } catch {
      toast.error('Não foi possível alterar a visibilidade do currículo.')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRemoveResume = async () => {
    setIsUpdating(true)
    try {
      const next = await updateResumeConfig({
        url: '',
        filename: '',
        enabled: true,
        explicitlyDisabled: false,
        hasRemotePdf: false,
      })
      setConfig(next)
      setFullPdfUrl('')
      setShowEmbeddedPreview(false)
      toast.info('Arquivo PDF removido. A página /curriculo continua exibindo o CV web interativo.')
    } catch {
      toast.error('Não foi possível remover o currículo.')
    } finally {
      setIsUpdating(false)
    }
  }

  const hasResume = Boolean(fullPdfUrl || config.url || config.hasRemotePdf)
  const isVisiblePublicly = !config.explicitlyDisabled

  return (
    <div className="bento-card mb-8 rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-400">
              <FileText className="h-3.5 w-3.5" />
              <span>// curriculo_pdf</span>
            </span>

            {isVisiblePublicly ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                ATIVO NO SITE PÚBLICO
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-400">
                <EyeOff className="h-3 w-3" />
                BOTÃO OCULTADO NO HERO
              </span>
            )}

            {hasResume && (
              <span className="inline-flex items-center gap-1 rounded-full border border-accent-400/30 bg-accent-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent-400">
                <Cloud className="h-3 w-3" />
                SINCRONIZADO NA NUVEM
              </span>
            )}
          </div>

          <h2 className="font-display text-lg font-bold text-surface-900">
            Currículo Universal &amp; PDF (Rota Pública <code className="font-mono text-sm text-accent-400">/curriculo</code>)
          </h2>
          <p className="text-xs text-surface-500">
            Envie um <code className="font-mono text-accent-400">.pdf</code> (até 4.5MB sincronizado direto no Supabase para todos os navegadores) ou vincule um link HTTPS. Mesmo sem PDF anexado, <code className="font-mono text-accent-400">/curriculo</code> exibe seu CV web formatado e imprimível.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            className="hidden"
            id="admin-resume-pdf-input"
          />

          <Button
            type="button"
            variant={hasResume ? 'secondary' : 'primary'}
            magnetic={false}
            disabled={isUploading || isUpdating}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4 text-accent-400" />
            )}
            <span>{hasResume ? 'Substituir PDF' : 'Enviar Currículo (.pdf)'}</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            magnetic={false}
            onClick={() => setShowLinkInput((prev) => !prev)}
          >
            <Link2 className="h-4 w-4 text-accent-400" />
            <span>Link HTTPS</span>
          </Button>

          <Link
            to="/curriculo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-surface-200 bg-surface-100/80 px-3.5 py-2 font-mono text-xs font-medium text-surface-700 transition-colors hover:border-accent-400/50 hover:text-surface-900"
          >
            <ExternalLink className="h-3.5 w-3.5 text-accent-400" />
            <span>Ver /curriculo</span>
          </Link>

          {hasResume && (
            <>
              <Button
                type="button"
                variant="secondary"
                magnetic={false}
                onClick={() => setShowEmbeddedPreview((prev) => !prev)}
              >
                <Eye className="h-4 w-4 text-accent-400" />
                <span>{showEmbeddedPreview ? 'Fechar Prévia' : 'Visualizar PDF'}</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                magnetic={false}
                onClick={() => void openPdfInNewTab(fullPdfUrl || config.url)}
              >
                <FileText className="h-4 w-4 text-accent-400" />
                <span>Abrir Nova Aba</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                magnetic={false}
                onClick={() => void downloadPdfFile(fullPdfUrl || config.url, config.filename)}
                title="Baixar arquivo PDF do currículo"
              >
                <Download className="h-4 w-4 text-accent-400" />
                <span>Baixar</span>
              </Button>

              <button
                type="button"
                disabled={isUpdating || isUploading}
                onClick={() => void handleRemoveResume()}
                title="Remover PDF anexado"
                aria-label="Remover PDF anexado"
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}

          <Button
            type="button"
            variant="secondary"
            magnetic={false}
            disabled={isUpdating || isUploading}
            onClick={() => void handleToggleEnabled()}
          >
            {isVisiblePublicly ? (
              <>
                <EyeOff className="h-4 w-4 text-amber-400" />
                <span>Ocultar no Hero</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Ativar no Hero</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {showLinkInput && (
        <form
          onSubmit={handleSaveExternalLink}
          className="mt-4 flex flex-col gap-2 rounded-xl border border-surface-200 bg-surface-50/70 p-4 sm:flex-row sm:items-center"
        >
          <input
            type="url"
            required
            value={externalLink}
            onChange={(e) => setExternalLink(e.target.value)}
            placeholder="https://drive.google.com/... ou link direto .pdf"
            className="flex-1 rounded-xl border border-surface-200 bg-surface-100 px-3.5 py-2 font-mono text-xs text-surface-900 placeholder-surface-400 outline-none focus:border-accent-400"
          />
          <Button type="submit" magnetic={false} disabled={isUpdating}>
            Salvar Link na Nuvem
          </Button>
        </form>
      )}

      {hasResume && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-surface-200/80 bg-surface-50/70 px-4 py-2.5 font-mono text-xs text-surface-600">
          <div className="flex items-center gap-2 truncate">
            <FileText className="h-4 w-4 shrink-0 text-accent-400" />
            <span className="truncate font-semibold text-surface-900">
              {config.filename || 'curriculo.pdf'}
            </span>
          </div>
          <span className="text-[11px] text-surface-500">
            Status no Hero:{' '}
            <strong className={isVisiblePublicly ? 'text-emerald-400' : 'text-amber-400'}>
              {isVisiblePublicly ? 'Visível para todos os navegadores' : 'Oculto para visitantes'}
            </strong>
          </span>
        </div>
      )}

      {hasResume && showEmbeddedPreview && previewObjectUrl && (
        <div className="mt-4 overflow-hidden rounded-xl border border-surface-200 bg-surface-50">
          <div className="flex items-center justify-between border-b border-surface-200 bg-surface-100 px-4 py-2 font-mono text-xs text-surface-600">
            <span>Pré-visualização do Currículo ({config.filename || 'curriculo.pdf'})</span>
            <button
              type="button"
              onClick={() => void openPdfInNewTab(fullPdfUrl || config.url)}
              className="text-accent-400 hover:underline cursor-pointer"
            >
              Abrir tela cheia ↗
            </button>
          </div>
          <object
            data={previewObjectUrl}
            type="application/pdf"
            aria-label="Visualização do Currículo em PDF"
            className="h-[520px] w-full bg-surface-50"
          >
            <div className="p-6 text-center font-mono text-xs text-surface-500">
              Seu navegador não suporta visualização embutida de PDF. Use o botão &ldquo;Abrir Nova Aba&rdquo; ou &ldquo;Baixar&rdquo;.
            </div>
          </object>
        </div>
      )}
    </div>
  )
}
