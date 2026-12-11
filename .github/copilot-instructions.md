# Instrucciones para GitHub Copilot - Guarnold Portfolio

Las reglas de este repo viven en `AGENTS.md`: leelo entero antes de empezar. Si algo de este archivo lo contradice, gana `AGENTS.md`.

Lo que más se rompe:

- **Tareas:** van en GuarNote con el `project_id` que declara `AGENTS.md` (sección «Tareas → GuarNote»). Esta herramienta no tiene el MCP `guarnote`: no cargues tareas, devolvé los pendientes en tu respuesta. No se crean `TODO.md` ni `.agents/tasks/`.
- **Supabase local:** Docker corre en el server, no en esta PC. Se usa `supa <cmd>` (mismos argumentos que `supabase`). Nunca `supabase start`, `npx supabase`, `docker exec` ni Docker Desktop. El deploy a prod lo hace el CI, no `supabase db push`.
- **Git:** commits en `dev`, `main` solo por PR que autoriza el owner. El PR se abre solo cuando el owner pide el merge y lo siguiente es mergearlo. Nunca `--no-verify`.
- **Listo** = build, lint y tests ejecutados de verdad.

## Contexto del proyecto

Portafolio personal ("Guarnold") con React, TypeScript, Vite y Supabase. Filosofía de diseño: "Material You" (Material Design 3), con colores dinámicos generados desde una semilla con `@material/material-color-utilities`, bordes redondeados y layouts tipo "Bento Grid". **Mobile-First**: todo componente responsivo con clases de Tailwind.

### Comunicación con el usuario

No uses comandos de terminal para mostrar mensajes al usuario (`Write-Host`, `echo`, etc.): comunicalo en el chat. La terminal es solo para comandos que modifiquen el sistema.

**Excepción:** al finalizar CADA respuesta, ejecutá el siguiente comando para llevar registro:

```powershell
echo "✅ Fin de la respuesta"
```

esto es con el objetivo de llevar un registro de cuándo finaliza cada respuesta generada.

### Estilos

- No uses colores hex arbitrarios ni `bg-blue-500` salvo hack visual estricto (como el Navbar).
- Usá las variables semánticas de Tailwind: `bg-background`, `bg-surface`, `bg-surface-variant`, `text-onBackground`, `text-onSurface`, `text-primary`.
- Clases condicionales con `cn()` (clsx + tailwind-merge).

### Componentes

Agnósticos a los datos: reciben `props` que coinciden con las interfaces de TypeScript de la DB (`ProjectCard`, `BentoGrid`, etc.). No hardcodees texto dentro de componentes visuales.

### Fetching de datos

Hook propio o `useEffect` en las páginas, con estados de Loading (skeletons) y Error (UI de fallback); no bloquear el render inicial.

### Routing

`BrowserRouter` (los enlaces viejos `#/` se reescriben antes de montar). `<Link>` para navegación interna; `<a target="_blank" rel="noopener noreferrer">` para externos. El Navbar tiene lógica de scroll (`isScrolled`): respetala.

## Checklist antes de dar una tarea por finalizada

- [ ] Los datos vienen de Supabase (el YAML local es solo respaldo)
- [ ] Las interfaces de TypeScript coinciden con las tablas
- [ ] Se respetan los colores `primary`, `surface` y `background`
- [ ] Se ve bien en móvil (columna única)
- [ ] Las imágenes tienen fallback si la URL de la DB falla
- [ ] Sin `console.log` ni código muerto
