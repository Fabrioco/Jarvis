# VoiceWave Component

Animated audio visualization bars for voice screen.

## Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `listening` | `boolean` | `false` | Animates bars when true |

## Animation
- 20 bars with varying heights
- When `listening`: full height + pulse animation
- When idle: 30% height, static

## Tokens
- Colors: `accent` (listening), `fg-muted` (idle)
- Spacing: `gap-1.5`
- Radius: `full`
