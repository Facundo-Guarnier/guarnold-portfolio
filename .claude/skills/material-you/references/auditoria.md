# Auditoría de una app

Objetivo: una lista de desviaciones contra las reglas duras del `SKILL.md`, con archivo y línea, y un
orden de migración. La auditoría no corrige: informa.

## 1. Inventario

- Stack de estilos: Tailwind, CSS a mano, CSS-in-JS, librería de componentes.
- ¿Existe `tema-m3.json` y el CSS generado? ¿Está al día (`generar-tema.mjs --check`)?
- ¿Existe `fundaciones-m3.css` igual al de la skill?
- Lista de componentes base (botón, card, diálogo, campo, menú, navegación) y cuántas
  implementaciones distintas hay de cada uno.
- Shell: ¿una sola navegación compartida o cada pantalla arma la suya?

## 2. Búsquedas (ajustar las rutas al repo)

| Regla | Búsqueda (ripgrep) |
|---|---|
| Colores crudos | `#[0-9a-fA-F]{3,8}\b`, `rgba?\(`, `hsla?\((?!var)` fuera de los archivos de tema |
| Colores de Tailwind sin rol | `\b(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|red|green|blue|...)-\d{2,3}\b`, `\b(bg|text)-(white|black)\b` |
| Tipografía suelta | `font-size:`, `font-weight:`, `line-height:` fuera de fundaciones; `\btext-(xs|sm|base|lg|xl|2xl|3xl)\b`, `\bfont-(bold|semibold|medium)\b` |
| Radios sueltos | `border-radius:\s*\d`, `rounded-\[` |
| Sombras sueltas | `box-shadow:` fuera de fundaciones, `shadow-(sm|md|lg|xl)\b` |
| Medidas arbitrarias | `-\[\d+px\]`, valores que no son múltiplo de 4 |
| Hover a mano | `hover:bg-`, `:hover\s*\{[^}]*background` en lugar de `state-layer` |
| Modo oscuro a mano | `dark:` en componentes, `prefers-color-scheme` fuera del tema |
| Íconos mezclados | imports de más de una librería de íconos |
| Spinners propios | `animate-spin`, `@keyframes spin` |

## 3. Revisión visual

Abrir cada pantalla en compacto (360 px) y expandido (1280 px), en claro y en oscuro. Comparar contra
`patrones.md`:

- ¿Misma top app bar para el mismo nivel de pantalla? ¿Mismos márgenes?
- ¿Misma navegación en todas las pantallas, según el tamaño de ventana?
- ¿Las cards del mismo contexto tienen la misma variante?
- ¿Los menús, diálogos y snackbars se ven igual en todas partes?
- ¿Cada consulta muestra sus cuatro estados?
- ¿El foco con teclado se ve siempre?

Capturas a `docs/auditoria-m3/` del repo (`antes/`), para comparar después de migrar.

## 4. Informe

```
# Auditoría Material 3 — <fecha>

## Resumen
<estado general en 3 líneas, cantidad de desviaciones por regla>

## Desviaciones
### Regla 1: solo roles de color (N)
- src/archivo.tsx:42 — `bg-gray-800` → `bg-surface-container-high`
...

## Componentes duplicados
- Botón: 3 implementaciones (rutas) → unificar en <ruta>

## Orden de migración
1. Tokens: generar tema y fundaciones.
2. Primitivas: botón, campo, card, diálogo, menú, snackbar, progreso.
3. Shell de navegación.
4. Pantallas, de la más usada a la menos usada.
```

Cada paso del orden de migración es una tarea en GuarNote (las carga la sesión principal). Un cambio
que obligue a quitar funcionalidad se anota como pregunta para el owner, no como desviación.
