# 🧪 Pokedex — Microfrontends (React + Vite + Module Federation)

Solución al reto técnico Frontend Senior. Tres aplicaciones independientes integradas con **Module Federation** (`@originjs/vite-plugin-federation`):

| App | Rol | Puerto |
|---|---|---|
| `shell` | Host: Login, Home, buscador (modal fullscreen), tema, toast, navegación | `http://localhost:3000` |
| `mf-detail` | Microfrontend 1: Detalle de Pokémon | `http://localhost:3001` |
| `mf-history` | Microfrontend 2: Historial de visitas | `http://localhost:3002` |

## 🧰 Stack

- **React 18 + Vite 5**
- **Module Federation**: `@originjs/vite-plugin-federation`
- **Estado**: Zustand (auth + tema, con `persist`)
- **Data fetching**: TanStack Query (`useQuery` / `useInfiniteQuery`, con manejo de loading / error / empty)
- **Estilos**: CSS puro con variables (design tokens) para el tema claro/oscuro

## 🚀 Instalación y ejecución

Requisitos: Node ≥ 18.

```bash
# 1. Instalar dependencias (raíz + las 3 apps)
npm install
npm run install:all

# 2. Levantar todo (construye los remotes y arranca los 3 servidores)
npm run start
```

Luego abrir **http://localhost:3000**. Login: cualquier usuario y contraseña no vacíos.

### Scripts (raíz)

| Script | Descripción |
|---|---|
| `npm run install:all` | Instala dependencias de las 3 apps |
| `npm run start` | Build de los remotes + `preview` (3001/3002) + Shell en modo dev (3000) |
| `npm run start:prod` | Build de todo y sirve las 3 apps con `vite preview` |
| `npm run build:remotes` | Solo construye MF1 y MF2 |
| `npm run build:all` | Construye las 3 apps |

> **Nota sobre Module Federation en Vite:** los remotes deben estar **construidos** (`vite build`) y servidos (`vite preview`) para que el Shell pueda consumir `remoteEntry.js`. Por eso `npm run start` primero ejecuta el build de los remotes. Si cambias código de un MF, vuelve a correr `npm run start` (o `npm --prefix mf-detail run build` y refresca).

Cada app también puede levantarse manualmente:

```bash
npm --prefix mf-detail run build && npm --prefix mf-detail run preview   # :3001
npm --prefix mf-history run build && npm --prefix mf-history run preview # :3002
npm --prefix shell run dev                                               # :3000
```

## 🏗️ Decisiones técnicas

### Arquitectura de microfrontends
- El **Shell** es dueño del routing, la sesión, el tema, el buscador y el toast. Los remotes exponen **componentes puros controlados por props** (`mfDetail/PokemonDetail`, `mfHistory/History`), no rutas: así los MFs no dependen del router del host y pueden probarse standalone (`index.html` propio en 3001/3002).
- Comunicación **Shell → MF** por props (`pokemonId`, `onBack`, `onSelect`) y **MF → Shell** por callbacks (`onLoaded`). El acoplamiento se reduce a un contrato de props documentado.
- Carga con `React.lazy` + `Suspense` + **ErrorBoundary** (`RemoteBoundary`): si un remote está caído, el Shell muestra un error claro sin romperse.
- `react` y `react-dom` se comparten como dependencias federadas (singleton) para evitar duplicar el runtime.
- MF1 incluye su **propio `QueryClientProvider`**: cada MF es autosuficiente y no asume contexto del host.

### Estrategia de historial (requisito §8)
Persistencia en `localStorage`, clave `pokedex:history`:

```ts
{ id: number; name: string; image: string; visits: number; lastVisit: number }[]
```

- Al abrir un detalle, **MF1 notifica al Shell** vía `onLoaded({ id, name, image })` y el Shell ejecuta `recordVisit()`:
  - Si el Pokémon ya existe (búsqueda por `name`) → incrementa `visits` (**evita duplicados**).
  - Si no existe → lo agrega con `visits: 1`.
- Se emite el evento `pokedex:history-updated`; **MF2** lo escucha (junto con `storage` para sincronizar pestañas) usando `useSyncExternalStore`, y lee directamente la misma clave. Este contrato de datos (clave + evento) es la única dependencia implícita entre Shell y MF2 — decisión tomada para que el historial funcione incluso si el Shell y el MF se despliegan por separado.
- La persistencia entre recargas es automática al vivir en `localStorage`.

### Toast al recargar (requisito §9)
- `pokedex:lastVisited` guarda el último Pokémon con `visitedAt` (timestamp).
- `pokedex:toastClosedAt` guarda cuándo el usuario cerró el toast.
- Al montar la app (recarga) el toast se muestra solo si `visitedAt > toastClosedAt`: cerrado una vez, **no reaparece hasta una nueva visita**.

### Búsqueda exacta
El input se sanitiza (`trim` → `lowercase` → sin acentos vía `normalize('NFD')` → sin espacios) y se consulta `GET /pokemon/{name}`. Un `404` renderiza el estado **“No encontrado”**; otros errores muestran estado de error con reintento.

### Infinite scroll
`useInfiniteQuery` con `limit=30` y `offset += 30`, disparado por un **IntersectionObserver** con `rootMargin: 300px` para precargar antes de llegar al final.

### Imágenes
Se prioriza el **SVG sin fondo** (`dream-world`); si no existe, fallback automático (`onError`) al artwork oficial PNG.

### Tema claro / oscuro
Design tokens como CSS variables en `:root` / `:root[data-theme='dark']` (Zustand persiste la preferencia). Los MFs consumen las mismas variables cuando están embebidos y definen fallbacks para el modo standalone. Se respeta `prefers-reduced-motion`.

### Sesión
Login simulado (no hay backend en el reto): cualquier usuario/contraseña no vacíos. La sesión persiste (`zustand/persist`), las rutas están protegidas (`ProtectedRoute`) y el header muestra al usuario con dropdown de **Cerrar sesión**.

### Animaciones al hacer scroll (AOS)
Se usa [AOS](https://michalsnik.github.io/aos/) en las 3 apps (cada una con su propia instancia, ya que no comparten bundle) para animar tarjetas, secciones e ítems al entrar en pantalla (`data-aos="fade-up"` / `fade-right`, con `data-aos-delay` escalonado). Como el contenido llega de forma asíncrona (`useQuery`/`useInfiniteQuery`), cada componente llama `AOS.refreshHard()` cuando cambian los datos para que AOS detecte los elementos recién montados.

## 📁 Estructura

```
pokedex-mfe/
├── shell/          # Host (3000): login, home, buscador, tema, toast, rutas
│   └── src/
│       ├── api/pokeapi.js        # Cliente de PokeAPI
│       ├── store/                # Zustand: auth + tema
│       ├── lib/history.js        # Estrategia de historial + toast
│       ├── components/           # Header, SearchModal, Toast, Card, estados…
│       └── pages/                # Login, Home, DetailPage, HistoryPage
├── mf-detail/      # MF1 (3001): expone ./PokemonDetail
└── mf-history/     # MF2 (3002): expone ./History
```

## ✅ Cobertura de requisitos

- [x] Login y sesión persistente con dropdown de cerrar sesión
- [x] Home con categorías (5 tipos × 10 Pokémon)
- [x] Buscador modal fullscreen, 30 iniciales + infinite scroll (offset += 30)
- [x] Búsqueda exacta por nombre con estado "No encontrado"
- [x] MF1 Detalle: imagen SVG sin fondo (con fallback), nombre, tipos, stats
- [x] MF2 Historial: imagen, nombre, conteo de visitas, limpiar, persistencia
- [x] Toast al recargar con último visitado, botón cerrar, no reaparece hasta nueva visita
- [x] Tema claro/oscuro, responsive, transiciones, loading/error/empty states
