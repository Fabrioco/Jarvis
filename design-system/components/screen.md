# Screen Component

Base screen wrapper handling safe area insets and background.

## Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `top` | `boolean` | `true` | Apply top safe area inset |
| `bottom` | `boolean` | `true` | Apply bottom safe area inset |
| `className` | `string` | — | Additional classes |

## Usage
```tsx
<Screen className="bg-bg">
  <Content />
</Screen>
```

## Tokens
- Background: `bg-bg` (CSS var `--color-bg`)
