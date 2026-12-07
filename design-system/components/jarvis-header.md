# JarvisHeader

## Purpose
Top app bar with JARVIS branding, system status indicator, and settings access.

## Anatomy
```
┌─────────────────────────────────────────────────────────────┐
│  ╭───╮  JARVIS  v1.0    Central de Comando  │ SDK.58   ● ONLINE  ⚙️ │
│  │ J │                                     │                │
│  ╰───╯                                     │                │
└─────────────────────────────────────────────────────────────┘
```

## Slots
| Slot | Component | Description |
|------|-----------|-------------|
| `sigil` | `View` + `Text` | "J" in rounded square |
| `title` | `Text` | "JARVIS" with tracking |
| `version` | `MonoText` | "v1.0" in pill |
| `subtitle` | `MonoText` | "Central de Comando" |
| `sdk` | `MonoText` | "SDK.58" |
| `status` | `PulseDot` + `MonoText` | Green pulse + "ONLINE" |
| `settings` | `Pressable` + `Ionicons` | Gear icon |

## States
| Element | State | Visual |
|---------|-------|--------|
| Settings btn | Default | `border-border bg-surface/70` |
| Settings btn | Pressed | Ripple `primary` |
| Status pulse | Always | `success` color, 4px |
| Sigil | Static | `border-border` + `text-fg` "J" |

## Variants
- Default: Full header with all elements

## Props
| Prop | Type | Description |
|------|------|-------------|
| (none) | — | Uses `useRouter`, `useTheme` internally |

## Accessibility
- Settings: `role="button"`, `label="Abrir configurações"`, `hitSlop={6}`
- Status: `role="status"`, "ONLINE" text
- Touch targets: 36px minimum (settings), 32px (status pill)

## Tokens Used
- Colors: `fg`, `fg-muted`, `fg-secondary`, `border`, `surface`, `success`, `primary`, `accent`
- Typography: `label-md`, `mono-xs`, `body-sm`, `headline-md`
- Spacing: `space-sm`, `space-md`, `gutter`
- Border Radius: `full` (settings), `xl` (sigil), `full` (status pill)
- Motion: None (static)

## Implementation Notes
- `px-4 py-3` padding
- Sigil: `h-9 w-9` with inner `h-8 w-8 rounded-lg border-border` + centered "J"
- Version pill: `rounded border border-border px-1 py-px`
- Status pill: `rounded-full border border-border bg-surface/70 py-1 pl-1 pr-2`
- Settings: `h-9 w-9 rounded-xl border border-border bg-surface/70`