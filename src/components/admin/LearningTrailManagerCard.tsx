import React, { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  GitBranch,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import type { LearningTrailItem } from '@/data/profile'
import { Button } from '@/components/ui/Button'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { TagSelect } from '@/components/admin/TagSelect'
import { useToast } from '@/hooks/useToast'
import { getTechIcon } from '@/utils/techIcons'
import {
  fetchLearningTrail,
  getCachedLearningTrail,
  getDefaultLearningTrail,
  LEARNING_TRAIL_UPDATED_EVENT,
  saveLearningTrail,
} from '@/services/learningTrailService'

interface TrailFormState {
  id: string
  period: string
  originType: 'personal' | 'guided'
  originLabel: string
  track: 'Front-End' | 'Back-End' | 'Full-Stack' | 'AI Engineer'
  title: string
  subtitle: string
  story: string
  learningsText: string
  tags: string[]
  repoUrl: string
  liveUrl: string
  secondaryRepoUrl: string
  secondaryRepoLabel: string
  highlight: boolean
}

const emptyFormState = (): TrailFormState => ({
  id: `trail-${Date.now()}`,
  period: new Date().getFullYear().toString(),
  originType: 'personal',
  originLabel: 'Projeto Pessoal · Produção',
  track: 'Full-Stack',
  title: '',
  subtitle: '',
  story: '',
  learningsText: '',
  tags: [],
  repoUrl: '',
  liveUrl: '',
  secondaryRepoUrl: '',
  secondaryRepoLabel: '',
  highlight: false,
})

function itemToFormState(item: LearningTrailItem): TrailFormState {
  return {
    id: item.id,
    period: item.period,
    originType: item.originType,
    originLabel: item.originLabel,
    track: item.track,
    title: item.title,
    subtitle: item.subtitle,
    story: item.story,
    learningsText: item.learnings.join('\n'),
    tags: item.tags,
    repoUrl: item.repoUrl,
    liveUrl: item.liveUrl || '',
    secondaryRepoUrl: item.secondaryRepoUrl || '',
    secondaryRepoLabel: item.secondaryRepoLabel || '',
    highlight: Boolean(item.highlight),
  }
}

export function LearningTrailManagerCard() {
  const [items, setItems] = useState<LearningTrailItem[]>(
    () => getCachedLearningTrail() ?? getDefaultLearningTrail('pt'),
  )
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [form, setForm] = useState<TrailFormState>(emptyFormState)
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null)
  const toast = useToast()

  const loadTrail = async () => {
    setIsLoading(true)
    try {
      const remote = await fetchLearningTrail()
      if (remote && remote.length > 0) {
        setItems(remote)
      } else {
        setItems(getDefaultLearningTrail('pt'))
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadTrail()

    const handleUpdate = (event: Event) => {
      const custom = event as CustomEvent<LearningTrailItem[]>
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setItems(custom.detail)
      }
    }
    window.addEventListener(LEARNING_TRAIL_UPDATED_EVENT, handleUpdate)
    return () => {
      window.removeEventListener(LEARNING_TRAIL_UPDATED_EVENT, handleUpdate)
    }
  }, [])

  const openCreateForm = () => {
    setEditingIndex(null)
    setForm(emptyFormState())
    setIsCreating(true)
  }

  const openEditForm = (index: number) => {
    const target = items[index]
    if (!target) return
    setIsCreating(false)
    setEditingIndex(index)
    setForm(itemToFormState(target))
  }

  const closeForm = () => {
    setIsCreating(false)
    setEditingIndex(null)
  }

  const persistList = async (nextItems: LearningTrailItem[], successMsg: string) => {
    setIsSaving(true)
    try {
      const saved = await saveLearningTrail(nextItems)
      setItems(saved)
      toast.success(successMsg)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Erro ao sincronizar trilha de aprendizado.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault()

    const learnings = form.learningsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    if (learnings.length === 0) {
      toast.error('Informe pelo menos 1 aprendizado (1 por linha).')
      return
    }
    if (form.tags.length === 0) {
      toast.error('Selecione pelo menos 1 tecnologia na stack.')
      return
    }
    if (!/^https?:\/\/.+/i.test(form.repoUrl.trim())) {
      toast.error('Informe uma URL HTTP/HTTPS válida para o repositório GitHub.')
      return
    }

    const builtItem: LearningTrailItem = {
      id: form.id,
      step: String(items.length + 1).padStart(2, '0'),
      period: form.period.trim(),
      originType: form.originType,
      originLabel: form.originLabel.trim(),
      track: form.track,
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      story: form.story.trim(),
      learnings,
      tags: form.tags,
      repoUrl: form.repoUrl.trim(),
      liveUrl: form.liveUrl.trim() || undefined,
      secondaryRepoUrl: form.secondaryRepoUrl.trim() || undefined,
      secondaryRepoLabel: form.secondaryRepoLabel.trim() || undefined,
      highlight: form.highlight,
    }

    const nextItems = [...items]
    if (isCreating) {
      nextItems.push(builtItem)
    } else if (editingIndex !== null) {
      nextItems[editingIndex] = builtItem
    }

    await persistList(
      nextItems,
      isCreating
        ? 'Nova etapa adicionada e sincronizada com o portfólio!'
        : 'Etapa da trilha atualizada na nuvem!',
    )
    closeForm()
  }

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(targetIndex, 0, moved)
    await persistList(next, 'Ordem da trilha atualizada!')
  }

  const handleConfirmDelete = async () => {
    if (deleteIndex === null) return
    const next = items.filter((_, i) => i !== deleteIndex)
    setDeleteIndex(null)
    await persistList(next, 'Etapa removida da trilha de aprendizado.')
  }

  return (
    <div className="bento-card mb-8 rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-400">
            <GitBranch className="h-3.5 w-3.5" />
            <span>// trilha_de_aprendizado_e_historia ({items.length})</span>
          </span>
          <h2 className="font-display mt-1 text-lg font-bold text-surface-900">
            Trilha de Aprendizado &amp; História em Projetos
          </h2>
          <p className="mt-0.5 text-xs text-surface-500">
            Adicione, edite ou reordene os projetos contados na linha do tempo da página inicial. Todas as suas cases atuais foram preservadas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            magnetic={false}
            disabled={isLoading || isSaving}
            onClick={() => void loadTrail()}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            magnetic={false}
            disabled={isSaving}
            onClick={openCreateForm}
          >
            <Plus className="h-4 w-4" />
            <span>Nova Etapa / Projeto</span>
          </Button>
        </div>
      </div>

      {/* Formulário de Criação / Edição (100% responsivo) */}
      {(isCreating || editingIndex !== null) && (
        <form
          onSubmit={handleSaveForm}
          className="mb-6 space-y-4 rounded-2xl border border-accent-400/30 bg-surface-50/90 p-4 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-surface-200 pb-3">
            <p className="font-mono text-xs font-bold text-accent-400">
              {isCreating
                ? '// nova_etapa_da_trilha'
                : `// editando_etapa_${items[editingIndex ?? 0]?.step}`}
            </p>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-200 hover:text-surface-900 cursor-pointer"
              aria-label="Fechar formulário"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs text-surface-700">
                Título do Projeto / Marco *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex.: Rapid Screening — Rastreamento Multi-Transportadoras"
                className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs text-surface-700">
                Subtítulo *
              </label>
              <input
                type="text"
                required
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="Resumo curto do impacto ou momento na jornada"
                className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-mono text-xs text-surface-700">
                  Período *
                </label>
                <input
                  type="text"
                  required
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                  placeholder="Ex.: Nov 2026"
                  className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-surface-700">
                  Frente / Track *
                </label>
                <select
                  value={form.track}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      track: e.target.value as TrailFormState['track'],
                    })
                  }
                  className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
                >
                  <option value="Front-End">Front-End</option>
                  <option value="Back-End">Back-End</option>
                  <option value="Full-Stack">Full-Stack</option>
                  <option value="AI Engineer">AI Engineer</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-mono text-xs text-surface-700">
                  Origem *
                </label>
                <select
                  value={form.originType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      originType: e.target.value as 'personal' | 'guided',
                    })
                  }
                  className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
                >
                  <option value="personal">Projeto Pessoal</option>
                  <option value="guided">Trilha Formativa / Guiado</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-surface-700">
                  Rótulo do Badge *
                </label>
                <input
                  type="text"
                  required
                  value={form.originLabel}
                  onChange={(e) => setForm({ ...form, originLabel: e.target.value })}
                  placeholder="Projeto Pessoal · Produção"
                  className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs text-surface-700">
              História &amp; Arquitetura do Projeto *
            </label>
            <textarea
              required
              rows={3}
              value={form.story}
              onChange={(e) => setForm({ ...form, story: e.target.value })}
              placeholder="Conte o problema resolvido, decisões técnicas e evolução..."
              className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 text-sm text-surface-900 outline-none focus:border-accent-400"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs text-surface-700">
                Principais Aprendizados (1 por linha) *
              </label>
              <textarea
                required
                rows={4}
                value={form.learningsText}
                onChange={(e) => setForm({ ...form, learningsText: e.target.value })}
                placeholder={'Backend Go Serverless\nCache L1 + Redis\nMapa Leaflet + GPS'}
                className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 font-mono text-xs text-surface-900 outline-none focus:border-accent-400"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block font-mono text-xs text-surface-700">
                  Tecnologias da Stack *
                </label>
                <TagSelect
                  selectedTags={form.tags}
                  onChange={(tags) => setForm({ ...form, tags })}
                  placeholder="Selecionar tecnologias..."
                />
              </div>

              <label className="flex items-center gap-2 pt-1 font-mono text-xs text-surface-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.highlight}
                  onChange={(e) => setForm({ ...form, highlight: e.target.checked })}
                  className="rounded border-surface-300 accent-accent-500"
                />
                <span>Destacar etapa (borda brilhante e inclusão no Currículo Web)</span>
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs text-surface-700">
                URL do Repositório GitHub *
              </label>
              <input
                type="url"
                required
                value={form.repoUrl}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                placeholder="https://github.com/A-jota07/..."
                className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 font-mono text-xs text-surface-900 outline-none focus:border-accent-400"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs text-surface-700">
                URL da Aplicação / Demo (opcional)
              </label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-surface-200 bg-surface-100/70 px-3.5 py-2.5 font-mono text-xs text-surface-900 outline-none focus:border-accent-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" magnetic={false} onClick={closeForm}>
              Cancelar
            </Button>
            <Button type="submit" magnetic={false} isLoading={isSaving}>
              <Save className="h-4 w-4" />
              <span>Salvar na Nuvem</span>
            </Button>
          </div>
        </form>
      )}

      {/* Lista Responsiva de Etapas */}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-surface-200/80 bg-surface-50/70 p-4 transition-colors hover:border-accent-400/40 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="rounded bg-accent-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-accent-400">
                  #{item.step}
                </span>
                <span className="font-mono text-[11px] text-surface-500">
                  {item.period} · {item.track}
                </span>
                {item.highlight && (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>destaque</span>
                  </span>
                )}
              </div>

              <h3 className="font-display truncate text-sm font-bold text-surface-900 sm:text-base">
                {item.title}
              </h3>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md border border-surface-200 bg-surface-100 px-2 py-0.5 font-mono text-[10px] text-surface-700"
                  >
                    {getTechIcon(tag, 'h-3.5 w-3.5')}
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={idx === 0 || isSaving}
                onClick={() => void handleMove(idx, -1)}
                title="Mover para cima"
                aria-label="Mover etapa para cima"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-200 bg-surface-100 text-surface-600 hover:border-accent-400/50 hover:text-surface-900 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1 || isSaving}
                onClick={() => void handleMove(idx, 1)}
                title="Mover para baixo"
                aria-label="Mover etapa para baixo"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-200 bg-surface-100 text-surface-600 hover:border-accent-400/50 hover:text-surface-900 disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>

              <Button
                type="button"
                variant="secondary"
                magnetic={false}
                onClick={() => openEditForm(idx)}
                className="px-3 py-1.5 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5 text-accent-400" />
                <span>Editar</span>
              </Button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => setDeleteIndex(idx)}
                title="Excluir etapa"
                aria-label="Excluir etapa"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-40 cursor-pointer"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={deleteIndex !== null}
        title="Remover Etapa da Trilha"
        message={`Deseja remover "${deleteIndex !== null ? items[deleteIndex]?.title : ''}" da trilha de aprendizado?`}
        confirmText="Remover"
        cancelText="Cancelar"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteIndex(null)}
      />
    </div>
  )
}
