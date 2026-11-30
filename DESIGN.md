# DESIGN.md — sistema de diseño de MallaHub

Referencia para quien toque la interfaz. La fuente de verdad de los valores es
`src/app/globals.css`; este documento explica **qué significan** y **cuándo usarlos**.

## Identidad

Papel y tinta con un resaltador: una herramienta de estudio, sobria, en español, que se lee bien
en un celular. Lo único llamativo es el ámbar del resaltador, y se reserva para lo que importa.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `background` (Papel) | `#fafaf7` | `#0b1320` | Fondo de página |
| `foreground` / `primary` (Tinta) | `#0b1320` | `#f2f1ec` | Texto, botón principal, flechas |
| `card` | `#ffffff` | `#121b2c` | Tarjetas, paneles, hojas inferiores |
| `muted` (Papel hueso) | `#f2f1ec` | `#1a2436` | Fondos secundarios, cursos bloqueados |
| `muted-foreground` (Grafito) | `#5a6070` | `#9aa3b5` | Texto secundario |
| `highlight` (Resaltador) | `#e9a80f` | `#e9a80f` | Lo que requiere un curso, foco, `<mark class="highlight">` |
| `highlight-soft` / `highlight-foreground` | `#fcf1d2` / `#8a5a00` | `#3a2c0a` / `#f5c94a` | Avisos, etiquetas «bica/trica» |
| `info` (Pizarra) | `#2f5fd0` | `#7fa3f5` | **Solo** «En curso» |
| `success` | `#1e7a4f` | `#4cc38a` | Completado, sincronizado |
| `destructive` | `#c53030` | `#f07171` | Desaprobado, errores, acciones irreversibles |

No uses colores sueltos (`#…`, `blue-500`) en componentes: siempre un token.

## Tipografía

- **Jost** (`font-heading`): títulos y la marca.
- **Geist** (`font-sans`): todo lo demás.
- **Geist Mono** (`font-mono`): códigos de curso (`CS1111`) y créditos.
- `eyebrow`: rótulo en mayúsculas espaciadas sobre un título («Explorar mallas», «Error 404»).
- Texto de cuerpo nunca por debajo de 12 px; en tarjetas del grafo, `text-xs`.

## Estados de un curso (un significado por color)

Cada estado lleva **color + ícono + texto**; nunca solo color.

| Estado | Color | Ícono (Lucide) | Tarjeta |
|---|---|---|---|
| Completado | `success` | `Check` | Fondo `success/10` |
| En curso | `info` | `LoaderCircle` | Borde `info` |
| Desaprobado | `destructive` | `X` | Borde `destructive` |
| Disponible | `foreground` | `CircleDot` | Normal, texto en peso medio |
| Próximo ciclo (sus requisitos están en curso) | `muted-foreground` | `Clock` | Normal |
| Bloqueado | `muted-foreground` | `Lock` + «Falta: CÓDIGOS» | Borde punteado, fondo `muted/70` |

Las reglas para derivarlos viven en `src/lib/planner/plan.ts` (`planStats`).

## Relaciones entre cursos (el grafo)

Que se vea qué bloquea a qué es el corazón del producto.

| Flecha | Estilo |
|---|---|
| Prerrequisito (sin selección) | Tinta al 20 %, 1.25 px; las tarjetas mandan (fondo opaco, sombra suave) |
| Lo que requiere el curso elegido | `highlight`, 2.5 px |
| Cadena anterior | `highlight` al 55 % |
| Lo que desbloquea | Tinta sólida, 2.5 px |
| Cadena posterior | Tinta al 55 % |
| Fuera de la selección | Opacidad 15 % |

Cada tarjeta muestra «Requiere N · Desbloquea M» y su nombre accesible incluye estado y
relaciones. El azul **no** se usa en flechas.

## Íconos

**Nunca emojis.** Solo [Lucide](https://lucide.dev) (`lucide-react`) o SVG propios en
`src/components/brand/`. Íconos decorativos con `aria-hidden`; un botón con solo ícono lleva
`aria-label`.

## Componentes

- `src/components/ui/`: shadcn (Base UI) — `Button`/`buttonVariants`, `Card`, `Input`, `Field`,
  `Modal` (sobre `<dialog>`).
- `OriginBadge`: «Oficial» / «Comunitaria»; toda malla lo muestra.
- `SearchForm`: formulario GET a `/buscar` (funciona sin JavaScript).
- `MissingCurriculum`: «¿No está tu carrera? Pídela / Ayuda a transcribirla» (correo + issue).
- `DocPage`: páginas de texto largo (ayuda, términos, privacidad), con la utilidad `doc`.
- `LoadingSwap`: en lugar de `Suspense`; acepta `fallback` (p. ej. `CurriculumSkeleton`).

## Táctil y accesibilidad

- `tap`: en punteros gruesos, todo lo que se toca mide al menos 44 × 44 px. Ya está en
  `buttonVariants`; en enlaces sueltos, `tap inline-flex items-center`. Los enlaces dentro de una
  frase no lo necesitan.
- Una página = un `h1`. Cada ciclo de la malla es una `<section aria-labelledby>`.
- Foco visible siempre (`focus-visible:ring-3 ring-ring/50`).
- Contraste AA en claro y oscuro; revisa ambos temas al agregar un estado.
- Móvil: los paneles van en hojas inferiores con `pb-[max(1rem,env(safe-area-inset-bottom))]`.

## Movimiento

Ver «Movimiento» en `AGENTS.md`. Lo que entra, con calma; lo que sale, rápido; todo respeta
`prefers-reduced-motion`.

## Tono

Español neutro, tuteo, frases cortas. Di qué pasó y qué hacer
(«No pudimos cargar la malla. Tu avance en este dispositivo está a salvo.»). Sin signos de
exclamación ni jerga técnica. «Servidor», nunca «VPS».
