# Stream Deck Pattern

2×2 grid of large action tiles with consistent structure and optional micro-badges.

## Grid Structure
```
┌─────────────┬─────────────┐
│  Tile 01    │  Tile 02    │
│  (chat)     │  (terminal) │
├─────────────┼─────────────┤
│  Tile 03    │  Tile 04    │
│  (voice)    │  (settings) │
└─────────────┴─────────────┘
```

## Tile Spec
| Property | Value |
|----------|-------|
| Min height | 124px |
| Border radius | 16px (`2xl`) |
| Padding | 14px (`3.5`) |
| Gap between tiles | 12px (`gap-3`) |
| Gap between rows | 12px (`gap-3`) |

## Visual Hierarchy
1. **Icon wrapper** — top-left, 40px circle, accent border
2. **Index** — top-right, 2-digit mono
3. **Badge** — below index (optional)
4. **ID** — bottom-left, uppercase, semibold
5. **Description** — below ID, secondary text
6. **Corner accent** — bottom-right, 8px L-shape

## Micro-badges
| Badge | Trigger | Color |
|-------|---------|-------|
| `count` (pill) | Unread messages | Button's accent |
| `pulse` | Active session | Button's accent |
| `recording` | Voice active | Button's accent |
| `none` | — | — |

## Responsive
- 2 columns fixed (mobile portrait)
- Each tile `flex-1` = 50% width minus gap

## Tokens
- Colors: Per-button accent + `fg`, `fg-secondary`, `fg-muted`, `border`, `surface`
- Typography: `mono-xs`, `label-md`, `body-sm`, `mono-sm`
- Radius: `2xl` tile, `xl` icon wrapper, `full` badge pill
- Motion: Press scale 0.96 (spring `press`), stagger 40ms
