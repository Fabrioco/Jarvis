# Home Screen (`/jarvis`)

Main dashboard — stream deck, status, active task, terminal preview, recent sessions.

## Layout (top to bottom)
1. **JarvisHeader** — branding, status, settings
2. **SystemStatus** — gateway, modelo, latência (3 columns)
3. **ActiveTaskTicker** — live running task with command preview
4. **MiniTerminalPreview** — last executed command
5. **SectionLabel** — "Ações Rápidas" / "Deck // 04"
6. **Stream Deck 2×2** — Conversar, Terminal, Voz, Ajustes (with micro-badges)
7. **SectionLabel** — "Sessões Recentes" / "Log // 03"
8. **SessionFilters** — Todas / Ativas / Concluídas / Falhas
9. **RecentSessions** — filtered list with status badges
10. **Footer** — "Interface Minimalista · Dados Simulados"
11. **BottomNav** — fixed 4-tab navigation

## Spacing & Hierarchy
- `mt-6` between SystemStatus and ActiveTaskTicker
- `mt-3` between ActiveTaskTicker and MiniTerminalPreview
- `mt-3` before "Ações Rápidas"
- `gap-3` between deck rows
- `mt-8` before footer divider

## Micro-badges on Deck
| Button | Badge | Meaning |
|--------|-------|---------|
| Conversar | `count: 3` | Unread messages |
| Terminal | `pulse` | Active session |
| Voz | `recording` | Listening mode |
| Ajustes | `none` | — |

## Tokens
- All colors via semantic tokens (`fg`, `fg-muted`, `accent`, `success`, `danger`, `border`, `surface`, `bg`)
- Typography: Inter + JetBrains Mono per scale
- Motion: FadeIn staggered (STAGGER=40ms), respects reduced motion
