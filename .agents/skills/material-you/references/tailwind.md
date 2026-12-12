# Tailwind (v3)

Mapeo de los tokens a clases. Los nombres de clase son los mismos en todas las apps con Tailwind:
`bg-primary text-primary-foreground`, `bg-secondary-container text-secondary-on-container`,
`bg-surface-base`, `bg-surface-container-high`, `text-on-surface-variant`, `border-outline-variant`,
`text-m3-title-md`, `rounded-md` (8), `shadow-m3-3`, `duration-m3-short ease-m3-standard`.

```ts
import type { Config } from 'tailwindcss'

/** Rol con contenedor → DEFAULT, foreground (on), container, on-container. */
const rol = (n: string) => ({
  DEFAULT: `hsl(var(--md-${n}) / <alpha-value>)`,
  foreground: `hsl(var(--md-on-${n}) / <alpha-value>)`,
  container: `hsl(var(--md-${n}-container) / <alpha-value>)`,
  'on-container': `hsl(var(--md-on-${n}-container) / <alpha-value>)`,
})
const c = (n: string) => `hsl(var(--md-${n}) / <alpha-value>)`

// Estados estándar + los custom de tema-m3.json.
const ESTADOS = ['info', 'exito', 'advertencia', 'neutro']

const tipo = (size: string, lh: string, ls: string, w: string) =>
  [size, { lineHeight: lh, letterSpacing: ls, fontWeight: w }] as [string, object]

export default {
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        primary: rol('primary'),
        secondary: rol('secondary'),
        tertiary: rol('tertiary'),
        error: rol('error'),
        estado: Object.fromEntries(ESTADOS.map((e) => [e, rol(e)])),
        surface: {
          base: c('surface'),
          dim: c('surface-dim'),
          bright: c('surface-bright'),
          variant: c('surface-variant'),
          'container-lowest': c('surface-container-lowest'),
          'container-low': c('surface-container-low'),
          container: c('surface-container'),
          'container-high': c('surface-container-high'),
          'container-highest': c('surface-container-highest'),
        },
        'on-surface': { DEFAULT: c('on-surface'), variant: c('on-surface-variant') },
        outline: { DEFAULT: c('outline'), variant: c('outline-variant') },
        inverse: {
          surface: c('inverse-surface'),
          'on-surface': c('inverse-on-surface'),
          primary: c('inverse-primary'),
        },
        scrim: c('scrim'),
        ring: c('primary'),
      },
      borderRadius: {
        none: '0px',
        xs: 'var(--md-shape-xs)',
        DEFAULT: 'var(--md-shape-xs)',
        sm: 'var(--md-shape-xs)',
        md: 'var(--md-shape-sm)',
        lg: 'var(--md-shape-md)',
        xl: 'var(--md-shape-lg)',
        '2xl': 'var(--md-shape-xl)',
        full: '9999px',
      },
      fontFamily: { sans: ['var(--md-font)'], mono: ['var(--md-font-mono)'] },
      fontSize: {
        'm3-display-lg': tipo('3.5625rem', '4rem', '-0.25px', '400'),
        'm3-display-md': tipo('2.8125rem', '3.25rem', '0', '400'),
        'm3-display-sm': tipo('2.25rem', '2.75rem', '0', '400'),
        'm3-headline-lg': tipo('2rem', '2.5rem', '0', '400'),
        'm3-headline-md': tipo('1.75rem', '2.25rem', '0', '400'),
        'm3-headline-sm': tipo('1.5rem', '2rem', '0', '400'),
        'm3-title-lg': tipo('1.375rem', '1.75rem', '0', '400'),
        'm3-title-md': tipo('1rem', '1.5rem', '0.15px', '500'),
        'm3-title-sm': tipo('0.875rem', '1.25rem', '0.1px', '500'),
        'm3-body-lg': tipo('1rem', '1.5rem', '0.5px', '400'),
        'm3-body-md': tipo('0.875rem', '1.25rem', '0.25px', '400'),
        'm3-body-sm': tipo('0.75rem', '1rem', '0.4px', '400'),
        'm3-label-lg': tipo('0.875rem', '1.25rem', '0.1px', '500'),
        'm3-label-md': tipo('0.75rem', '1rem', '0.5px', '500'),
        'm3-label-sm': tipo('0.6875rem', '1rem', '0.5px', '500'),
      },
      boxShadow: {
        'm3-1': 'var(--md-elevation-1)',
        'm3-2': 'var(--md-elevation-2)',
        'm3-3': 'var(--md-elevation-3)',
        'm3-4': 'var(--md-elevation-4)',
        'm3-5': 'var(--md-elevation-5)',
      },
      transitionTimingFunction: {
        'm3-standard': 'var(--md-ease-standard)',
        'm3-emphasized': 'var(--md-ease-emphasized)',
        'm3-emphasized-decelerate': 'var(--md-ease-emphasized-decelerate)',
        'm3-emphasized-accelerate': 'var(--md-ease-emphasized-accelerate)',
      },
      transitionDuration: {
        'm3-short': 'var(--md-duration-short)',
        'm3-medium': 'var(--md-duration-medium)',
        'm3-long': 'var(--md-duration-long)',
      },
    },
  },
} satisfies Partial<Config>
```

## Notas

- `rounded-md` = 8 y `rounded-lg` = 12 a propósito: los nombres de Tailwind se remapean a la escala
  MD3 para que el código viejo y el nuevo hablen el mismo idioma. En código nuevo, `rounded-lg` para
  cards y `rounded-2xl` para diálogos.
- `bg-surface` a secas no existe: el fondo de página es `bg-surface-base`.
- Un repo con shadcn conserva su API (`variant`, `size`) y reescribe solo las clases de cada primitiva
  según `componentes.md`. Los alias de shadcn (`bg-card`, `text-muted-foreground`) se retiran: en código
  nuevo no se usan.
- Prohibir colores crudos con lint, por ejemplo con `no-restricted-syntax` sobre literales que
  coincidan con `/(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/`.
