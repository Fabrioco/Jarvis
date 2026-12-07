# BottomNav

## Purpose
Fixed bottom navigation bar with 4 primary destinations: Conversar, Terminal, Voz, Ajustes.

## Anatomy
```
┌─────────────────────────────────────────────────────────────┐
│   💬 Conversar    🖥️ Terminal    🎤 Voz    ⚙️ Ajustes       │
└─────────────────────────────────────────────────────────────┘
```

## Slots
| Slot | Component | Description |
|------|-----------|-------------|
| `tabs` | `Pressable` × 4 | Each tab: icon + label |
| `activeIndicator` | Visual | Background + text color change |

## Tabs
| Key | Label | Icon | Route |
|-----|-------|------|-------|
| `chat` | Conversar | `chatbubble-ellipses-outline` | `/jarvis/chat` |
| `terminal` | Terminal | `terminal-outline` | `/jarvis/terminal` |
| `voice` | Voz | `mic-outline` | `/jarvis/voice` |
| `settings` | Ajustes | `settings-outline` | `/jarvis/settings` |

## States
| State | Icon Color | Label Color | Background |
|-------|------------|-------------|------------|
| Active | `fg` | `fg` | `surface` + `border` |
| Inactive | `fg-secondary` | `fg-secondary` | Transparent |

## Variants
- Default: 4 tabs, equal width

## Props
| Prop | Type | Description |
|------|------|-------------|
| `pathname` | `string` | Current route (from `usePathname`) |

## Accessibility
- Role: `button` each tab
- Label: Tab label
- Selected state: `aria-selected` on active
- Touch target: 48px minimum (icon + label area)
- Position: Fixed bottom, `z-50`

## Tokens Used
- Colors: `fg`, `fg-secondary`, `fg-muted`, `border`, `surface`, `bg`
- Typography: `label-md`, `mono-sm`
- Spacing: `space-sm`, `space-md`, `gutter`
- Border Radius: `xl` (12px)
- Motion: None (static)

## Implementation Notes
- Fixed position: `absolute bottom-0 left-0 right-0`
- Safe area handled by parent `Screen` component
- Active detection: exact route match + `/jarvis` for chat