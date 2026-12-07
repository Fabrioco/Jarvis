# MiniTerminalPreview

## Purpose
Compact preview of the last executed terminal command with status, timestamp, and navigation to full Terminal screen.

## Anatomy
```
┌─────────────────────────────────────────────────────────────┐
│ 🖥️  ÚLTIMO COMANDO  ● EXECUTANDO  2 min  ▶                 │
│ $ bun test --watch                                         │
└─────────────────────────────────────────────────────────────┘
```

## Slots
| Slot | Component | Description |
|------|-----------|-------------|
| `label` | `MonoText` + `Ionicons` | "ÚLTIMO COMANDO" + terminal icon |
| `status` | `Ionicons` + `MonoText` | Status icon + label (EXECUTANDO/SUCESSO/ERRO) |
| `time` | `MonoText` | Relative time (e.g., "há 2 min") |
| `command` | `MonoText` | Command with `$` prefix |
| `chevron` | `Ionicons` | Navigation affordance |

## Status Variants
| Status | Icon | Color | Label |
|--------|------|-------|-------|
| `running` | `pulse-outline` | `accent` | EXECUTANDO |
| `success` | `checkmark-circle-outline` | `success` | SUCESSO |
| `error` | `close-circle-outline` | `danger` | ERRO |

## States
| State | Visual |
|-------|--------|
| Default | `border-border bg-surface` |
| Pressed | Ripple `primary` |

## Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `preview` | `TerminalPreview` | Yes | Preview data |
| `onPress` | `() => void` | Yes | Navigation handler |

## Accessibility
- Role: `button`
- Label: "Ver terminal: {command}"
- Touch target: Full card (48px min height)

## Tokens Used
- Colors: `accent`, `success`, `danger`, `fg`, `fg-muted`, `border`, `surface`
- Typography: `mono-sm`, `mono-xs`, `body-sm`, `label-md`
- Spacing: `space-sm`, `space-md`, `gutter`
- Border Radius: `xl` (12px)
- Motion: None (static preview)

## Implementation Notes
- `flex-1 min-w-0` for command truncation
- Command uses `MonoText` with `text-fg` and `$` prefix
- Status dot uses `Ionicons` with semantic color
- Time uses `mono-xs` with `fg-muted`