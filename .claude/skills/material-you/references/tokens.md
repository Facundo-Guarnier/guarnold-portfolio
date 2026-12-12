# Tokens

Dos archivos los definen: `tema-m3.css` (color, generado) y `fundaciones-m3.css` (todo lo demás).
Cada rol de color existe en dos formas con el mismo nombre en todas las apps:

| Variable | Formato | Uso |
|---|---|---|
| `--md-<rol>` | canales HSL sueltos `H S% L%` | Tailwind y opacidades: `hsl(var(--md-primary) / 0.12)` |
| `--md-sys-color-<rol>` | color listo | CSS a mano: `color: var(--md-sys-color-on-surface)` |

## Configuración del generador: `colorScheme`

`tema-m3.json` acepta la clave opcional `"colorScheme": true | false` (default `true`). Con `true` el CSS
generado declara `color-scheme: light` / `dark` junto a cada modo, y por eso los controles nativos (slider,
checkbox, select), las scrollbars y el autocompletado del navegador siguen el tema de la app. Respeta los tres
modos de `"oscuro"` (`clase`, `media`, `ambos`). Con `false` no se emite ninguna declaración `color-scheme`.

Apagarla es una **excepción**: solo si la app ya estiliza esos controles a mano y el `color-scheme` del
navegador los cambiaría sin querer. Sin ese motivo, dejar el default.

## Color: qué rol para qué

| Necesito... | Fondo | Contenido |
|---|---|---|
| Acción principal, la más importante de la pantalla (FAB, botón filled) | `primary` | `on-primary` |
| Algo destacado pero no la acción principal (botón tonal, chip seleccionado, ítem activo de navegación) | `secondary-container` | `on-secondary-container` |
| Destacar con fuerza un elemento propio de la app (avatar, insignia de sección) | `primary-container` | `on-primary-container` |
| Acento de contraste, poco frecuente (una categoría distinta, un dato complementario) | `tertiary-container` | `on-tertiary-container` |
| Error, acción destructiva | `error` / `error-container` | `on-error` / `on-error-container` |
| Estado de un ítem (info, éxito, advertencia, neutro y custom) | `<estado>-container` | `on-<estado>-container` |
| Fondo de la página | `surface` | `on-surface` |
| Texto secundario, íconos inactivos, placeholder | — | `on-surface-variant` |
| Borde de un campo, botón outlined | — | `outline` |
| Divisores, borde decorativo de card outlined | — | `outline-variant` |
| Snackbar, tooltip plain | `inverse-surface` | `inverse-on-surface` (acción: `inverse-primary`) |
| Velo detrás de un diálogo o sheet modal | `scrim` al 32 % | — |

Nunca usar `primary` como color de texto corrido. Va en links, íconos activos, indicadores y
etiquetas de botones text/outlined.

## Superficies: la escalera de tonos

`surface-container-lowest` → `low` → `container` → `high` → `highest`. Cada contenedor se apoya en uno
**más bajo** que él. Asignación fija, igual en todas las apps:

| Elemento | Superficie |
|---|---|
| Fondo de la página, top app bar sin scroll, navigation rail | `surface` |
| Navigation bar, top app bar con scroll, menú, card `elevated` | `surface-container` (card elevated: `-low` + sombra 1) |
| Navigation drawer modal, bottom sheet, side sheet | `surface-container-low` |
| Card sobre el fondo de la página | `surface-container-high` |
| Diálogo, search bar, card dentro de un grupo o columna | `surface-container-high` / `-highest` |
| Text field filled, track de switch apagado, esqueleto | `surface-container-highest` |

Nunca apilar tres niveles iguales: si una card va dentro de un panel que ya es `high`, la card sube a
`highest` o el panel baja a `container`.

## Tipografía

La raíz queda en 16 px (no tocar `font-size` de `html`): toda la escala está en `rem`.


| Estilo | Tamaño / interlineado | Peso | Uso |
|---|---|---|---|
| display-lg/md/sm | 57/64 · 45/52 · 36/44 | 400 | Números o titulares grandes, casi nunca en apps de gestión |
| headline-lg/md/sm | 32/40 · 28/36 · 24/32 | 400 | Título de pantalla grande, título de diálogo (sm) |
| title-lg | 22/28 | 400 | Título de top app bar, encabezado de sección |
| title-md/sm | 16/24 · 14/20 | 500 | Título de card, encabezado de lista, pestañas (sm) |
| body-lg/md/sm | 16/24 · 14/20 · 12/16 | 400 | Texto corrido (md por defecto), ítems de lista (lg), texto de apoyo (sm) |
| label-lg/md/sm | 14/20 · 12/16 · 11/16 | 500 | Botones (lg), navegación y chips (md), insignias (sm) |

Jerarquía dentro de una pantalla: un solo título por nivel; el texto secundario baja de rol
(`on-surface-variant`), no de tamaño arbitrario.

## Forma

| Token | px | Componentes |
|---|---|---|
| `xs` | 4 | Menú, tooltip, text field outlined, checkbox |
| `sm` | 8 | Chip, snackbar, FAB chico |
| `md` | 12 | Card |
| `lg` | 16 | FAB, navigation drawer (lado abierto) |
| `xl` | 28 | Diálogo, bottom sheet (esquinas de arriba), search bar, FAB grande |
| `full` | pill | Botones, indicador de navegación, switch, insignia, chip de filtro en grupo segmentado |

## Elevación

| Nivel | Dónde |
|---|---|
| 0 | Casi todo: la jerarquía la da el tono |
| 1 | Card elevated, botón elevated |
| 2 | Menú, top app bar con scroll (opcional) |
| 3 | FAB, diálogo, snackbar |
| 4–5 | Hover de FAB; casi nunca |

## Movimiento

| Caso | Duración | Curva |
|---|---|---|
| State layer, cambio de color o de ícono | `short` 200 ms | `standard` |
| Expandir/colapsar, aparecer un menú o chip | `medium` 300 ms | `emphasized-decelerate` al entrar, `emphasized-accelerate` al salir |
| Transición de pantalla, sheet, diálogo | `long` 500 ms (diálogo 300 ms) | `emphasized` |

Siempre respetar `prefers-reduced-motion` (ya lo hace `fundaciones-m3.css`).
