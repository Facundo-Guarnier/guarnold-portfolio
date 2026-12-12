# Patrones de pantalla

La consistencia interna de una app se pierde en la estructura, no en los componentes: cada pantalla
arma su encabezado, su menú y sus márgenes «a su manera». Estos patrones fijan esa estructura.

## Tamaño de ventana (window size classes)

| Clase | Ancho | Navegación | Margen | Paneles |
|---|---|---|---|---|
| Compacto | < 600 | NavigationBar (o drawer modal si hay más de 5 destinos) | 16 | 1 |
| Mediano | 600–839 | NavigationRail | 24 | 1 (2 si es lista-detalle) |
| Expandido | 840–1199 | NavigationRail (o drawer fijo) | 24 | 2 |
| Grande | ≥ 1200 | Drawer fijo o rail | 24 | 2, contenido con ancho máximo |

El texto corrido no pasa de ~840 px de ancho: en pantallas grandes, el contenido se centra con un
ancho máximo y no se estira.

## Shell, encabezado y cuenta

Definidos en `anatomia.md` (§1 y §2): son iguales en todas las apps y no se repiten acá.

## Pantallas tipo

### Lista

Encabezado de página → (chips de filtro opcionales) → lista o grilla de cards → acción principal (FAB en
compacto, botón en el encabezado desde 600).
Filtros como chips `filter` en una fila desplazable debajo del encabezado. Lista larga: ListItem;
elementos ricos (imagen, varias métricas): cards `tonal` en grilla (1 columna compacto, 2 mediano,
3–4 expandido, gutter 16 / 24).

### Detalle

Encabezado de página con volver y acciones del elemento (editar, menú de desborde con eliminar). Contenido en
secciones con encabezado `title-sm on-surface-variant`, separadas por 24 px. En expandido, lista y
detalle lado a lado (lista-detalle).

### Formulario

Una columna de campos (máximo ~560 px de ancho), separación vertical 16 entre campos y 24 entre
grupos, encabezado de grupo `title-sm`. Botones al final, alineados a la derecha: `text` «Cancelar» y
`filled` «Guardar». Validación al salir del campo y al enviar, error en el texto de apoyo del campo,
nunca solo en un snackbar. Formulario corto: diálogo. Largo en compacto: diálogo fullscreen.

### Panel / dashboard

Grilla de cards `tonal` con título `title-md`, cifra principal `headline-md` o `display-sm`, apoyo
`body-sm on-surface-variant`. Mismo alto de card por fila. Gráficos con los roles de color: hasta 3 series con `primary`, `tertiary`
y `secondary`. Con más series, declarar cada una como color `custom` en `tema-m3.json` (`serie-1`…), así
se generan armonizadas con su variante clara y oscura, y la misma entidad lleva el mismo color en
todas las vistas. Tooltip del gráfico: plain (`inverse-surface`). El nivel (bien, advertencia,
crítico) se comunica con ícono y texto, nunca solo con color.

### Ajustes

Columna de **cards de sección** (`anatomia.md` §3), con tabs arriba si hay grupos distintos. Los
controles simples (switch, selección) se aplican al instante; los formularios de una sección tienen su
botón al pie de la card.

## Estados de toda consulta

Orden fijo: `loading` → `error` → `empty` → `data`. Carga con Skeleton que imita la silueta (o
progreso lineal bajo la top app bar si es una recarga). Error y vacío con sus componentes de estado,
dentro del área de contenido, manteniendo la navegación visible.

## Feedback

| Situación | Patrón |
|---|---|
| Acción completada («Tarea creada») | Snackbar, con «Deshacer» si se puede |
| Acción destructiva | Diálogo de confirmación con el nombre del elemento; botón de confirmar en texto `error` |
| Error al guardar | Snackbar con «Reintentar», y el formulario conserva lo escrito |
| Error al cargar | ErrorState en la pantalla |
| Proceso largo | Progreso lineal (determinado si se conoce el avance) |

## Microcopia

Etiquetas de botón en infinitivo o imperativo corto y coherente en toda la app («Guardar», «Crear
tarea»), en sentence case, sin mayúsculas sostenidas ni signos de exclamación. El mismo término para
la misma cosa en todas las pantallas.
