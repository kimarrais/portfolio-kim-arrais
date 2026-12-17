# Design Spec — Teaser Portfólio Kim Arrais

Referências oficiais no Figma (`Kim-Arrais-Porfolio`):
- **Hero principal:** Frame **Hero • Cromo orbital** (`node-id=187:4376`, `1440×804`).
- **Hover e tooltip do dock social:** Grupo **Group 5** (`node-id=192:4581`, `336.43×83.11`).

Stack alvo: React 19 + Vite + TypeScript + CSS puro (`src/styles/tokens.css`, `src/styles/global.css`, sem Tailwind).
Direção visual: **minimalista, limpa e editorial** — zero glow neon, zero sombras coloridas, zero efeitos exagerados com aspecto de IA.

---

## 1. Arquitetura Visual e Fidelidade Desktop (`1440×804` e maiores)

```text
+----------------------------------------------------------------------+
|  [Camada 0: CromoOrbitalShader 100vw x 100dvh — Chrome Arcs sutil]   |
|                                                                      |
|                      (foto)  Kim Arrais        <-- top: ~96px        |
|                                                <-- gap: 32px         |
|                ( in  ig  X  [@]  tt  gh  Be  Dr  Pi )                |
|                           [ Threads ]          <-- 9.6px abaixo      |
|                                                                      |
|                   Portfólio em construção...   <-- centro 50%        |
|                                                                      |
+----------------------------------------------------------------------+
```

### Palco e Camadas
| Camada | Elemento | Regra CSS |
| :--- | :--- | :--- |
| Palco | `<main className="teaser-stage">` | `position: relative; width: 100vw; height: 100dvh; overflow: hidden; background: var(--color-bg-obsidian);` (`#07080d`). Tela cheia (`border-radius: 0`). |
| Fundo (`z-index: 0`) | `<CromoOrbitalShader />` | `position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;`. |
| Conteúdo (`z-index: 1`) | Bloco superior + Headline | `position: relative; z-index: 1;` (`pointer-events: none` no wrapper para não bloquear o shader; `pointer-events: auto` no dock e nos textos). |

### Bloco Superior: Avatar + Identidade (`187:4481` e `189:4492`)
- **Posição do bloco superior (`187:4481`):** centralizado horizontalmente (`left: 50%; transform: translateX(-50%)`), `top: clamp(56px, 11.94dvh, 116px)` (`96px` exatos em `804px` de altura), `width: 336.43px`, `display: flex; flex-direction: column; align-items: center; gap: 32px;`.
- **Linha de identidade (`189:4492`):** `display: flex; align-items: center; justify-content: center; gap: 16px; width: 100%;`.
- **Avatar circular (`189:4488`):**
  - Container: `width: 50.785px; height: 50.785px; border-radius: 50%; background: #834DFB; overflow: hidden; position: relative; flex-shrink: 0;`.
  - Foto interna (`189:4490`, asset local a baixar em `public/assets/avatar-kim.png` — nunca usar URL temporária do Figma): enquadramento proporcional `position: absolute; width: 116.43%; height: 155.14%; left: -12.15%; top: -32%; object-fit: cover;` (reproduz exatamente `59.128×78.79px` em `left: -6.17px; top: -16.25px` dentro do círculo de `50.785px`, mantendo o mesmo recorte ao redimensionar no mobile).
  - `alt="Kim Arrais"`.

### Tipografia Exata (DM Sans)
| Elemento | Node Figma | Fonte / Peso | Tamanho Desktop | Line-height | Tracking | Cor | Posição Desktop |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Kim Arrais` | `187:4437` | DM Sans `500`, `opsz: 14` | `35.422px` | `normal` (~`1.3`) | `-1.6294px` (`-0.046em`) | `#F5F7FF` | Ao lado direito do avatar (`gap: 16px`), `white-space: nowrap` |
| `Portfólio em construção...` | `187:4436` | DM Sans `500`, `opsz: 14` | `84px` (`clamp(52px, 7.6vw, 84px)` em `769px–1120px`) | `89px` (`1.06`) | `-3.864px` (`-0.046em`) | `#F5F7FF` | Centro exato da viewport (`position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%)`), `white-space: nowrap` |
| Rótulo da pílula | `189:4579` | DM Sans `500`, `opsz: 14` | `12px` | `13.556px` (`1.13`) | `-0.552px` (`-0.046em`) | `#FFFFFF` | Centralizado dentro da pílula abaixo do ícone ativo |

---

## 2. Dock Social Minimalista e Microinterações (Fiel ao Frame `192:4581`)

### Container do Dock (`189:4493` / `187:4438`)
- **Geometria desktop:** `width: 336.43px`, `height: 52.403px`, `padding: 16px`, `gap: 16px`, `border-radius: 40px`.
- **Superfície fixa:** `background: #141414`, `border: 0.45px solid #414141`.
- **Estabilidade visual:** a borda, o fundo e a largura/altura do dock **não mudam** no hover nem no foco — **zero borda roxa, zero glow, zero sombra neon**.
- **Precisão de grade:** `9 × 19.503px + 8 × 16px + 32px + 0.9px = 336.43px`. Cada item ocupa exatamente `19.503px × 19.503px` no fluxo do desktop (área clicável expandida com `::after { content: ""; position: absolute; inset: -10px -8px; }` sem deslocar vizinhos).

### Estados dos Ícones (Tokens Extraídos do `192:4581`)
| Estado | Tamanho / Escala | Cor | Filtros / Sombras | Comportamento |
| :--- | :--- | :--- | :--- | :--- |
| Repouso | `19.503px × 19.503px` (`scale(1)`) | `#F5F3FF` (`Branco Roxado`) | `none` | `opacity: 1`, limpo e nítido |
| Hover / `:focus-visible` (ícone ativo) | `32.577px × 32.577px` (`scale(1.67)` a partir do centro) | `#834DFB` (`Roxo Eletrizante`) | `none` (**zero `drop-shadow` / glow**) | Cresce suavemente no próprio centro (`transform-origin: center`, sem `translateY` e sem deslocar vizinhos) |
| Ícones vizinhos | `19.503px × 19.503px` (`scale(1)`) | `#F5F3FF` | `none` | Permanecem em `opacity: 1` e posição fixa (**zero esmaecimento artificial**) |
| Clique (`:active`) | `scale(1.56)` | `#834DFB` | `none` | Retorno tátil discreto (`90ms ease-out`) |

- **Transição recomendada (simples e fluida):**
  - `transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease;`
- **Troca fiel de cor para `#834DFB` usando os SVGs locais (`public/assets/icons/`):**
  - Renderizar cada ícone com `mask-image: url("/assets/icons/<rede>.svg")` (`-webkit-mask-image`, `mask-size: contain; mask-repeat: no-repeat; mask-position: center;`) e `background-color: #F5F3FF` (repouso) → `background-color: #834DFB` (hover/foco), mantendo 100% dos arquivos locais e o aspect ratio nativo de `behance.svg` (`19.50×12.19`) e `github.svg` (`19.50×19.02`) sem usar filtros CSS aproximados nem URLs externas do Figma.

### Pílula / Tooltip Flutuante (`189:4536` e `189:4579`)
- **Posição exata no desktop (`192:4581`):**
  - Centralizada horizontalmente sob o ícone ativo (`left: 50%` do item).
  - Distância vertical abaixo da borda inferior do dock: **`9.6px` (~`10px`)** (`top: calc(100% + 26px)` em relação ao ícone de `19.5px`, ou `top: calc(100% + 10px)` em relação à base do dock).
  - Fora do fluxo (`position: absolute; pointer-events: none;`) → **zero layout shift**.
- **Superfície (fiel ao `189:4536`):**
  - `background: #141414` (sólido, sem `backdrop-filter` chamativo).
  - `border: 0.5px solid #414141` (no Figma `0.189px solid #414141`; `0.5px` garante nitidez em monitores 1x e 2x mantendo o traço ultrafino).
  - `border-radius: 16.834px`.
  - `padding: 3.37px 8.05px` (altura resultante `~21.1px`).
  - **Proibido:** bolinha roxa brilhante, glow, `box-shadow` neon ou borda colorida.
- **Conteúdo:** apenas o texto puro do nome da rede (`LinkedIn`, `Instagram`, `X`, `Threads`, `TikTok`, `GitHub`, `Behance`, `Dribbble`, `Pinterest`) em `DM Sans Medium`, `12px`, `line-height: 13.556px`, `letter-spacing: -0.552px`, `#FFFFFF`.
- **Entrada e saída:**
  - Oculta: `opacity: 0; visibility: hidden; transform: translate(-50%, -3px);`
  - Visível: `opacity: 1; visibility: visible; transform: translate(-50%, 0);`
  - Transição: `opacity 150ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)`.

### Links Reais e Acessibilidade (Todas as 9 Redes Ativas)
- **Sem estado pendente:** todas as 9 redes usam o username `kimarrais` (URLs oficiais consolidadas pela Gina em `src/data/socialLinks.ts`).
- **Marcação:** todos os 9 itens são `<a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label}>` na ordem exata do Figma:
  `1. LinkedIn` · `2. Instagram` · `3. X` · `4. Threads` · `5. TikTok` · `6. GitHub` · `7. Behance` · `8. Dribbble` · `9. Pinterest`.
- **Teclado (`:focus-visible`):** aplica o mesmo estado visual do hover (escala `1.67`, cor `#834DFB`, pílula visível) + anel discreto `outline: 1.5px solid #834DFB; outline-offset: 6px; border-radius: 6px;`.
- **`prefers-reduced-motion: reduce`:** mantém a troca de cor `#F5F3FF → #834DFB` e fade rápido da pílula (`120ms`), reduzindo a escala do ícone para `scale(1.12)` ou estático sem deslocamento.

---

## 3. Diretriz Visual do Fundo (Chrome Arcs Minimalista)

Referência do Kim: **Fundo Chrome Arcs** (`https://biblioteca.wwvstudio.com/item/fundo-chrome-arcs`).
- **Estética dos arcos:** anéis metálicos escuros limpos e arquitetônicos, com fios de luz violeta (`#834DFB`) na metade direita — **remover qualquer aspecto líquido, ondulado ou elástico** (sem ripple de água e sem distorção forte da curvatura).
- **Zona ativa restrita ao roxo:** a interação com o mouse deve ocorrer **somente onde existe brilho/cor roxa visível** (região direita). Na área preta/escura à esquerda, o ponteiro não produz nenhuma alteração visual.
- **Reação mínima e contida:** ao passar o mouse sobre a zona roxa, aplicar apenas um deslizar bem sutil do fio de luz/reflexo especular nos arcos próximos ao cursor, sem entortar nem empurrar os anéis. Em repouso, manter deriva muito lenta e discreta (desacelerada em `prefers-reduced-motion`).

---

## 4. Responsividade Mobile (`<= 768px` e `<= 480px`)

```text
Mobile (390×844)
+---------------------------+
|    (foto) Kim Arrais      |
|                           |
|  ( in  ig  X   @   tt )   |  <-- 5 ícones (linha 1)
|  (   gh  Be  Dr  Pi   )   |  <-- 4 ícones (linha 2)
|       [ Threads ]         |  <-- pílula limpa centralizada
|                           |
|       Portfólio em        |
|       construção...       |
+---------------------------+
```

### Escala Fluida e Breakpoints
| Elemento | Desktop (`> 768px`) | Tablet (`481px – 768px`) | Mobile (`<= 480px`) |
| :--- | :--- | :--- | :--- |
| Avatar circular | `50.785px × 50.785px` | `clamp(42px, 6vw, 50.8px)` | `40px × 40px` |
| `Kim Arrais` | `35.422px` | `clamp(28px, 4.6vw, 35.42px)` | `clamp(26px, 7vw, 30px)` |
| Gap `identidade → dock` | `32px` | `24px` | `24px` |
| `Portfólio em construção...` | `84px` (`clamp(52px, 7.6vw, 84px)` até `1120px`), `nowrap` | `clamp(42px, 7.4vw, 60px)` / LH `1.06`, `text-wrap: balance` | `clamp(34px, 9.6vw, 46px)` / LH `1.06`, `white-space: normal; text-wrap: balance; max-width: 13ch; text-align: center;` |
| Posição do bloco superior | `top: clamp(56px, 11.94dvh, 116px)` | `top: clamp(44px, 9.5dvh, 88px)` | Fluxo seguro (`padding-top: max(36px, env(safe-area-inset-top) + 20px)`), folga mínima de `44px` entre dock/pílula e headline |
| Formato do dock | `336.43px × 52.403px`, 1 linha (`9`), `radius: 40px` | `max-width: calc(100vw - 32px)`, 1 linha (`9`), `padding: 14px 16px`, `gap: 14px`, `radius: 40px` | `width: min(304px, calc(100vw - 32px))`, `height: auto`, **grade 5 + 4 centralizada**, `padding: 12px 14px`, `row-gap: 8px; column-gap: 10px;`, `radius: 28px` |
| Alvo de toque por ícone | `19.503px` visual + hitbox `~36×40px` via `::after` | `36px × 36px` | `44px × 44px` (ícone interno `20px × 20px`) |
| Escala no hover/toque | `scale(1.67)` (`32.577px`), cor `#834DFB`, zero glow | `scale(1.35)`, cor `#834DFB`, zero glow | `scale(1.25)` no `:active` / `:focus-visible`, cor `#834DFB`, zero glow |
| Pílula flutuante | Abaixo do ícone ativo (`9.6px` abaixo do dock) | Centralizada abaixo do dock (`10px` abaixo) | Centralizada abaixo do dock (`10px` abaixo), nunca corta nas bordas nem tampa a 2ª linha |

### Regras Críticas Mobile
- **Zero overflow horizontal:** `scrollWidth <= clientWidth` em `360px`, `390×844` e `768×1024`.
- **Safe areas e altura real:** `100dvh` com `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)`.
- **Telas baixas (`max-height: 620px`):** usar `display: flex; flex-direction: column; align-items: center; justify-content: center; gap: clamp(40px, 8dvh, 64px);` para impedir colisão entre a pílula e a headline.
- **Toque direto:** como todos os 9 ícones são links reais (`<a>`), o toque abre diretamente o perfil em nova aba com feedback imediato de cor (`#834DFB`) no `:active` (sem bloquear o usuário em dois toques).

---

## 5. Checklist Rápido de Implementação e Pontos de Atenção para o Ted

1. **Baixar o novo asset do avatar no Figma (`189:4490`):** salvar localmente em `public/assets/avatar-kim.png` (zero URLs `figma.com/api/mcp/asset/...` no código).
2. **Atualizar copy da headline e `<title>`:** `Portfólio em construção...` (substituindo `Portfólio em breve...`, conforme atualizado pelo Kim no node `187:4436`).
3. **Limpar tokens antigos em `src/styles/tokens.css`:** remover dependências de glow/neon no dock e na tooltip (`--color-tooltip-border` volta para `#414141`, `--color-tooltip-bg` para `#141414`).
4. **Sem frame mobile dedicado no Figma:** o layout mobile `5 + 4` e a quebra de `Portfólio em construção...` seguem o padrão minimalista do desktop e ficam registrados para validação final do Kim na prévia local.
