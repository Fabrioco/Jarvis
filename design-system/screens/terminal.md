# Terminal Screen (`/jarvis/terminal`)

Full terminal emulator with command history, colored output, and input line.

## Layout
1. **Header Bar** — "jarvis@local", status dot, "mock"
2. **ScrollView** — terminal lines (monospace)
3. **Input Bar** — text field + send button

## Line Styling
| Kind | Color Token | Prefix |
|-------|-------------|--------|
| `command` | `success` | `$` |
| `output` | `fg-secondary` | — |
| `success` | `success` | — |
| `error` | `danger` | — |
| `muted` | `fg-muted` | — |

## Input Bar
- Text field: `border-border bg-transparent`, `fg` text
- Send button: `primary` background, `on-primary` icon

## Tokens
- Colors: `success`, `fg-secondary`, `danger`, `fg-muted`, `fg`, `border`, `surface`, `bg`, `primary`, `on-primary`
- Typography: `mono-sm`, `mono-md`
- Radius: `xl` input, `xl` send button
