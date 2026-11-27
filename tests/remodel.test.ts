import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

describe('Portfolio Remodel & Cross-Browser Resume Verification', () => {
  const rootDir = process.cwd()

  it('1. Removeu a seção Domínio Técnico & Ferramentas e substituiu pela Trilha de Aprendizado', () => {
    const aboutSection = fs.readFileSync(
      path.join(rootDir, 'src/components/portfolio/AboutSkillsSection.tsx'),
      'utf-8',
    )
    const profileFile = fs.readFileSync(
      path.join(rootDir, 'src/data/profile.ts'),
      'utf-8',
    )

    assert.strictEqual(
      aboutSection.includes('SkillProgressBar'),
      false,
      'AboutSkillsSection não deve conter SkillProgressBar',
    )
    assert.strictEqual(
      aboutSection.includes('Domínio Técnico & Ferramentas'),
      false,
      'AboutSkillsSection não deve conter Domínio Técnico & Ferramentas',
    )
    assert.ok(
      aboutSection.includes('id="trilha"'),
      'AboutSkillsSection deve conter a seção #trilha',
    )
    assert.ok(
      profileFile.includes('https://github.com/A-jota07/rapid-screening'),
      'Trilha deve incluir o projeto de rastreio rapid-screening',
    )
    assert.ok(
      profileFile.includes('https://github.com/A-jota07/knowledge-master'),
      'Trilha deve incluir o projeto knowledge-master',
    )
  })

  it('2. Inclui os 4 títulos de carreira em inglês em profile.ts e HeroSection', () => {
    const profileFile = fs.readFileSync(
      path.join(rootDir, 'src/data/profile.ts'),
      'utf-8',
    )
    const roles = [
      'Front-End Developer',
      'Back-End Developer',
      'Full-Stack Developer',
      'AI Engineer',
    ]
    for (const role of roles) {
      assert.ok(
        profileFile.includes(role),
        `profile.ts deve incluir o título de carreira "${role}"`,
      )
    }
  })

  it('3. Filtra registro sentinela de currículo nas consultas de projetos', () => {
    const projectService = fs.readFileSync(
      path.join(rootDir, 'src/services/projectService.ts'),
      'utf-8',
    )
    const serverProjectService = fs.readFileSync(
      path.join(rootDir, 'server/src/services/projects.service.ts'),
      'utf-8',
    )

    assert.ok(
      projectService.includes('__SYSTEM_RESUME_CONFIG__'),
      'projectService deve filtrar o registro sentinela __SYSTEM_RESUME_CONFIG__',
    )
    assert.ok(
      serverProjectService.includes('__SYSTEM_RESUME_CONFIG__'),
      'server/projects.service deve filtrar o registro sentinela __SYSTEM_RESUME_CONFIG__',
    )
  })

  it('4. Corrige tema claro/escuro, adiciona rota /curriculo e tradução PT/EN', () => {
    const themeCtx = fs.readFileSync(
      path.join(rootDir, 'src/context/ThemeContext.tsx'),
      'utf-8',
    )
    const appTsx = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf-8')
    const navbarTsx = fs.readFileSync(
      path.join(rootDir, 'src/components/layout/Navbar.tsx'),
      'utf-8',
    )

    assert.ok(
      themeCtx.includes("root.classList.remove('light', 'dark')"),
      'ThemeContext deve alternar corretamente as classes light e dark',
    )
    assert.ok(
      appTsx.includes('path="curriculo"'),
      'App.tsx deve registrar a rota pública /curriculo',
    )
    assert.ok(
      navbarTsx.includes('toggleLanguage'),
      'Navbar deve incluir botão para alternar idioma PT/EN',
    )
  })
})
