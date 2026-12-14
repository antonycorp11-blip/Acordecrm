# Guia visual do CRM (telas do dono/administração)

Base: o site da escola (www.studioacorde.com, `src/pages/site-escola.css`). Tudo do CRM fica dentro de `.crm`
(o `MainLayout` em `src/App.tsx` já põe essa classe). Estilos em `src/styles/crm.css`; peças prontas em
`src/components/crm/ui.tsx`.

## Identidade
- Fundo creme `--crm-bg` (#f6efe4), cartões quase brancos `--crm-surface`, texto café `--crm-ink` (#21160f).
- Laranja da marca `--crm-orange` (#c95800) e botão principal `--crm-ember` (#a84400). Laranja só em destaque
  (botão principal, número importante, item ativo). Nada de tela toda laranja.
- Menu lateral café escuro (#1a130e) com a marca branca, como o topo do site.
- Títulos em Manrope 800 com letra apertada; texto em DM Sans. Etiqueta pequena laranja em maiúsculas
  acima do título (`crm-kicker`), igual ao site.
- Cantos arredondados (18px nos cartões, pílula nos botões/filtros), sombra leve. Sem bordas grossas pretas,
  sem sombra "dura", sem fonte Space Mono, sem tudo em MAIÚSCULAS.

## Peças (`src/components/crm/ui.tsx`)
`Pagina`, `CabecalhoPagina` (kicker, título, subtítulo, ações), `Cartao`, `Numero` (número grande),
`Pilula` (status), `Filtros` (pílulas de filtro), `Botao` (principal/ghost/soft/whatsapp/danger),
`Busca`, `Avatar`, `Progresso`, `Vazio`, `Janela` (modal). Classes CSS equivalentes: `crm-card`,
`crm-btn`, `crm-pill-*`, `crm-filter`, `crm-input`, `crm-select`, `crm-table`, `crm-row`, `crm-grid-stats`,
`crm-grid-2`, `crm-grid-cards`, `crm-modal*`.

## Cores de status (sempre as mesmas em todas as telas)
- Verde: pago, realizada, matriculado, ativo, confirmada.
- Laranja: pendente, em atendimento, aguardando, aula marcada.
- Vermelho: atrasado, falta, cancelada, sem interesse.
- Azul: reposição, a repor, agendado.
- Amarelo: avisos.

## Aproveitar o espaço (pedido do dono: "espaços mal aproveitados")
- Tablet deitado (1180×820) e PC são o principal. Use grades (`crm-grid-*`), não colunas estreitas com
  laterais vazias. Largura máxima 1440px.
- No topo de cada tela: cabeçalho + no máximo uma fileira de números (`crm-grid-stats`) + filtros.
  Depois o conteúdo principal ocupando a largura.
- Listas longas: tabela no PC/tablet (`crm-table`) e cartões no celular.
- Ações frequentes visíveis (um toque); ações raras num menu "mais".
- Nada de cartão dentro de cartão dentro de cartão. Um nível de cartão basta.
- Alvos de toque ≥ 44–48px. Campos nunca com texto branco em fundo branco.
