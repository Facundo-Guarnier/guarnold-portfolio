---
name: material-you
description: Sistema de diseño Material 3 (Material You) común a todas las apps del owner, para que se vean prolijas y consistentes como una app de Flutter, dentro de cada app y entre apps. Usar cuando se pide diseñar, maquetar, crear o rediseñar pantallas, componentes o una app «con estilo Material You», «Material 3», «MD3» o «como Flutter»; cuando se arma la UI de una app nueva; cuando se pide auditar o unificar el diseño de una app existente, o cuando una pantalla «no se ve igual» a las demás. Trae el generador de tema desde una semilla, las fundaciones CSS, la spec de componentes y patrones de pantalla, y un checklist de auditoría. No usar para lógica, datos ni permisos, ni para apps que siguen otro sistema de diseño (marca de un cliente), ni para webviews de extensiones de VS Code (esas siguen el tema del editor).
---

# Material You: el sistema de diseño común

El objetivo es que cualquier pantalla de cualquier app del owner se vea como una app de Flutter con
Material 3: la misma estructura, las mismas medidas y el mismo comportamiento. Lo único que cambia
entre apps es el **color semilla**. Todo lo demás (tipografía, forma, elevación, movimiento,
componentes, navegación) es igual en todas.

La prolijidad de Flutter no viene del color: viene de que **nadie elige medidas a mano**. Cada widget
trae sus medidas de la spec y la app solo compone. Esta skill impone lo mismo: si una medida, un color
o una variante no está en `references/`, no se inventa.

## Reglas duras

1. **Solo roles de color.** Nunca un hex, `rgb()`, ni un color crudo de Tailwind (`red-500`,
   `gray-800`, `white`, `black`) en un componente. Siempre un rol: `primary`, `on-surface-variant`,
   `surface-container-high`, `error-container`... Los colores de estado (`info`, `exito`,
   `advertencia`, `neutro` y los custom de la app) también son roles generados.
2. **Cada fondo lleva su «on».** Texto sobre `primary` es `on-primary`; sobre `secondary-container`,
   `on-secondary-container`; sobre cualquier `surface*`, `on-surface` u `on-surface-variant`. Así el
   contraste AA sale del generador y no hay que medirlo a mano.
3. **Solo la escala tipográfica.** Cada texto es uno de los 15 estilos (`display/headline/title/body/label`
   × `lg/md/sm`). Nunca un `font-size`, `font-weight` o `line-height` suelto.
4. **Solo la escala de forma.** Radios `xs 4 · sm 8 · md 12 · lg 16 · xl 28 · full`, y cada componente usa
   el que le asigna la spec (botón `full`, card `md`, diálogo `xl`, menú `xs`).
5. **Espaciado en la grilla de 4 px**, preferentemente múltiplos de 8. Márgenes de página: 16 px en
   compacto, 24 px desde mediano.
6. **State layer en todo lo interactivo** (hover 8 %, focus 10 %, pressed 10 %) y foco visible.
   Deshabilitado: contenido al 38 %, contenedor al 12 %. Nunca cambiar el color de fondo «a ojo» en hover.
7. **Elevación por tono, no por borde.** En oscuro, una figura se separa del fondo con un
   `surface-container-*` más alto, no con un borde tenue. Sombra solo donde la spec la pide (FAB, menú,
   diálogo, card `elevated`).
8. **Componentes de la spec, no a mano.** Si existe en `references/componentes.md`, se usa ese componente
   con su variante. Un bloque que aparece dos veces pasa a ser componente. Una pantalla no define
   estilos propios: compone.
9. **La misma anatomía de página en todas las apps** (`references/anatomia.md`): un solo `AppShell`
   (drawer a la izquierda en escritorio, barra inferior o barra de marca en celular, cuenta y «Cerrar
   sesión» siempre en el mismo lugar), un solo encabezado de página (título sin ícono, acciones a la
   derecha), tabs como única navegación interna, cards de sección para ajustes y una sola
   `PaginaEntrada` para las pantallas sin sesión. Es lo que hace que las apps se vean de la misma
   familia: no se negocia por pantalla.
10. **Claro y oscuro desde el día uno.** Ningún `dark:` ni lógica por tema en los componentes: los roles
    ya cambian solos.
11. **Una sola familia de íconos por app**, outlined, de 24 px (20 px dentro de botones chicos). Para
    apps nuevas: Material Symbols Rounded.
12. **Fuente Roboto Flex** self-hosted (`@fontsource-variable/roboto-flex`). Nunca Google Fonts por CDN.

## Archivos

| Archivo | Qué tiene | Cuándo leerlo |
|---|---|---|
| `scripts/generar-tema.mjs` | Generador del tema de color desde la semilla (claro y oscuro) | Al instalar o cambiar la semilla |
| `assets/fundaciones-m3.css` | Tipografía, forma, elevación, movimiento, state layer, foco | Al instalar: se copia al repo |
| `references/anatomia.md` | **La firma común**: shell, encabezado, cuerpo, card de sección, pantallas de entrada y de estado | **Siempre**, antes de tocar cualquier pantalla |
| `references/tokens.md` | Todos los tokens y cuándo usar cada rol de color y superficie | Al elegir un color, superficie o texto |
| `references/componentes.md` | Spec de cada componente: variantes, medidas, roles | Al crear o tocar un componente |
| `references/patrones.md` | Estructura de pantalla: navegación, app bar, listas, formularios, estados, feedback | Al armar o revisar una pantalla |
| `references/tailwind.md` | Mapeo de los tokens a Tailwind | Si el repo usa Tailwind |
| `references/auditoria.md` | Checklist y búsquedas para auditar una app | Al auditar o unificar |

## Flujos

### Instalar en una app (nueva o existente)

1. Elegir la semilla con el owner si la app no tiene una. Es la única decisión estética por app.
2. `npm i -D @material/material-color-utilities` y `npm i @fontsource-variable/roboto-flex`.
3. Crear `tema-m3.json` en la raíz: `{ "semilla": "#RRGGBB", "salida": "src/styles/tema-m3.css" }`.
   Colores de estado propios de la app, si hacen falta, en `"custom"`. `"colorScheme": false` apaga la
   emisión de `color-scheme` (controles nativos siguen el tema por defecto): solo como excepción, ver `references/tokens.md`.
4. `node .claude/skills/material-you/scripts/generar-tema.mjs` y versionar el CSS generado.
   Agregar `--check` al pre-commit o al CI para que no quede desactualizado.
5. Copiar `assets/fundaciones-m3.css` a `src/styles/` e importar, en este orden: fuente →
   `tema-m3.css` → `fundaciones-m3.css` → estilos de la app.
6. Con Tailwind, mapear según `references/tailwind.md`. Sin Tailwind, usar `var(--md-sys-color-*)` y las
   clases `.m3-*` directamente.
7. Armar la **página de catálogo** (story o ruta de desarrollo) con cada componente en todas sus
   variantes y estados, en claro y en oscuro. Es la referencia para comparar entre apps.

### Diseñar o modificar una pantalla

1. Leer `references/anatomia.md` (esqueleto obligatorio) y `references/patrones.md`, y ubicar la
   pantalla en un patrón (lista, detalle, formulario, panel, ajustes).
2. Usar los componentes que ya tiene la app. Si falta uno, crearlo según `references/componentes.md`
   y sumarlo al catálogo **antes** de usarlo en la pantalla.
3. Recorrer las reglas duras antes de dar la pantalla por terminada. Verla en el navegador en
   compacto (360 px) y expandido (1280 px), en claro y en oscuro.

### Auditar o unificar una app existente

Seguir `references/auditoria.md`. El resultado es una lista de desviaciones agrupadas por regla, con
archivo y línea, más un orden de migración: tokens → fundaciones → primitivas → shell de navegación →
pantallas. La auditoría compara cada pantalla contra `references/anatomia.md` además de las reglas.
No se rediseña la funcionalidad: si adoptar un componente obliga a quitar una prop, un
estado o una rama, es un cambio de alcance y se le pregunta al owner.

## Fuera de alcance

- **Webviews de extensiones de VS Code**: siguen `--vscode-*` y la guía `extensiones-vscode-estilo` de la plantilla, no este sistema. Con la app web solo comparten el vocabulario: nombres de nivel, textos de estado y orden de los colores de serie.
- **Excepciones**: si una app necesita apartarse de una regla (otra fuente por marca, otro radio), la excepción se declara en el `AGENTS.md` de la app, con el motivo. No se decide pantalla por pantalla.

## Qué no hacer

- Elegir colores «que combinan» en lugar de generarlos: rompe el contraste y la consistencia entre apps.
- Copiar el estilo de una pantalla vecina en lugar de usar el componente: así nace la inconsistencia
  interna.
- Cambiar textos o roles accesibles al rediseñar: los tests e2e buscan por ellos.
- Usar una librería de componentes con otro sistema (shadcn sin adaptar, MUI v4, Bootstrap) sin
  pasarla por los tokens.
