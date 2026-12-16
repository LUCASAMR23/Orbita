# Plano de evolução — quatro dias

Primeira versão funcional implementada em 16 de dezembro de 2026. As etapas abaixo organizam o aprofundamento do produto; não representam dias de trabalho já decorridos nem tarefas agendadas.

## Dia 1 — Direção de arte e núcleo 3D

Entregue: identidade Órbita, interface responsiva, quatro mundos, superfície procedural, atmosfera, anéis, estrelas, órbita e zoom.

Próxima evolução: aprimorar o relevo e o terminador de luz, adicionar variações próprias para mundos gasosos e verificar desempenho em GPU integrada real.

Critério: cena fluida no equipamento alvo, composição legível em desktop e celular e ausência de erros gráficos.

## Dia 2 — Ferramentas de criação

Entregue: editor, cores, geografia aleatória, presets, coleção local validada, nomes e exclusão.

Próxima evolução: desfazer/refazer, duplicar mundos, importar e exportar arquivos de projeto, recuperação de exclusão.

Critério: exportar um mundo, reimportar em outro navegador e recuperar exatamente os mesmos parâmetros; rejeitar arquivos inválidos.

## Dia 3 — Imersão e acabamento

Entregue: modo imersivo, captura PNG, som ambiente opcional, pausa, preferência de movimento reduzido, modo econômico e alternativa sem WebGL.

Próxima evolução: trajetórias cinematográficas de câmera, transições entre destinos e ajustes de áudio; revisão de contraste, teclado e legibilidade com usuários.

Critério: navegação completa por teclado, áudio controlável, transições interrompíveis e uso confortável em telas pequenas.

## Dia 4 — Qualidade e lançamento

Entregue no código: testes Playwright, TypeScript, build de produção, documentação e workflows de CI/publicação.

Próxima evolução: matriz de testes em Chrome, Edge, Firefox e Safari, ensaio em Android/iOS reais, medição de desempenho e vídeo demonstrativo.

Critério: build e testes verdes, publicação verificada, limitações documentadas e demonstração do produto disponível.
