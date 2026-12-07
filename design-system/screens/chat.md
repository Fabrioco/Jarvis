# Chat Screen (`/jarvis/chat`)

Conversation view with message bubbles, simulated typing indicator, and message input.

## Layout
1. **Header** — back, title "Conversa", status badge, message count
2. **ScrollView** — message list (bottom-anchored)
3. **Typing Indicator** — "Jarvis está digitando…" (when simulating)
4. **MessageInput** — text field + send/mic button

## Message Bubbles
| Role | Alignment | Background | Text Color | Radius |
|------|-----------|------------|------------|--------|
| `user` | right | `primary` | `on-primary` | `rounded-2xl` + `rounded-br-md` |
| `assistant` | left | `surface` | `fg` | `rounded-2xl` + `rounded-bl-md` |
| `tool` | left | `surface/60` | `fg-muted` | `rounded-lg` |

## MessageInput States
| State | Button | Icon | Disabled |
|-------|--------|------|----------|
| Default | `primary` | `send-outline` | No |
| Sending | `primary` | `reload-circle` | Yes |
| Listening | `danger` | `mic-off-outline` | No |

## Tokens
- Colors: `primary`, `on-primary`, `surface`, `fg`, `fg-muted`, `accent`, `danger`, `border`
- Typography: `body-sm`, `mono-sm`, `mono-xs`
- Radius: `2xl` bubbles, `xl` input, `full` buttons
