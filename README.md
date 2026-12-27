<p align="center">
  <img src="assets/icon.svg" alt="Refactor" width="88" />
</p>

# Refactor


> **Structure:** `index.html` is the product overview landing page; `studio.html` is the interactive Refactor Studio workspace.
[English](#english) · [Español](#español)

Live Demo: **https://lott-campuzano.github.io/refactor/**

---

<a id="english"></a>
## English

**Refactor** is a desktop-grade visual website builder and multi-stack code studio that runs directly in the browser with zero build step. Inspired by the precision of Figma, Canva, and Affinity by Canva, it unifies visual canvas editing, relational & document database modeling, real-time multi-framework code generation, and cloud deployment configuration in one static application.

### Studio Personas

1. **Design**
   - Infinite zoomable and pannable pasteboard (`Space + drag`, middle-click drag, `Ctrl/Cmd + scroll`) with HiDPI horizontal and vertical pixel rulers.
   - Toggleable 12-column responsive layout grid and Desktop (`1440px`), Tablet (`768px`), and Mobile (`390px`) viewport presets.
   - Live `#0d99ff` selection bounding box showing pixel dimensions, data binding badge, and quick controls (move up/down, duplicate, lock, delete).
   - Drag-to-reorder layers, inline double-click text editing, 60-step Undo/Redo (`Ctrl+Z` / `Ctrl+Y`), Duplicate (`Ctrl+D`), Delete (`Del`), `localStorage` autosave, and `.refactor.json` project import/export.
   - Left sidebar with **Layers**, **Elements** (15 sections/components + 4 starter templates), **Media** (**Unsplash**, **Pexels**, and **Magnific** 2x/4x/8x Canvas + API upscaler), and **Fonts** (**Google Fonts** live loader, **Fontesk** & **1001 Fonts** catalogs + `.woff2/.ttf` `@font-face` uploader).
   - Right **Properties Inspector** with `Design`, `Content`, and `Bindings` tabs plus global **Page & Design Tokens**.
   - Matte dark studio theme by default with a 1-click **Light UI** toggle and native `<dialog>` **Live Preview**.

2. **Code**
   - Real-time multi-file compiler translating the visual node tree, design tokens, custom `@font-face` assets, and database bindings into clean source files across:
     - **Frontend**: `HTML + CSS`, `Astro`, `React`, `Vue`, `Svelte`, `Angular`
     - **CSS Framework**: `Vanilla CSS`, `TailwindCSS`, `Bootstrap`, `Materialize`
     - **Backend**: `None (Static)`, `Express`, `Laravel`, `PHP`
     - **Database**: `None`, `PostgreSQL`, `MySQL`, `MariaDB`, `Supabase`, `PocketBase`, `Firebase`
   - Built-in multi-file explorer, syntax highlighting, Copy File, Download File, and pure-JS **Download Project ZIP** builder (PKZIP STORE with IEEE 802.3 CRC-32).

3. **Data & DB**
   - Visual table and column designer supporting types (`uuid`, `serial`, `text`, `varchar`, `email`, `integer`, `numeric`, `boolean`, `timestamp`, `jsonb`), Primary Keys, Nullable/Unique flags, defaults, Foreign Key relations, timestamps, and Row-Level Security (RLS) toggles.
   - Live DDL/schema preview for Supabase (SQL + RLS), PostgreSQL, MySQL, MariaDB, PocketBase (`pb_schema.json`), and Firebase (`firestore.rules`).

4. **Deploy & Cloud**
   - Dedicated configuration generators and live probes for 8 providers: **Supabase** (live REST health check + migrations), **Vercel** (`vercel.json` + optional live Deployments API v13 push), **Netlify** (`netlify.toml` + `_redirects` + ready-to-drop ZIP), **Amazon Amplify** (`amplify.yml` + Gen 2 `amplify/data/resource.ts`), **CubePath** (`Dockerfile` + `nginx.conf` + deploy script), **PocketBase** (live `/api/health` check + `pb_schema.json`), **Firebase** (`firebase.json`, `.firebaserc`, `firestore.rules`), and **Railway** (`railway.toml`, `nixpacks.toml`).

### Architecture

```text
refactor/
├── index.html          # Studio shell & native Live Preview <dialog>
├── favicon.svg         # Geometric studio mark
├── .nojekyll           # Direct static asset serving on GitHub Pages
└── src/
    ├── css/
    │   └── studio.css  # Matte dark/light studio chrome & artboard styles
    └── js/
        ├── state.js    # Reactive store, Undo/Redo history, autosave & JSON I/O
        ├── templates.js# 15 node factories & 4 zero-slop starter templates
        ├── resources.js# Unsplash, Pexels, Magnific Canvas/API, Google/Fontesk/1001 Fonts
        ├── canvas.js   # Infinite pasteboard, HiDPI rulers, grid, drag & inline edit
        ├── inspector.js# Contextual Design / Content / Bindings & Page Tokens panel
        ├── dataStudio.js# Visual relational & document schema designer
        ├── codegen.js  # Multi-stack compiler (6 FE × 4 CSS × 4 BE × 7 DB × 8 Cloud)
        ├── deploy.js   # 8 cloud provider studio & live health/deploy actions
        ├── zip.js      # Zero-dependency pure-JS PKZIP archive builder (CRC-32)
        └── app.js      # Top persona bar, left drawer, code explorer & shortcuts
```

### Running Locally

Serve the repository root with any static HTTP server (ES modules require HTTP rather than `file://`):

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

---

<a id="español"></a>
### Documentation & Help

- **Full manual (Getting Started → Troubleshooting):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Local Help page:** `ayuda.html` (open via `http://localhost:4173/ayuda.html`)
- **Contact (only official channels):**
  - Open a GitHub Issue: <https://github.com/Lott-Campuzano/refactor/issues/new>
  - Email: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

## Español

**Refactor** es un constructor visual de sitios web de nivel escritorio y estudio de código multi-stack que se ejecuta directamente en el navegador sin pasos de compilación. Inspirado en la precisión de Figma, Canva y Affinity by Canva, integra edición visual sobre lienzo, modelado de bases de datos relacionales y documentales, generación de código en tiempo real para múltiples frameworks y configuración de despliegue en la nube en una sola aplicación estática.

### Personas del Estudio

1. **Design (Diseño)**
   - Mesa de trabajo infinita con zoom y desplazamiento (`Espacio + arrastrar`, botón central, `Ctrl/Cmd + rueda`) y reglas horizontales y verticales HiDPI en píxeles.
   - Cuadrícula responsiva de 12 columnas activable y vistas previas de Escritorio (`1440px`), Tablet (`768px`) y Móvil (`390px`).
   - Marco de selección en azul `#0d99ff` con dimensiones exactas en píxeles, insignia de enlace a tabla y acciones rápidas (subir/bajar, duplicar, bloquear, eliminar).
   - Reordenamiento por arrastre, edición de texto en línea con doble clic, historial Deshacer/Rehacer de 60 pasos (`Ctrl+Z` / `Ctrl+Y`), Duplicar (`Ctrl+D`), Eliminar (`Supr`), autoguardado en `localStorage` e importación/exportación de proyectos `.refactor.json`.
   - Barra lateral izquierda con **Layers (Capas)**, **Elements (Elementos)** (15 secciones/componentes + 4 plantillas iniciales limpias), **Media** (**Unsplash**, **Pexels** y **Magnific** 2x/4x/8x con mejora local en Canvas y soporte API) y **Fonts (Tipografía)** (**Google Fonts** dinámico, catálogos **Fontesk** y **1001 Fonts** + cargador de fuentes `.woff2/.ttf` a `@font-face`).
   - **Inspector de Propiedades** derecho con pestañas `Design`, `Content` y `Bindings`, además de **Page & Design Tokens** globales.
   - Tema oscuro mate por defecto con cambio a **Light UI** y **Vista Previa en Vivo** mediante `<dialog>` nativo.

2. **Code (Código)**
   - Compilador multi-archivo en tiempo real que traduce el árbol visual, los tokens de diseño, fuentes `@font-face` y enlaces de datos a código fuente limpio:
     - **Frontend**: `HTML + CSS`, `Astro`, `React`, `Vue`, `Svelte`, `Angular`
     - **Framework CSS**: `Vanilla CSS`, `TailwindCSS`, `Bootstrap`, `Materialize`
     - **Backend**: `None (Static)`, `Express`, `Laravel`, `PHP`
     - **Base de Datos**: `None`, `PostgreSQL`, `MySQL`, `MariaDB`, `Supabase`, `PocketBase`, `Firebase`
   - Explorador multi-archivo con resaltado de sintaxis, Copiar archivo, Descargar archivo y **Descargar Proyecto ZIP** en JavaScript puro (formato PKZIP STORE con CRC-32 IEEE 802.3).

3. **Data & DB (Datos y Base de Datos)**
   - Diseñador visual de tablas y columnas con tipos (`uuid`, `serial`, `text`, `varchar`, `email`, `integer`, `numeric`, `boolean`, `timestamp`, `jsonb`), claves primarias, banderas `Nullable`/`Unique`, valores por defecto, llaves foráneas, marcas de tiempo y control de **Row-Level Security (RLS)**.
   - Vista previa DDL en vivo para Supabase (SQL + RLS), PostgreSQL, MySQL, MariaDB, PocketBase (`pb_schema.json`) y Firebase (`firestore.rules`).

4. **Deploy & Cloud (Despliegue y Nube)**
   - Generadores de configuración y pruebas en vivo para 8 proveedores: **Supabase** (comprobación REST en vivo + migraciones), **Vercel** (`vercel.json` + despliegue opcional por API v13), **Netlify** (`netlify.toml` + `_redirects` + ZIP listo para arrastrar), **Amazon Amplify** (`amplify.yml` + esquema Gen 2 `amplify/data/resource.ts`), **CubePath** (`Dockerfile` + `nginx.conf` + script de despliegue), **PocketBase** (prueba en vivo `/api/health` + `pb_schema.json`), **Firebase** (`firebase.json`, `.firebaserc`, `firestore.rules`) y **Railway** (`railway.toml`, `nixpacks.toml`).

### Ejecución Local

Sirve la raíz del repositorio con cualquier servidor estático HTTP (los módulos ES requieren HTTP en lugar de `file://`):

```bash
npx serve .
# o
python3 -m http.server 8080
```

Luego abre `http://localhost:8080`.

### Documentación y Ayuda

- **Manual completo (Getting Started → Problemas y soluciones):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Página de ayuda local:** `ayuda.html` (`http://localhost:4173/ayuda.html`)
- **Contacto (únicos medios oficiales):**
  - Abrir un Issue en GitHub: <https://github.com/Lott-Campuzano/refactor/issues/new>
  - Correo electrónico: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)
