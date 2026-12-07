# RecentSessions Component

List of recent sessions with status indicator dot (active, done, failed), project badge, and timestamp.

## Properties
- Consumes `MOCK_SESSIONS` from `@/lib/mock-data`.
- Supports filtering by status (`all`, `ativa`, `concluída`, `falhou`).

## Tokens & Styling
- Background: `bg-surface` (`#FFFFFF` light, `#18181B` dark)
- Border: `border-border` (`#E4E4E7` light, `#27272A` dark)
- Radius: `rounded-2xl` (16px)
- Status colors: `success` (active), `accent` (done), `danger` (failed).
