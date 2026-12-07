# Voice Screen (`/jarvis/voice`)

Voice command interface with animated wave, transcript, and suggestions.

## Layout
1. **Header** — back, title "Voz", status pill (escutando/standby)
2. **Main Card** — VoiceWave, title, hint, mic button
3. **Transcript Section** — mock dialogue bubbles
4. **Suggestions** — filter pills with sparkles icon

## VoiceWave
- 20 bars, varying heights
- `listening=true`: full height, pulse animation, `accent` color
- `listening=false`: 30% height, static, `fg-muted` color

## Mic Button States
| State | Background | Icon | Label |
|-------|------------|------|-------|
| Idle | `primary` | `mic-outline` | "Pressione para falar" |
| Listening | `danger` | `mic-off-outline` | "Ouvindo…" |

## Transcript Bubbles
| Speaker | Alignment | Background | Text |
|---------|-----------|------------|------|
| `user` | right | `primary` | `on-primary` |
| `assistant` | left | `surface` | `fg` |

## Suggestions
- Chips with `sparkles-outline` icon, `border-border bg-surface/60`

## Tokens
- Colors: `primary`, `on-primary`, `accent`, `danger`, `success`, `fg`, `fg-muted`, `fg-secondary`, `border`, `surface`, `bg`
- Typography: `body-sm`, `mono-sm`, `mono-xs`
- Radius: `2xl` cards, `full` mic button, `xl` bubbles
