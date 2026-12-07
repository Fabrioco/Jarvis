# Settings Screen (`/jarvis/settings`)

Configuration panel with theme toggle, animation toggle, and mock connection details.

## Layout
1. **Header** — back, title "Ajustes", "mock" badge
2. **Aparência Section** — Theme picker (Claro/Escuro toggle)
3. **Animações Section** — "Reduzir animações" toggle
4. **Configuração do Jarvis Section** — Mock connection cards
5. **Footer Note** — Mock disclaimer

## Theme Picker
- Toggle switch: Claro (left) / Escuro (right)
- Tracks `useTheme()` preference: `light` | `dark` | `system`
- Switch colors: `border` (off) / `primary` (on), thumb `on-primary`

## Animation Toggle
- Switch: "Reduzir animações"
- Updates `usePreferences().reduceAnimations`
- When on: only fades, no transforms/springs

## Config Cards
| Item | Icon | Badge | Tone |
|------|------|-------|------|
| Gateway OmniRoute | `server-outline` | online | `success` |
| Modelo padrão | `sparkles-outline` | omniroute/free | `accent` |
| Token local | `key-outline` | válido | `success` |
| Voz | `mic-outline` | mock | `muted` |
| Versão | `information-circle-outline` | skeleton | `muted` |

## Badge Tones
| Tone | Border | Background | Text |
|------|--------|------------|------|
| `success` | `success/40` | `success/10` | `success` |
| `accent` | `accent/40` | `accent/10` | `accent` |
| `danger` | `danger/40` | `danger/10` | `danger` |
| `muted` | `fg-muted/30` | `fg-muted/10` | `fg-muted` |

## Tokens
- Colors: `primary`, `on-primary`, `accent`, `success`, `danger`, `fg`, `fg-muted`, `fg-secondary`, `border`, `surface`, `bg`
- Typography: `label-md`, `mono-xs`, `body-sm`
- Radius: `xl` cards, `full` switches
