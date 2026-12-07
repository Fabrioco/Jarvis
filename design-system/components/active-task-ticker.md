# ActiveTaskTicker

## Purpose
Displays the currently running task with live status indicator, title, project, elapsed time, and running command. Acts as a quick link to the task's detail screen (Terminal/Chat).

## Anatomy
```
┌─────────────────────────────────────────────────────────────┐
│ LIVE ● EXECUTANDO                    Corrigir validação... │
│ FilaDoDia · 3m 42s                                        ▶  │
│ $ bun test --watch                                         │
└─────────────────────────────────────────────────────────────┘
```

## Slots
| Slot | Component | Description |
|------|-----------|-------------|
| `liveBadge` | `MonoText` + `Ionicons` | "LIVE" label + terminal icon |
| `statusIndicator` | `PulseDot` + `MonoText` | Pulsing dot + status label (EXECUTANDO/CONCLUÍDO/ERRO) |
| `title` | `Text` | Task title (truncated) |
| `meta` | `MonoText` | Project · elapsed time |
| `command` | `MonoText` | Running command in accent color |
| `chevron` | `Ionicons` | Navigation affordance |

## States
| State | Status Label | Pulse Color | Background |
|-------|--------------|-------------|------------|
| `running` | EXECUTANDO | `accent` | `accent/12` on command |
| `success` | CONCLUÍDO | `success` | — |
| `error` | ERRO | `danger` | — |

## Variants
| Variant | Description |
|---------|-------------|
| Default | Full card with all slots |
| Compact | Title + status only (for dense layouts) |

## Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `task` | `ActiveTask` | required | Task data object |
| `onPress` | `() => void` | required | Navigation handler |

## Accessibility
- Role: `button`
- Label: "Ver detalhes da tarefa: {title}"
- Touch target: 48px minimum (full card)
- Respects `prefers-reduced-motion` — pulse dot becomes static

## Tokens Used
- Colors: `accent`, `success`, `danger`, `fg`, `fg-muted`, `border`, `surface`
- Typography: `mono-sm`, `mono-xs`, `body-sm`, `label-md`
- Spacing: `space-md`, `space-lg`, `gutter`
- Border Radius: `xl` (16px)
- Motion: `fast` (150ms) for press, `base` (220ms) for pulse

## Implementation Notes
- Uses `SEMANTIC_HEX[mode]` for hex colors in `Ionicons` and `PulseDot`
- Pressable with `android_ripple` using `primary`
- Container: `rounded-xl border border-border bg-surface`