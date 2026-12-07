# SessionFilters Component

Horizontal filter pills for session list.

## Filters
| Key | Label |
|-----|-------|
| `all` | Todas |
| `ativa` | Ativas |
| `concluída` | Concluídas |
| `falhou` | Falhas |

## States
| State | Background | Text Color | Border |
|-------|------------|------------|--------|
| Active | `primary` | `on-primary` | none |
| Inactive | transparent | `fg-secondary` | `border` |

## Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `onFilterChange` | `(filter) => void` | Yes | Callback |

## Tokens
- Colors: `primary`, `on-primary`, `fg-secondary`, `border`
- Typography: `label-md`
- Radius: `full`
- Spacing: `space-sm`
