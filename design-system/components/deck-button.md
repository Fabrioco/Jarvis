# DeckButton

## Purpose
Large square action tile for the Stream Deck grid (2×2). Displays icon, label, description, index number, and optional micro-badge.

## Anatomy
```
┌────────────────────────────────────────────┐
│  💬                    01  ●                │
│                                            │
│  CONVERSAR                                 │
│  Chat com o OpenCode                       │
│                         ┘                  │
└────────────────────────────────────────────┘
```

## Slots
| Slot | Component | Description |
|------|-----------|-------------|
| `iconWrapper` | `View` + `Ionicons` | Circular icon container with accent border |
| `index` | `MonoText` | Two-digit index (01, 02, 03, 04) |
| `accentDot` | `View` | Small colored dot matching accent |
| `badge` | `Badge` | Optional micro-badge (pulse/count/recording) |
| `id` | `Text` | Uppercase ID (CHAT, TERMINAL, VOICE, SETTINGS) |
| `description` | `Text` | Short description |

## Button Configurations
| ID | Label | Description | Icon | Accent |
|----|-------|-------------|------|--------|
| `chat` | Conversar | Chat com o OpenCode | `chatbubble-ellipses-outline` | `accent` |
| `terminal` | Terminal | Sessão local | `terminal-outline` | `fg` |
| `voice` | Voz | Comandos falados | `mic-outline` | `success` |
| `settings` | Ajustes | Conexão e modelo | `settings-outline` | `fg-muted` |

## States
| State | Border | Background | Scale |
|-------|--------|------------|-------|
| Default | `border` | `surface` | 1.0 |
| Pressed | `accent/50` | `accent/08` | 0.96 |
| Focused | `accent/50` | `surface` | 1.0 |
| Disabled | `border/50` | `surface/50` | 1.0 |

## Badge Variants
| Type | Visual | Use Case |
|------|--------|----------|
| `pulse` | `PulseDot` (5px) | Active session (Terminal) |
| `count` | Pill with number | Unread messages (Chat) |
| `recording` | `PulseDot` + "REC" | Voice recording (Voice) |
| `none` | Hidden | No status (Settings) |

## Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `button` | `JarvisDeckButton` | Yes | Button config |
| `accent` | `string` | Yes | Resolved hex color |
| `index` | `number` | Yes | Grid index (0-3) |
| `onPress` | `(id) => void` | Yes | Press handler |
| `badge` | `BadgeProps` | No | Micro-badge config |

## Accessibility
- Role: `button`
- Label: "{label}. {description}"
- Hint: "Abre a tela correspondente"
- Touch target: 124px minimum height
- Press animation: `withSpring(0.96, {damping: 16, stiffness: 260})`
- Respects `prefers-reduced-motion` + app preference

## Tokens Used
- Colors: `fg`, `fg-secondary`, `fg-muted`, `border`, `surface`, `accent`, `success`, `danger`
- Typography: `mono-xs`, `mono-sm`, `label-md`, `body-sm`
- Spacing: `space-sm`, `space-md`, `gutter`
- Border Radius: `2xl` (16px) card, `xl` (12px) icon wrapper
- Motion: `press` spring, `fast` duration

## Implementation Notes
- `min-h-[124px]` ensures consistent height
- `overflow-hidden` clips pressed state
- Absolute corner accent: `bottom-2.5 right-2.5 h-2 w-2 border-b border-r`
- Icon wrapper: `h-10 w-10 rounded-xl` with `alpha(accent, 0.08-0.15)` bg