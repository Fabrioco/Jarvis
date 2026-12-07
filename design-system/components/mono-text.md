# MonoText

## Purpose
Technical text component using platform-appropriate monospace font (JetBrains Mono on web, Menlo on iOS, monospace on Android).

## Usage
```tsx
<MonoText className="text-fg-muted">timestamp</MonoText>
<MonoText className="text-accent">$ bun test</MonoText>
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| `className` | `string` | NativeWind classes (color, size, etc.) |
| `style` | `ViewStyle` | Inline styles (for dynamic colors) |
| `children` | `ReactNode` | Text content |
| `...TextProps` | — | All `Text` props spread |

## Font Stack
| Platform | Font |
|----------|------|
| iOS | Menlo |
| Android | monospace |
| Web | JetBrains Mono (via `@expo-google-fonts/jetbrains-mono`) |
| Fallback | monospace |

## Variants (via className)
| Size Class | Font Size | Line Height | Weight | Use Case |
|------------|-----------|-------------|--------|----------|
| `mono-xs` | 11px | 16px | 500 | Badge labels, codes |
| `mono-sm` | 13px | 18px | 400 | Timestamps, metadata |
| `mono-md` | 14px | 20px | 400 | Commands, paths |
| Default | 13px | 18px | 400 | General mono |

## Implementation
```tsx
const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
}) ?? 'monospace';

export function MonoText({ className, style, ...props }) {
  return (
    <Text {...props} className={className} style={[{ fontFamily: MONO_FONT }, style]} />
  );
}
```

## Tokens Used
- Typography: `mono-xs`, `mono-sm`, `mono-md`, `font-mono`
- Colors: Via `className` (`text-fg`, `text-fg-muted`, `text-accent`, etc.)

## Notes
- Accepts `className` for NativeWind styling
- Accepts `style` for dynamic colors (e.g., `style={{ color: hex.accent }}`)
- Spreads all other `Text` props (`numberOfLines`, `onPress`, etc.)