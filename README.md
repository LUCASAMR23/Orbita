# Órbita

**Outros mundos. Novos olhares.** Um laboratório interativo de planetas imaginários criado por Lucas Amorim.

Explore quatro mundos em 3D, transforme sua geografia e salve suas descobertas. React + TypeScript + Three.js, com shaders GLSL e superfícies procedurais, sem modelos ou texturas baixados.

![Órbita no desktop](docs/images/desktop.png)

## Experimente

- Arraste o planeta para orbitar; use os botões + e − para alterar a distância.
- Selecione Elysium, Ember, Áurea ou Nivalis.
- Entre no **Estúdio** para editar oceanos, nuvens, atmosfera, luz, rotação, cores e anéis.
- Gere uma nova geografia, pause a rotação ou entre no modo imersivo. `Esc` sai desse modo.
- Salve até 24 mundos na **Coleção**, com nomes personalizados.
- Exporte a cena como PNG, ative o ambiente sonoro ou reduza a resolução no modo econômico.

Os mundos são **conceitos artísticos**, não dados astronômicos ou uma simulação científica. Os parâmetros em porcentagem são intensidades artísticas normalizadas; não são medições de superfície. A coleção fica no `localStorage` deste navegador, sem conta ou sincronização. Limpar os dados do site remove a coleção.

## Rodar localmente

Node.js 24 e npm:

```sh
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite. No Windows, use `npm.cmd` se a política do PowerShell bloquear `npm.ps1`.

```sh
npm run build
npm run preview
```

## Verificação

```sh
npx playwright install chromium
npm test
```

No Windows, o navegador Edge instalado também pode ser usado:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'msedge'
npm.cmd test
```

Os testes cobrem renderização sem erros de shader, navegação entre mundos, exportação PNG, modo imersivo, edição, persistência e exclusão, layout mobile, movimento reduzido, dados inválidos e alternativa sem WebGL. CI executa build e testes no Chromium.

## Arquitetura

| Arquivo | Responsabilidade |
| --- | --- |
| `src/Planet.tsx` | Cena Three.js, shader de terreno, atmosfera, anéis, estrelas e descarte de recursos |
| `src/App.tsx` | Navegação, editor, coleção, exportação e áudio sintetizado |
| `src/worlds.ts` | Presets e validação dos dados persistidos |
| `src/styles.css` | Interface responsiva e modo imersivo |
| `e2e/lab.spec.ts` | Testes de fluxos reais |

O renderizador limita a densidade de pixels, evita renderização quando a aba fica oculta e libera recursos WebGL ao desmontar. O movimento reduzido do sistema inicia a cena pausada. A interface oferece alternativa visual quando WebGL não está disponível. O áudio só começa após uma ação explícita. A tipografia usa Google Fonts com fontes de sistema como alternativa; a cena não depende de serviços externos.

## Publicação

O workflow `pages.yml` gera e publica `dist` no GitHub Pages quando há push em `main`. Configure Pages com origem **GitHub Actions**. O caminho relativo do Vite permite servir o projeto em `/Orbita/`.

## Plano em quatro dias

O [plano de evolução](ROADMAP.md) organiza quatro etapas de desenvolvimento e explicita o que já foi entregue. É um plano de trabalho, sem execução futura automática agendada.

## Referências

- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer)
- [Three.js OrbitControls](https://threejs.org/docs/pages/OrbitControls)

![Estúdio de criação](docs/images/studio.png)
