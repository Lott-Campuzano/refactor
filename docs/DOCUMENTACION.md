# Refactor — Documentación completa (Getting Started → Problemas y soluciones)

> Manual de autoservicio para ejecutar **Refactor Studio** en local (privado), trabajar con las 4 Personas (**Design**, **Code**, **Data & DB**, **Deploy & Cloud**) y resolver problemas comunes sin soporte externo.

- **Repositorio:** <https://github.com/Lott-Campuzano/refactor> *(repositorio privado)*
- **Página de ayuda local:** `./ayuda.html`

---

## 1. Descripción y arquitectura

**Refactor** es un constructor visual web *local-first* sin build obligatorio, diseñado con estética tipo **Affinity / Canva / Adobe / Figma**. Permite diseñar en un lienzo visual, compilar hacia HTML/CSS, Astro, React, Vue, Svelte, Angular y Tailwind/Bootstrap/Materialize, modelar esquemas SQL/NoSQL y generar configuraciones de despliegue para 8 plataformas cloud (Supabase, Vercel, Netlify, AWS Amplify, CubePath, PocketBase, Firebase y Railway).

```text
refactor/
├── index.html              # Landing del estudio (Overview)
├── studio.html             # Entorno visual de 4 Personas
├── ayuda.html              # Centro de ayuda interactivo (autoservicio)
├── assets/icon.svg         # Icono geométrico R
├── src/
│   ├── css/landing.css     # Estilos de landing y ayuda
│   ├── css/studio.css      # Estilos del lienzo y barras del estudio
│   └── js/                 # app.js, landing.js, help.js y generadores
└── docs/
    └── DOCUMENTACION.md    # Este manual completo
```

---

## 2. Getting Started (Inicio rápido)

### Requisitos

- Navegador moderno (Chrome, Edge, Firefox, Safari) con soporte de ES Modules (`type="module"`).
- Servidor estático local (necesario porque `studio.html` carga `./src/js/app.js` como módulo ES).

### Ejecutar localmente

```bash
# 1. Clonar el repositorio (requiere acceso al repo privado)
git clone https://github.com/Lott-Campuzano/refactor.git
cd refactor

# 2. Servir localmente
python3 -m http.server 4173
```

- Landing: `http://localhost:4173/index.html`
- Studio: `http://localhost:4173/studio.html`
- Ayuda: `http://localhost:4173/ayuda.html`

---

## 3. Guía rápida de las 4 Personas

1. **Design:** añade, selecciona y edita bloques visuales, tipografía, color y espaciado en el lienzo.
2. **Code:** elige tu framework objetivo (HTML, Astro, React, Vue, Svelte, Angular, Express, Laravel, PHP) y exporta/copia el código generado.
3. **Data & DB:** modela tablas, columnas y relaciones para PostgreSQL, MySQL, MariaDB o Supabase.
4. **Deploy & Cloud:** prepara manifiestos y guías de variables de entorno para Vercel, Netlify, Supabase, Firebase, Railway, PocketBase, CubePath o Amplify.

---

## 4. Problemas comunes y soluciones (sin necesidad de soporte)

### 1. `studio.html` aparece vacío o sin interactividad al abrirlo con `file://`
- **Causa:** Los navegadores bloquean `import` de módulos ES (`<script type="module">`) bajo protocolo `file://` por seguridad CORS.
- **Solución:** Sirve la carpeta por HTTP local: `python3 -m http.server 4173` y abre `http://localhost:4173/studio.html`.

### 2. El proyecto guardado en el navegador desapareció
- **Causa:** Los proyectos se guardan en `localStorage` (*local-first*); abrir en otro navegador, puerto distinto o ventana privada crea un almacén vacío.
- **Solución:** Usa siempre el mismo origen (ej. `http://localhost:4173`) y exporta copias periódicas desde **Code** o **Deploy & Cloud**.

### 3. El lienzo excede el límite de `localStorage`
- **Causa:** Almacenar imágenes pesadas en base64 supera la cuota habitual de ~5 MB.
- **Solución:** Usa URLs ligeras o recursos externos (Unsplash/Pexels) y elimina bloques no usados del proyecto.

### 4. La vista previa móvil (`Mobile 390`) no muestra cambios recientes
- **Causa:** El iframe usa `sandbox` y se regenera al reabrir o actualizar la vista previa.
- **Solución:** Cierra el modal (`Esc`) y vuelve a abrir la vista previa para recompilar el HTML desde el estado actual.

### 5. El tema claro/oscuro no coincide entre `index.html` y `studio.html`
- **Causa:** Almacenamiento local bloqueado o primera visita en una sola página.
- **Solución:** Permite `localStorage` para el origen y usa el botón de cambio de tema en la barra superior.

### 6. Los recursos externos (Google Fonts / Unsplash / Pexels) no cargan
- **Causa:** Entorno sin internet o bloqueador de contenido.
- **Solución:** Refactor mantiene el editor y la compilación funcionando offline con fuentes de respaldo del sistema.

### Checklist de autodiagnóstico (5 pasos)
1. ¿Abriste Refactor mediante `http://localhost:4173` (no `file://`)?
2. ¿Confirmaste en DevTools → Console que no hay errores de módulos ES?
3. ¿Están exportados tus respaldos antes de limpiar `localStorage`?
4. ¿Usaste el mismo puerto y navegador donde guardaste el proyecto?
5. ¿Probaste en una ventana sin extensiones bloqueadoras?

---

## 5. Contacto oficial (únicos medios)

| Canal | Enlace / Dirección | Qué incluir |
| --- | --- | --- |
| **GitHub Issue** | <https://github.com/Lott-Campuzano/refactor/issues/new> | Persona afectada (Design/Code/Data/Deploy), stack seleccionado, navegador y error de consola |
| **Correo electrónico** | [lott-campuzano@proton.me](mailto:lott-campuzano@proton.me) | Asunto `[refactor] ...` (no envíes tokens cloud ni credenciales de BD) |

---

Hecho con <3 por [Lott Campuzano](https://lott-campuzano.vercel.app/)
