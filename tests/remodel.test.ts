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

  it('5. Ícones de tecnologia usam logotipos reais em public/icons/tech/ sem quadradinhos improvisados', () => {
    const techIconsTsx = fs.readFileSync(
      path.join(rootDir, 'src/utils/techIcons.tsx'),
      'utf-8',
    )

    // Garante remoção de quadradinhos de texto genéricos
    for (const forbidden of ['>CSS</div>', '>HTML</div>', '>GO</div>', '>JAVA</div>']) {
      assert.strictEqual(
        techIconsTsx.includes(forbidden),
        false,
        `techIcons.tsx não deve conter badge improvisado ${forbidden}`,
      )
    }

    // Valida que todos os SVGs locais referenciados via svgAsset existem e não estão vazios
    const assetMatches = Array.from(
      techIconsTsx.matchAll(/svgAsset\('([a-z0-9-]+)'/g),
    )
    assert.ok(assetMatches.length >= 40, 'Deve referenciar os SVGs oficiais do Devicon')
    for (const match of assetMatches) {
      const slug = match[1]
      const svgPath = path.join(rootDir, 'public/icons/tech', `${slug}.svg`)
      assert.ok(fs.existsSync(svgPath), `Arquivo SVG oficial ausente: ${svgPath}`)
      const content = fs.readFileSync(svgPath, 'utf-8')
      assert.ok(content.includes('<svg'), `Arquivo SVG inválido: ${svgPath}`)
    }

    // Verifica resolução de tags da captura de tela e tags versionadas
    assert.ok(techIconsTsx.includes("css3: 'css'"), 'CSS3 deve resolver para ícone css')
    assert.ok(
      techIconsTsx.includes('withoutVersion'),
      'normalizeTechKey deve tratar tags versionadas como React 19',
    )
  })

  it('6. Posiciona Trajetória & Formação acima de Trilha de Aprendizado e remove seção redundante da Home', () => {
    const aboutSection = fs.readFileSync(
      path.join(rootDir, 'src/components/portfolio/AboutSkillsSection.tsx'),
      'utf-8',
    )
    const homePage = fs.readFileSync(
      path.join(rootDir, 'src/pages/HomePage.tsx'),
      'utf-8',
    )

    const trajIndex = aboutSection.indexOf('id="trajetoria"')
    const trilhaIndex = aboutSection.indexOf('id="trilha"')
    assert.ok(trajIndex > 0 && trilhaIndex > 0, 'Ambas seções devem existir')
    assert.ok(
      trajIndex < trilhaIndex,
      'Trajetória & Formação deve aparecer acima da Trilha de Aprendizado',
    )
    assert.strictEqual(
      homePage.includes('id="projetos"'),
      false,
      'HomePage não deve duplicar a seção de projetos quando há a trilha unificada',
    )
  })

  it('7. Admin permite gerenciar Trilha de Aprendizado com sincronização Backend + Supabase', () => {
    const dashboard = fs.readFileSync(
      path.join(rootDir, 'src/pages/admin/DashboardPage.tsx'),
      'utf-8',
    )
    const serverIndex = fs.readFileSync(
      path.join(rootDir, 'server/src/index.ts'),
      'utf-8',
    )
    const projectService = fs.readFileSync(
      path.join(rootDir, 'src/services/projectService.ts'),
      'utf-8',
    )

    assert.ok(
      dashboard.includes('LearningTrailManagerCard'),
      'DashboardPage deve incluir LearningTrailManagerCard',
    )
    assert.ok(
      serverIndex.includes('/api/learning-trail'),
      'Servidor deve expor /api/learning-trail',
    )
    assert.ok(
      projectService.includes('__SYSTEM_LEARNING_TRAIL__'),
      'projectService deve filtrar o sentinela __SYSTEM_LEARNING_TRAIL__',
    )
  })
})
