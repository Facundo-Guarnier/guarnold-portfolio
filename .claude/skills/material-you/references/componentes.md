# Componentes

Medidas de la spec MD3: las mismas que usa Flutter por defecto. Cada componente vive en su archivo,
documenta con un comentario corto qué variante MD3 implementa y aparece en el catálogo con todas sus
variantes y estados. Todos los interactivos llevan state layer y foco visible, y su área táctil es de
al menos 48×48 (40 px visibles más área extendida está bien).

## Acciones

| Componente | Spec |
|---|---|
| **Button** | Variantes `filled` (`primary`/`on-primary`), `tonal` (`secondary-container`), `elevated` (`surface-container-low` + sombra 1, texto `primary`), `outlined` (borde `outline`, texto `primary`), `text` (texto `primary`). Alto 40, forma `full`, padding horizontal 24 (16 con ícono a la izquierda), ícono 18, `label-lg`. Una sola `filled` por vista. |
| **IconButton** | `standard` (sin fondo, `on-surface-variant`; seleccionado `primary`), `filled`, `tonal`, `outlined`. 40×40, ícono 24, forma `full`. `aria-label` obligatorio. Toggle opcional (`selected`). |
| **FAB** | `primary-container` por defecto (`surface`, `secondary`, `tertiary` como alternativas). 56×56 forma `lg`; chico 40 forma `sm`; grande 96 forma `xl`; `extended` alto 56 con etiqueta, forma `lg`. Sombra 3. Uno por pantalla, para la acción principal. Abajo a la derecha (16 px de margen) en compacto; arriba del rail en mediano/expandido. |
| **SegmentedButton** | Contenedor forma `full`, borde `outline`, alto 40; segmentos separados por `outline`; seleccionado `secondary-container` con check. De 2 a 5 opciones. |
| **Chip** | Alto 32, forma `sm`, borde `outline-variant`, `label-lg`. Tipos `assist`, `filter` (seleccionado: `secondary-container` sin borde, con check), `input` (con cerrar), `suggestion`. |

## Comunicación

| Componente | Spec |
|---|---|
| **Badge** | Punto 6 px o pill de alto 16 `error`/`on-error`, `label-sm`. Va sobre un ícono, nunca suelto en texto. Para etiquetas de estado usar Chip o una pill `<estado>-container`. |
| **Progress** | Lineal: alto 4, track `secondary-container`, indicador `primary`, forma `full`. Circular: 48 (24 dentro de botones), trazo 4, `primary`. Indeterminado cuando no se sabe el avance. Nunca un spinner genérico distinto. |
| **Snackbar** | `inverse-surface`/`inverse-on-surface`, forma `xs`, sombra 3, `body-md`, acción `inverse-primary`. Abajo, por encima de la navigation bar y del FAB. Una a la vez, 4–10 s. Solo para confirmar acciones, nunca para errores de carga (eso es estado de la pantalla). |
| **Tooltip** | Plain: `inverse-surface`, forma `xs`, `body-sm`, padding 4×8. Solo para íconos sin etiqueta. |

## Contención

| Componente | Spec |
|---|---|
| **Card** | Forma `md`, padding 16. `filled` (`surface-container-highest`), `tonal` (`surface-container-high`, la de uso general sobre la página), `elevated` (`surface-container-low` + sombra 1), `outlined` (`surface` + borde `outline-variant`). Título `title-md`, apoyo `body-md on-surface-variant`. Clickeable entera: state layer en toda la card. Una sola variante por contexto en toda la app. |
| **Dialog** | `surface-container-high`, forma `xl`, padding 24, sombra 3, ancho 280–560. Ícono opcional 24 `secondary`, título `headline-sm`, cuerpo `body-md on-surface-variant`, acciones abajo a la derecha como botones `text` (la confirmación a la derecha). Velo `scrim` 32 %. En compacto, los formularios largos van en diálogo `fullscreen` con top app bar y acción «Guardar». |
| **BottomSheet** | `surface-container-low`, forma `xl` arriba, drag handle 32×4 `on-surface-variant` al 40 %, ancho máximo 640. Para acciones o detalles secundarios en compacto. |
| **SideSheet** | `surface-container-low`, ancho 256–400; modal en compacto/mediano, fija en expandido. |
| **Divider** | 1 px `outline-variant`. Entre grupos, no entre cada ítem de una lista con espacio suficiente. |
| **DataTable** | Solo para datos numéricos que se comparan por columna (en gestión, usar ListItem con menú). Encabezado `title-sm on-surface-variant`, alto 56; filas de alto 52 con `body-md`, divisor `outline-variant`, números alineados a la derecha y tabulares; fila con state layer si es clickeable. En compacto: scroll horizontal con la primera columna fija, no apilar. Va dentro de una card o directo sobre la superficie, nunca con borde propio. |
| **List / ListItem** | Ítem de 1, 2 o 3 líneas: alto 56 / 72 / 88. Padding horizontal 16. Slot leading (ícono 24, avatar 40 o imagen 56) y trailing (ícono, texto `label-sm`, switch/checkbox). Título `body-lg on-surface`, apoyo `body-md on-surface-variant`. Seleccionado `secondary-container`. |

## Navegación

| Componente | Spec |
|---|---|
| **TopAppBar** | `small` alto 64, título `title-lg`; `center-aligned` igual centrado; `medium` alto 112, título `headline-sm`; `large` alto 152, título `headline-md`. Fondo `surface`, con scroll `surface-container`. Slots: ícono de navegación (volver o menú), título, hasta 3 acciones (`IconButton standard`), el resto en menú de desborde. |
| **NavigationBar** | Alto 80, `surface-container`, 3–5 destinos. Ícono 24 dentro de un indicador pill 64×32 `secondary-container` en el activo (ícono relleno), etiqueta `label-md` siempre visible. Solo en compacto. |
| **NavigationRail** | Ancho 80, `surface`, destinos de 56 de alto con indicador pill 56×32, etiqueta `label-md`. FAB opcional arriba. Mediano y expandido. |
| **NavigationDrawer** | Ancho 288 (decisión propia: la spec dice 360, pero ocupa demasiado), `surface-container-low`, ítems de alto 56 forma `full` con indicador `secondary-container`, `label-lg`, encabezados de sección `title-sm on-surface-variant`. Modal en compacto/mediano; fijo opcional en expandido. |
| **Tabs** | `primary`: alto 48 (64 con ícono), `title-sm`, activo `primary` con indicador de 3 px forma `full` arriba; inactivo `on-surface-variant`; divisor inferior `outline-variant`. `secondary`: indicador de 2 px a todo el ancho. Fijas si son pocas, desplazables si no entran. |
| **Menu** | `surface-container`, forma `xs`, sombra 2, ancho 112–280, ítems de alto 48 con `label-lg`, ícono leading 24 opcional, divisores `outline-variant`, ítem destructivo en `error`. |
| **SearchBar** | Alto 56, forma `xl`, `surface-container-high`, ícono de búsqueda leading, placeholder `on-surface-variant`, avatar o acción trailing. Al abrir pasa a search view (pantalla completa en compacto). |

## Selección y entrada

| Componente | Spec |
|---|---|
| **TextField** | `outlined` (por defecto): alto 56, forma `xs`, borde 1 px `outline`, foco 2 px `primary`, error `error`. `filled`: `surface-container-highest`, forma `xs` arriba, línea inferior `on-surface-variant` (foco 2 px `primary`). Label flotante `body-sm` arriba / `body-lg` en reposo, texto `body-lg`, apoyo y error `body-sm` debajo con 16 px de padding. Una variante por app. |
| **Select** | Text field con flecha trailing + Menu. Opción activa `secondary-container`. |
| **Checkbox** | 18×18, forma 2 px, borde 2 px `on-surface-variant`; marcado `primary` con check `on-primary`; área 40. |
| **Radio** | 20 de diámetro, borde 2 px `on-surface-variant`; marcado `primary` con punto de 10. Área 40. |
| **Switch** | Track 52×32 forma `full`: apagado `surface-container-highest` con borde 2 px `outline`, thumb 16 `outline`; encendido `primary`, thumb 24 `on-primary`. |
| **Slider** | Track activo `primary` alto 16 forma `full`, inactivo `secondary-container`, handle 4×44 `primary`. |
| **DatePicker / TimePicker** | Diálogo MD3 (`surface-container-high`, forma `xl`), día seleccionado `primary` circular, hoy con borde `primary`. No usar el input nativo sin estilos en apps nuevas. |

## Estados de carga

| Componente | Spec |
|---|---|
| **Skeleton** | Bloques `surface-container-highest` forma `sm`, con respiración de opacidad (1 → 0.55 → 1, 1.8 s), quieta con `prefers-reduced-motion`. Misma silueta que el contenido real. |
| **EmptyState** | Centrado, ícono 48 `on-surface-variant`, título `title-md`, texto `body-md on-surface-variant`, acción opcional `tonal` o `filled`. |
| **ErrorState** | Igual que EmptyState con ícono de error `error`, mensaje concreto y botón «Reintentar». |
