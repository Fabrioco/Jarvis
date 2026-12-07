# JarvisCore

## Purpose
Animated visual centerpiece representing the JARVIS core system status. Decorative, non-interactive — communicates "system alive" through continuous subtle motion.

## Anatomy
```
        ╭────────────────────────────╮
        │  ┌──────────────────────┐  │
        │  │  ●  ●  ●  ●  ●  ●    │  │ ◄ Particles orbit
        │  │    ┌────────────┐    │  │
        │  │    │   CORE // 01 │    │ ◄ Tick marks (60)
        │  │    │  J.A.R.V.I.S │    │ ◄ Rotating rings
        │  │    │  ● Sistema   │    │ ◄ Radar sweep
        │  │    │   Ativo      │    │ ◄ Breathing glow
        │  │    └────────────┘    │  │
        │  └──────────────────────┘  │
        │        ║  ║  ║  ║         │ ◄ Base connectors
        └────────────────────────────╘
```

## Visual Layers (back to front)
1. **Ambient glow** — radial gradient, breathes with core
2. **Outer ring** — subtle border (border/50)
3. **Accent ring** — accent/7, rotates
4. **Secondary ring** — fg/9, counter-rotates
5. **Tick marks** — 60 marks, major every 5°
6. **Rotating arcs** — 3 arcs (accent, fg, success) independent speeds
7. **Radar sweep** — line from center, fades outward
8. **Energy pulses** — 2 expanding rings (accent/40, fg/30)
9. **Core disc** — surface bg, breathing scale + glow
10. **Core content** — "CORE // 01", "J.A.R.V.I.S", status indicator
11. **Orbit particles** — 3 particles on 3 orbits
12. **Cardinal markers** — N/S/E/W dots
13. **Corner telemetry** — CORE.01, SYNC 99.8%, ORBIT 07, MOCK
14. **Base connector** — line + diamond + line to status panel

## Animation Spec
| Layer | Animation | Duration | Easing | Loop |
|-------|-----------|----------|--------|------|
| Arc A | Rotate 360° | 26000ms | Linear | ∞ |
| Arc B | Rotate -360° | 36000ms | Linear | ∞ |
| Arc C | Rotate 360° | 54000ms | Linear | ∞ |
| Radar | Rotate 360° | 14000ms | Linear | ∞ |
| Breathing | Scale 1.0 → 1.014 | 3600ms | In-out quad | ∞ (yoyo) |
| Orbit | Progress 0→1 | 22000ms | Linear | ∞ |
| Pulse A | Scale 0.9→1.02, fade | 4200ms | Out cubic | ∞ |
| Pulse B | Delay 2100ms, same | 4200ms | Out cubic | ∞ |

## States
| State | Behavior |
|-------|----------|
| Normal | All animations running |
| Reduced Motion | All values = 0, static render |
| Accessibility | `accessibilityRole="image"`, label: "Núcleo do JARVIS, sistema ativo" |

## Tokens Used
- Colors: `accent`, `fg`, `success`, `border`, `surface`, `bg`, `fg-muted`
- Spacing: Calculated from container width (responsive)
- Border Radius: `full` for circles, proportional for rings
- Motion: `soft` spring (not used directly), custom durations above
- Responsive: `width * 0.76`, clamped 252–314px

## Implementation Notes
- Size: `min(max(width * 0.76, 252), 314)` — responsive square
- All colors use `SEMANTIC_HEX[mode]` resolved hex
- `withRepeat(..., -1, false)` for infinite loops
- `withTiming` for linear, `withSpring` not used (linear only)
- Static when `useReducedMotion()` or app preference = true