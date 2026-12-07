# TerminalWindow Component

Terminal UI with command input, colored output lines, and prompt.

## Line Kinds
| Kind | Color | Prefix |
|------|-------|--------|
| `command` | `success` | `$` |
| `output` | `fg-secondary` | — |
| `success` | `success` | — |
| `error` | `danger` | — |
| `muted` | `fg-muted` | — |

## Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `lines` | `TerminalLine[]` | Yes | Terminal lines |
| `onSend` | `(text) => void` | Yes | Command handler |
| `placeholder` | `string` | No | Input placeholder |

## Tokens
- Colors: `success`, `fg-secondary`, `danger`, `fg-muted`, `fg`, `border`, `surface`, `bg`
- Typography: `mono-sm`, `mono-md`
- Radius: `xl`
- Spacing: `space-md`
