# Diseño de la app

Cada app tiene su propio diseño y se define acá. No se impone uno común, y el agente no toca la
estética sin que el owner lo pida. Todo lo de abajo está verificado en el código; lo que no, va
en «A confirmar por el owner».

## Material You

**Material You: no.** Diseño propio inspirado en Material You: el tema sale de `@material/material-color-utilities` (`ThemeContext`), con una cuadrícula bento, pero no se siguen las recomendaciones de la skill `material-you` (no se instala).

- **no**: manda el diseño propio de este repo, descrito abajo. La skill no se instala.

## Línea de diseño

Portfolio personal con tokens de color de Material 3 generados desde una semilla (por defecto «Guarnold Blue», `#3b82f6`) y componentes propios, entre ellos una cuadrícula bento (`src/components/BentoGrid.tsx`, usada en `src/pages/Projects.tsx`). El CV (`src/cv/`) tiene sus propios estilos (`src/cv/cv.css`).

## Tema y plataforma

| Aspecto | Decisión |
|---|---|
| Modo claro / oscuro | Ambos, con selector (`FloatingThemeToggle`). Por defecto claro: el oscuro solo se activa si `localStorage.theme_mode` es `dark`. El usuario también elige la semilla (`localStorage.theme_seed`). |
| Mobile o desktop primero | Responsivo con breakpoints de Tailwind (por ejemplo, la barra de navegación pasa a menú desplegable bajo `md`). |
| Paleta y tokens | `src/context/ThemeContext.tsx` genera el esquema M3 con `themeFromSourceColor` y lo escribe como variables CSS `--md-sys-color-*` en `<html>`. `tailwind.config.js` las expone como colores (`primary`, `surface`, `on-surface`, `outline`…). Fuente: Inter, con Roboto de respaldo. `src/theme.ts` define otros valores de color (fondo `#0F172A`, acentos), pero ningún archivo lo importa. |
| Librería de componentes | Propia, con Tailwind compilado (no CDN) y `cn()` (`clsx` + `tailwind-merge`); iconos de `lucide-react`. Sin shadcn. |
| Navegación | Barra superior (`Navbar`) con enlaces del portfolio y menú desplegable en pantallas chicas; `react-router-dom` (`BrowserRouter`). |

## Reglas propias

- Lo de diseño, UI y UX del portfolio (paleta, tokens, estética, mobile/desktop) lo decide el owner y no se fija acá.
- El portfolio no usa variantes `dark:` de Tailwind: su tema oscuro son las variables `--md-sys-*` del `ThemeContext`; la clase `dark` solo la usa la vista previa del CV (`darkMode: 'class'` en `tailwind.config.js`).

## A confirmar por el owner

- Si `src/theme.ts` (otra paleta de colores que nadie importa) debe seguir existiendo.
- Si el modo claro por defecto es lo que se quiere, o debería seguir al sistema.
