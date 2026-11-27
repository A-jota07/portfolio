import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Code2,
  ExternalLink,
  FileCode2,
  FileText,
  FolderGit2,
  HelpCircle,
  Languages,
  Mail,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Terminal,
  User,
  X,
} from 'lucide-react'
import { PALETTE_OPTIONS } from '@/constants/theme'
import { useTheme } from '@/hooks/useTheme'
import { useProjects } from '@/hooks/useProjects'
import { useLanguage } from '@/hooks/useLanguage'

interface CommandItem {
  id: string
  group: string
  label: string
  hint: string
  icon: React.ReactNode
  action: () => void
}

export function CommandPalette() {
  const navigate = useNavigate()
  const { projects } = useProjects()
  const {
    mode,
    palette,
    isCommandOpen,
    closeCommandPalette,
    toggleMode,
    setPalette,
  } = useTheme()
  const { language, toggleLanguage, profile, t } = useLanguage()

  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [terminalOutput, setTerminalOutput] = useState<string[] | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const activeItemRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isCommandOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTerminalOutput(null)
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isCommandOpen])

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const goToSection = (sectionId: string) => {
    closeCommandPalette()
    navigate('/')
    window.setTimeout(() => {
      const el = document.getElementById(sectionId)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const commands = useMemo<CommandItem[]>(() => {
    const baseCommands: CommandItem[] = [
      {
        id: 'nav-inicio',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goHome,
        hint: '~/portfolio/inicio',
        icon: <FileCode2 className="h-4 w-4 text-accent-400" />,
        action: () => {
          closeCommandPalette()
          navigate('/')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        },
      },
      {
        id: 'nav-sobre',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goAbout,
        hint: '#sobre',
        icon: <User className="h-4 w-4 text-accent-400" />,
        action: () => goToSection('sobre'),
      },
      {
        id: 'nav-trilha',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goTrail,
        hint: '#trilha',
        icon: <Code2 className="h-4 w-4 text-accent-400" />,
        action: () => goToSection('trilha'),
      },
      {
        id: 'nav-portfolio',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goPortfolio,
        hint: '/portfolio',
        icon: <FolderGit2 className="h-4 w-4 text-accent-400" />,
        action: () => {
          closeCommandPalette()
          navigate('/portfolio')
        },
      },
      {
        id: 'nav-curriculo',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goResume,
        hint: '/curriculo',
        icon: <FileText className="h-4 w-4 text-accent-400" />,
        action: () => {
          closeCommandPalette()
          navigate('/curriculo')
        },
      },
      {
        id: 'nav-contato',
        group: t.commandPalette.navGroup,
        label: t.commandPalette.goContact,
        hint: '/contato',
        icon: <Mail className="h-4 w-4 text-accent-400" />,
        action: () => {
          closeCommandPalette()
          navigate('/contato')
        },
      },
      {
        id: 'lang-toggle',
        group: t.commandPalette.themeGroup,
        label: t.commandPalette.toggleLanguage,
        hint: `lang: ${language.toUpperCase()}`,
        icon: <Languages className="h-4 w-4 text-accent-400" />,
        action: () => {
          toggleLanguage()
          closeCommandPalette()
        },
      },
      {
        id: 'theme-toggle-mode',
        group: t.commandPalette.themeGroup,
        label:
          mode === 'dark'
            ? t.commandPalette.toggleModeLight
            : t.commandPalette.toggleModeDark,
        hint: `${t.commandPalette.currentMode}: ${mode === 'dark' ? t.commandPalette.modeDark : t.commandPalette.modeLight}`,
        icon:
          mode === 'dark' ? (
            <Sun className="h-4 w-4 text-accent-400" />
          ) : (
            <Moon className="h-4 w-4 text-accent-400" />
          ),
        action: () => {
          toggleMode()
          closeCommandPalette()
        },
      },
      ...PALETTE_OPTIONS.map((opt) => ({
        id: `palette-${opt.id}`,
        group: t.commandPalette.themeGroup,
        label: `${t.commandPalette.activatePalette}: ${opt.label}`,
        hint: palette === opt.id ? t.commandPalette.activeLabel : opt.codeLabel,
        icon: <Palette className="h-4 w-4 text-accent-400" />,
        action: () => {
          setPalette(opt.id)
          closeCommandPalette()
        },
      })),
      ...projects.map((project) => ({
        id: `proj-${project.id}`,
        group: t.commandPalette.projectsGroup,
        label: `${t.commandPalette.openProject}: ${project.title}`,
        hint: `/portfolio/${project.slug}`,
        icon: <Sparkles className="h-4 w-4 text-accent-400" />,
        action: () => {
          closeCommandPalette()
          navigate(`/portfolio/${project.slug}`)
        },
      })),
      {
        id: 'ext-github',
        group: t.commandPalette.linksGroup,
        label: t.commandPalette.openGithub,
        hint: 'github.com',
        icon: <ExternalLink className="h-4 w-4 text-accent-400" />,
        action: () => {
          window.open(profile.githubUrl, '_blank', 'noopener,noreferrer')
          closeCommandPalette()
        },
      },
      {
        id: 'ext-linkedin',
        group: t.commandPalette.linksGroup,
        label: t.commandPalette.openLinkedin,
        hint: 'linkedin.com',
        icon: <ExternalLink className="h-4 w-4 text-accent-400" />,
        action: () => {
          window.open(profile.linkedinUrl, '_blank', 'noopener,noreferrer')
          closeCommandPalette()
        },
      },
      {
        id: 'cmd-help',
        group: t.commandPalette.easterGroup,
        label: t.commandPalette.runHelp,
        hint: t.commandPalette.interactiveHint,
        icon: <HelpCircle className="h-4 w-4 text-accent-400" />,
        action: () => {
          setQuery('help')
        },
      },
    ]

    return baseCommands
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    palette,
    projects,
    language,
    profile,
    t,
    navigate,
    closeCommandPalette,
    toggleMode,
    toggleLanguage,
    setPalette,
  ])

  useEffect(() => {
    const trimmed = query.trim().toLowerCase()
    if (trimmed === 'help' || trimmed === '--help' || trimmed === '?') {
      setTerminalOutput(
        language === 'pt'
          ? [
              '$ alexandre-cli --help',
              'Comandos disponíveis:',
              '  help      → Exibe este guia',
              '  whoami    → Carreira (Front-End, Back-End, Full-Stack, AI Engineer)',
              '  trilha    → Projetos da trilha (Rapid Screening, Knowledge, HD Control)',
              '  contato   → Canais diretos para contratação',
              '  clear     → Limpa a saída do terminal',
            ]
          : [
              '$ alexandre-cli --help',
              'Available commands:',
              '  help      → Show this guide',
              '  whoami    → Roles (Front-End, Back-End, Full-Stack, AI Engineer)',
              '  trail     → Learning trail projects (Rapid Screening, Knowledge, HD Control)',
              '  contact   → Direct hiring channels',
              '  clear     → Clear terminal output',
            ],
      )
    } else if (trimmed === 'whoami' || trimmed === 'career' || trimmed === 'carreira') {
      setTerminalOutput([
        '$ whoami',
        profile.fullName,
        'Front-End Developer · Back-End Developer · Full-Stack Developer · AI Engineer',
        `${profile.location} (${profile.availability})`,
      ])
    } else if (
      trimmed === 'trilha' ||
      trimmed === 'trail' ||
      trimmed === 'skills' ||
      trimmed === 'stack'
    ) {
      setTerminalOutput([
        '$ cat ~/portfolio/learning-trail.json',
        '01. Python & Django Foundations (agendas-django)',
        '02. Knowledge Full-Stack (Vue + Node.js + PostgreSQL + MongoDB)',
        '03. Chronos Pomodoro (React + TypeScript + Vite)',
        '04. HD Control Studio (Python + Gemini AI) & MCHOSE (C + GTK3)',
        '05. Rapid Screening (Go Serverless + React + Leaflet + GPS)',
      ])
    } else if (trimmed === 'contato' || trimmed === 'contact' || trimmed === 'hire') {
      setTerminalOutput([
        '$ ./hire.sh',
        `E-mail   : ${profile.email}`,
        `LinkedIn : ${profile.linkedinUrl}`,
        `GitHub   : ${profile.githubUrl}`,
        `Status   : ${profile.availability}`,
      ])
    } else if (trimmed === 'clear') {
      setQuery('')
      setTerminalOutput(null)
    } else {
      setTerminalOutput(null)
    }
  }, [query, language, profile])

  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands
    const q = query.toLowerCase().trim()
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        cmd.hint.toLowerCase().includes(q),
    )
  }, [commands, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredCommands.length])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (filteredCommands.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length)
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (filteredCommands.length > 0) {
        setSelectedIndex(
          (prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length,
        )
      }
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault()
      filteredCommands[selectedIndex].action()
    }
  }

  return (
    <AnimatePresence>
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-16 sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label={t.commandPalette.ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCommandPalette}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-surface-200/80 bg-surface-100/70 px-4 py-2.5 font-mono text-xs text-surface-500">
              <div className="flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-accent-400" />
                <span>{t.commandPalette.windowTitle}</span>
              </div>
              <span className="hidden text-[11px] text-surface-400 sm:inline">
                {t.commandPalette.hintHelp}
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-surface-200/80 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-accent-400" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={isCommandOpen}
                aria-controls="command-palette-results"
                aria-autocomplete="list"
                aria-activedescendant={
                  filteredCommands[selectedIndex]
                    ? `cmd-opt-${filteredCommands[selectedIndex].id}`
                    : undefined
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.commandPalette.placeholder}
                className="w-full bg-transparent font-mono text-sm text-surface-900 placeholder-surface-400 outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.commandPalette.clearSearchAria}
                  className="rounded-lg p-1 text-surface-400 hover:bg-surface-200 hover:text-surface-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closeCommandPalette}
                className="rounded-md border border-surface-300 bg-surface-100 px-2 py-0.5 font-mono text-[10px] text-surface-500 hover:text-surface-900 cursor-pointer"
              >
                ESC
              </button>
            </div>

            {terminalOutput && (
              <div className="border-b border-surface-200/80 bg-surface-50/90 p-4 font-mono text-xs leading-relaxed text-surface-700">
                {terminalOutput.map((line, idx) => (
                  <div
                    key={idx}
                    className={
                      idx === 0
                        ? 'mb-1.5 font-bold text-accent-400'
                        : 'pl-2 text-surface-600'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            )}

            <div
              id="command-palette-results"
              role="listbox"
              aria-label={t.commandPalette.ariaLabel}
              className="max-h-[55vh] overflow-y-auto p-2"
            >
              {filteredCommands.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-surface-500">
                  {t.commandPalette.noResults} &ldquo;{query}&rdquo;. {t.commandPalette.tryHelp}{' '}
                  <button
                    type="button"
                    onClick={() => setQuery('help')}
                    className="text-accent-400 underline cursor-pointer"
                  >
                    help
                  </button>
                  .
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredCommands.map((cmd, idx) => {
                    const isSelected = idx === selectedIndex
                    const showGroupHeader =
                      idx === 0 || filteredCommands[idx - 1].group !== cmd.group

                    return (
                      <div key={cmd.id}>
                        {showGroupHeader && (
                          <p className="px-3 pt-2.5 pb-1 font-mono text-[11px] font-semibold text-surface-400">
                            {cmd.group}
                          </p>
                        )}
                        <button
                          ref={isSelected ? activeItemRef : undefined}
                          id={`cmd-opt-${cmd.id}`}
                          role="option"
                          aria-selected={isSelected}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={cmd.action}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-accent-500/15 text-surface-900'
                              : 'text-surface-600 hover:bg-surface-100/80'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {cmd.icon}
                            <span className="truncate text-sm font-medium">
                              {cmd.label}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-surface-400">
                            <span className="hidden sm:inline">{cmd.hint}</span>
                            <ArrowRight
                              className={`h-3.5 w-3.5 transition-transform ${
                                isSelected
                                  ? 'translate-x-0.5 text-accent-400'
                                  : 'opacity-0'
                              }`}
                            />
                          </div>
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-surface-200/80 bg-surface-100/50 px-4 py-2 font-mono text-[11px] text-surface-400">
              <div className="flex items-center gap-3">
                <span>↑↓ {t.commandPalette.footerNav}</span>
                <span>↵ {t.commandPalette.footerExec}</span>
                <span>esc {t.commandPalette.footerClose}</span>
              </div>
              <span>alexandre-ide v2.1</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
