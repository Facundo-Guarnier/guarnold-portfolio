# Anatomía de página: la firma común

Todas las apps del owner comparten el mismo esqueleto. Abrir una y otra se tiene que sentir como abrir
Gmail y Drive: se nota que son de la misma familia aunque cada una tenga su color, su logo y su
contenido. Lo que varía entre apps es solo la **semilla**, el **logo** y el **contenido**. Todo lo de
este archivo es igual en todas y **no se decide pantalla por pantalla**.

El molde es el shell de la app de notas del owner (la más pulida). Si algo de acá no alcanza para una
pantalla, se amplía este archivo; no se inventa en la app.

## 1. Shell con sesión

Un único componente `AppShell` envuelve todas las pantallas con sesión. Ninguna pantalla dibuja
navegación, logo ni datos de la cuenta por su cuenta.

### Escritorio (≥ 840 px): navigation drawer fijo a la izquierda de 288 px

De arriba hacia abajo:

1. **Marca**: logo de la app (40 × 40, forma `sm`) + nombre de la app en `title-lg on-surface`, y a la
   derecha un `IconButton` para colapsar (chevron). Colapsado, el drawer pasa a rail de 80 px con solo
   íconos, y el estado se recuerda en `localStorage`.
2. **Búsqueda** (solo si la app tiene búsqueda global): search bar pill de alto 56,
   `surface-container-high`, ícono 24, atajo `Ctrl+K` a la derecha en `label-md`.
3. **Destinos**: ítems pill de alto 56, ícono 24 + `label-lg`. Activo: `secondary-container` /
   `on-secondary-container`. Inactivo: `on-surface-variant` con state layer. Sin encabezados de grupo
   salvo que haya más de 7 destinos.
4. **Pie de cuenta** (pegado abajo, separado por un divisor `outline-variant`): bloque
   `surface-container-low` forma `md` con «Sesión activa» (`label-sm`, mayúsculas permitidas solo acá),
   email (`title-sm`) y versión de la app (`body-sm on-surface-variant`). Debajo, las acciones de cuenta
   como ítems de texto con ícono: las propias de la app (exportar, etc.) y siempre **«Cerrar sesión»**
   al final.

Fondo del drawer: `surface` (igual que la página), separado por el tono de los elementos, no por un
borde.

### Mediano (600–839 px)

El mismo drawer, colapsado a rail (80 px), sin opción de expandirlo como fijo.

### Compacto (< 600 px)

- **3 a 5 destinos**: navigation bar abajo (alto 80, `surface-container`). Si hay más de 5, los 4
  primeros y un quinto **«Más»** que abre una bottom sheet con el resto de los destinos, el pie de
  cuenta y «Cerrar sesión».
- **1 o 2 destinos**: no hay barra inferior. Arriba va una barra de marca de alto 64: logo 32 + nombre
  de la app (`title-md`) a la izquierda y, a la derecha, el **avatar** (40, `primary-container`, inicial
  del email) que abre el menú de cuenta: email y versión arriba, los destinos, las acciones de cuenta y
  «Cerrar sesión».
- La búsqueda global, si existe, es un destino («Buscar») o un `IconButton` en la barra de marca.

## 2. Encabezado de página (`PageShell`)

Todas las pantallas con sesión usan el mismo encabezado. No va adentro de una card.

| Parte | Regla |
|---|---|
| Título (`h1`) | Solo texto, **sin ícono**. `title-lg` en compacto, `headline-sm` desde 600, `headline-md` desde 1200. Es el nombre del destino o del elemento. |
| Subtítulo | Opcional, una línea, `body-md on-surface-variant`: un dato de contexto (conteo, email, estado). No una explicación. |
| Leading | Solo en pantallas de detalle: `IconButton` de volver. En pantallas de primer nivel, nada. |
| Acciones | A la derecha, alineadas al título: como máximo una acción con botón (filled o tonal, la principal de la pantalla) y `IconButton`s. El resto, en un menú de desborde. En compacto, la acción principal de una lista pasa a FAB. |

Contenedor: ancho máximo 1280 centrado para listas, tablas y tableros; **840** para configuración, cuenta y formularios de una columna (los campos a todo el ancho de un escritorio se ven desproporcionados); padding horizontal 12 en compacto y 16 desde 600; padding
superior 16 / 20; abajo, en compacto, lo que ocupe la navigation bar más 24.

## 3. Cuerpo de página

Debajo del encabezado, en este orden y solo lo que haga falta:

1. **Tabs** (primary, a lo ancho del contenido) si la pantalla agrupa contenidos distintos. Son la
   **única** forma de navegar dentro de una pantalla: no se usan menús laterales propios, chips de
   secciones ni anclas.
2. **Filtros**: fila de chips `filter`.
3. **Contenido**, que puede ser:
   - **Lista o grilla de elementos**: cards `tonal` sobre la superficie de la página (ver la escalera de
     superficies en `tokens.md`), separación 12 entre cards.
   - **Pantalla de ajustes o de cuenta**: una columna de **cards de sección**, separación 16.

### Card de sección

Es la pieza que más se repite y la que más identifica a la familia:

```
┌──────────────────────────────────────────────┐
│ [ícono 20 primary]  Título (title-sm primary) │
│ Descripción en body-md on-surface-variant,    │
│ una o dos líneas, qué hace esta sección.      │
│                                               │
│ [contenido: campos, lista, chips]             │
│                                     [Acción]  │
└──────────────────────────────────────────────┘
```

- Card `tonal` (`surface-container-high`), forma `md`, padding 16.
- Encabezado: ícono 20 en `primary` + título `title-sm` en `primary`. Es la única excepción a «nada de
  `primary` en texto»: identifica la sección.
- Acciones de la sección al pie, alineadas a la derecha. La principal es **`tonal`**: en una pantalla
  con varias cards de sección, `filled` queda reservado para la acción principal de toda la pantalla
  (en el encabezado), si la hay. La secundaria es `text`. Una destructiva va en `text` con color
  `error`, y pide confirmación con un diálogo.
- Mensajes de la sección (error al guardar, aviso) adentro de la card, arriba de las acciones, como
  banner `*-container`.
- Elementos internos (ítem de una lista dentro de la sección): `surface-container-highest` o
  `surface-container`, forma `sm`, sin borde.

## 4. Pantallas sin sesión (entrar, registrarse, recuperar, autorizar)

Un único componente `PaginaEntrada`:

- Fondo `surface`, contenido centrado vertical y horizontalmente, margen 16.
- **Arriba de la card**: logo de la app (48) + nombre de la app (`title-lg`), centrados. Es lo único
  que cambia entre apps.
- **Card** `elevated` (`surface-container-low` + sombra 1), forma `lg` (16), ancho máximo 448, padding
  24 (16 en compacto).
- Adentro: título `headline-sm` (sin ícono), descripción `body-md on-surface-variant`, los campos
  (text field outlined, ancho completo, separación 16), el botón principal `filled` a **ancho
  completo**, y los enlaces secundarios («¿Olvidaste tu contraseña?», «Crear cuenta») como botones
  `text` debajo, centrados.
- Errores del formulario: en el texto de apoyo del campo, o en un banner `error-container` arriba del
  botón si no son de un campo.
- Nada de navegación ni pie de cuenta.

## 5. Pantallas de estado

Error de carga, vacío, 404 y «sin acceso» usan `ErrorState` / `EmptyState` **dentro del cuerpo** de
la pantalla con sesión (el shell y el encabezado siguen visibles). Sin sesión, van dentro de
`PaginaEntrada`. Nunca una pantalla en blanco con un texto suelto.

## 6. Lo que identifica a cada app

| Varía | No varía |
|---|---|
| Semilla (`tema-m3.json`) | Fuente, escala tipográfica, formas, elevación, movimiento |
| Logo y nombre | Shell, encabezado, card de sección, pantallas de entrada y de estado |
| Destinos y contenido | Ubicación de la cuenta, de «Cerrar sesión» y de la versión |
| Colores `custom` propios (estados de su dominio) | Los cuatro estados de toda consulta y cómo se ven |

Una app que necesite apartarse de algo de este archivo lo declara en su `AGENTS.md` con el motivo. Si
la excepción sirve para más de una app, se cambia este archivo.
